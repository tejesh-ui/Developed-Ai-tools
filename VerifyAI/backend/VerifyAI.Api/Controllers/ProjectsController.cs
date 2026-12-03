using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VerifyAI.Api.Data;
using VerifyAI.Api.Models;

namespace VerifyAI.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProjectsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly string _storageBase;

        public ProjectsController(AppDbContext db)
        {
            _db = db;
            _storageBase = Path.Combine(Directory.GetCurrentDirectory(), "Storage");
            if (!Directory.Exists(_storageBase))
            {
                Directory.CreateDirectory(_storageBase);
            }
        }

        [HttpGet]
        public async Task<ActionResult<List<Project>>> GetProjects()
        {
            var projects = await _db.Projects.OrderByDescending(p => p.UpdatedAt).ToListAsync();
            return Ok(projects);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Project>> GetProject(string id)
        {
            var project = await _db.Projects
                .Include(p => p.Requirements)
                .Include(p => p.TestCases)
                .Include(p => p.Defects)
                .Include(p => p.Reports)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (project == null)
                return NotFound(new { message = $"Project with id '{id}' not found." });

            return Ok(project);
        }

        [HttpPost]
        public async Task<ActionResult<Project>> CreateProject([FromBody] CreateProjectDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                return BadRequest(new { message = "Project name is required." });

            var project = new Project
            {
                Name = dto.Name,
                Description = dto.Description,
                TechStack = string.IsNullOrWhiteSpace(dto.TechStack) ? "C# / ASP.NET / TypeScript" : dto.TechStack,
                CurrentVersion = "v1.0.0",
                Status = ProjectStatus.Ready,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _db.Projects.AddAsync(project);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProject), new { id = project.Id }, project);
        }

        [HttpPost("upload-zip")]
        [DisableRequestSizeLimit]
        [RequestFormLimits(MultipartBodyLengthLimit = 104_857_600)]
        public async Task<IActionResult> UploadZip([FromForm] IFormFile? file, [FromForm] string? projectName, [FromForm] string? description)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { message = "No ZIP file uploaded or file is empty." });

            var originalFileName = file.FileName ?? "project.zip";
            if (!originalFileName.EndsWith(".zip", StringComparison.OrdinalIgnoreCase))
                return BadRequest(new { message = "Only .zip archive files are accepted." });

            try
            {
                var resolvedName = !string.IsNullOrWhiteSpace(projectName) 
                    ? projectName.Trim() 
                    : Path.GetFileNameWithoutExtension(originalFileName);

                if (string.IsNullOrWhiteSpace(resolvedName))
                    resolvedName = "Imported Project " + DateTime.UtcNow.ToString("yyyyMMdd_HHmmss");

                var project = new Project
                {
                    Name = resolvedName,
                    Description = !string.IsNullOrWhiteSpace(description) ? description : "Imported archive repository",
                    Status = ProjectStatus.Analyzing,
                    CurrentVersion = "v1.0.0",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                var projectDir = Path.Combine(_storageBase, project.Id);
                Directory.CreateDirectory(projectDir);
                project.StoragePath = projectDir;

                var zipPath = Path.Combine(projectDir, "uploaded.zip");
                using (var stream = new FileStream(zipPath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                // Canonical destination directory ending with slash
                var destinationCanonical = Path.GetFullPath(projectDir);
                if (!destinationCanonical.EndsWith(Path.DirectorySeparatorChar.ToString()))
                {
                    destinationCanonical += Path.DirectorySeparatorChar;
                }

                var extractedFiles = new List<ProjectFile>();

                using (var archive = ZipFile.OpenRead(zipPath))
                {
                    foreach (var entry in archive.Entries)
                    {
                        // Clean entry name removing any leading / or \
                        var cleanEntry = entry.FullName.TrimStart('/', '\\').Replace('\\', '/');
                        if (string.IsNullOrWhiteSpace(cleanEntry))
                            continue;

                        // Normalize to local OS separators
                        var destinationPath = Path.GetFullPath(Path.Combine(destinationCanonical, cleanEntry.Replace('/', Path.DirectorySeparatorChar)));

                        // Security check: Verify the resolved path starts with the destination canonical directory
                        if (!destinationPath.StartsWith(destinationCanonical, StringComparison.OrdinalIgnoreCase))
                        {
                            // Skip suspicious entry to protect against zip-slip
                            continue;
                        }

                        // Check if entry is a directory
                        if (entry.FullName.EndsWith("/") || entry.FullName.EndsWith("\\") || string.IsNullOrEmpty(entry.Name))
                        {
                            Directory.CreateDirectory(destinationPath);
                            continue;
                        }

                        var parentDir = Path.GetDirectoryName(destinationPath);
                        if (!string.IsNullOrEmpty(parentDir))
                        {
                            Directory.CreateDirectory(parentDir);
                        }

                        entry.ExtractToFile(destinationPath, overwrite: true);

                        var ext = Path.GetExtension(entry.Name).ToLowerInvariant();
                        string lang = ext switch
                        {
                            ".cs" => "csharp",
                            ".ts" => "typescript",
                            ".js" => "javascript",
                            ".json" => "json",
                            ".html" => "html",
                            ".css" or ".scss" => "css",
                            ".md" => "markdown",
                            _ => "plaintext"
                        };

                        string content = "";
                        if (entry.Length < 100000 && (ext == ".cs" || ext == ".ts" || ext == ".js" || ext == ".json" || ext == ".html" || ext == ".scss" || ext == ".md" || ext == ".txt"))
                        {
                            try
                            {
                                content = await System.IO.File.ReadAllTextAsync(destinationPath);
                            }
                            catch { }
                        }

                        extractedFiles.Add(new ProjectFile
                        {
                            ProjectId = project.Id,
                            RelativePath = cleanEntry,
                            FileName = entry.Name,
                            Extension = ext,
                            SizeBytes = entry.Length,
                            IsDirectory = false,
                            Language = lang,
                            Content = content,
                            UpdatedAt = DateTime.UtcNow
                        });
                    }
                }

                project.Status = ProjectStatus.Ready;
                await _db.Projects.AddAsync(project);
                await _db.ProjectFiles.AddRangeAsync(extractedFiles);
                await _db.SaveChangesAsync();

                return Ok(new
                {
                    message = $"Archive extracted safely. Indexed {extractedFiles.Count} source files.",
                    projectId = project.Id,
                    projectName = project.Name,
                    filesCount = extractedFiles.Count
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error extracting ZIP archive: " + ex.Message });
            }
        }

        [HttpGet("{id}/files")]
        public async Task<ActionResult<List<ProjectFile>>> GetProjectFiles(string id)
        {
            var files = await _db.ProjectFiles
                .Where(f => f.ProjectId == id)
                .OrderBy(f => f.RelativePath)
                .ToListAsync();

            return Ok(files);
        }

        [HttpGet("{id}/files/{fileId}")]
        public async Task<ActionResult<ProjectFile>> GetFileContent(string id, string fileId)
        {
            var file = await _db.ProjectFiles
                .FirstOrDefaultAsync(f => f.ProjectId == id && f.Id == fileId);

            if (file == null)
                return NotFound(new { message = "File not found." });

            return Ok(file);
        }
    }
}
