using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VerifyAI.Api.Data;
using VerifyAI.Api.Models;

namespace VerifyAI.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AiSuggestionsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public AiSuggestionsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("{projectId}")]
        public async Task<ActionResult<List<AiSuggestion>>> GetSuggestions(string projectId)
        {
            var suggestions = await _db.AiSuggestions
                .Where(s => s.ProjectId == projectId)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();

            return Ok(suggestions);
        }

        [HttpPost("{id}/review")]
        public async Task<IActionResult> ReviewSuggestion(string id, [FromQuery] string decision)
        {
            var sug = await _db.AiSuggestions.FirstOrDefaultAsync(s => s.Id == id);
            if (sug == null) return NotFound();

            if (decision.Equals("accept", StringComparison.OrdinalIgnoreCase))
            {
                sug.LifecycleStatus = SuggestionLifecycle.Accepted;
            }
            else if (decision.Equals("discard", StringComparison.OrdinalIgnoreCase))
            {
                sug.LifecycleStatus = SuggestionLifecycle.Discarded;
            }
            else
            {
                sug.LifecycleStatus = SuggestionLifecycle.UnderReview;
            }

            await _db.SaveChangesAsync();
            return Ok(new { message = $"Suggestion {sug.Code} updated to {sug.LifecycleStatus}.", suggestion = sug });
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class ReportsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly string _reportsDir;

        public ReportsController(AppDbContext db)
        {
            _db = db;
            _reportsDir = Path.Combine(Directory.GetCurrentDirectory(), "Storage", "Reports");
            if (!Directory.Exists(_reportsDir))
            {
                Directory.CreateDirectory(_reportsDir);
            }
        }

        [HttpGet("{projectId}")]
        public async Task<ActionResult<List<ReportArtifact>>> GetReports(string projectId)
        {
            var reports = await _db.ReportArtifacts
                .Where(r => r.ProjectId == projectId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return Ok(reports);
        }

        [HttpPost("generate")]
        public async Task<IActionResult> GenerateReport([FromQuery] string projectId, [FromQuery] string reportType)
        {
            var project = await _db.Projects
                .Include(p => p.Requirements)
                .Include(p => p.TestCases)
                .Include(p => p.TestRuns)
                .Include(p => p.Defects)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null) return NotFound(new { message = "Project not found." });

            var fileName = $"VerifyAI_Report_{project.Name.Replace(" ", "_")}_{DateTime.UtcNow:yyyyMMdd_HHmm}.md";
            var filePath = Path.Combine(_reportsDir, fileName);

            var sb = new StringBuilder();
            sb.AppendLine($"# VerifyAI Verification & Compliance Delivery Package");
            sb.AppendLine($"**Project**: {project.Name}");
            sb.AppendLine($"**Version**: {project.CurrentVersion}");
            sb.AppendLine($"**Generated At**: {DateTime.UtcNow:u}");
            sb.AppendLine($"**Tech Stack**: {project.TechStack}");
            sb.AppendLine();
            sb.AppendLine("## 1. Executive Summary");
            sb.AppendLine($"- Total Requirements: {project.Requirements.Count}");
            sb.AppendLine($"- Test Cases: {project.TestCases.Count}");
            sb.AppendLine($"- Open Defects: {project.Defects.Count(d => d.RetestStatus != RetestStatus.Closed)}");
            sb.AppendLine();
            sb.AppendLine("## 2. Requirements Verification Matrix");
            foreach (var req in project.Requirements)
            {
                sb.AppendLine($"- **{req.Code}**: {req.Title} [{req.Status}] (Priority: {req.Priority})");
            }
            sb.AppendLine();
            sb.AppendLine("## 3. Test Execution Certification");
            var lastRun = project.TestRuns.OrderByDescending(r => r.StartTime).FirstOrDefault();
            if (lastRun != null)
            {
                sb.AppendLine($"- Last Run #{lastRun.RunNumber}: {lastRun.PassedTests} Passed, {lastRun.FailedTests} Failed, {lastRun.BlockedTests} Blocked");
            }
            sb.AppendLine();
            sb.AppendLine("## 4. Verification Limitations & Environmental Boundary");
            sb.AppendLine("Verified in containerized sandbox with mocked external payment gateway.");

            var contentBytes = Encoding.UTF8.GetBytes(sb.ToString());
            await System.IO.File.WriteAllBytesAsync(filePath, contentBytes);

            using var sha256 = SHA256.Create();
            var hashBytes = sha256.ComputeHash(contentBytes);
            var hashStr = BitConverter.ToString(hashBytes).Replace("-", "").ToLowerInvariant();

            var report = new ReportArtifact
            {
                ProjectId = project.Id,
                ReportName = $"{project.Name} - Certified Verification Report",
                Version = project.CurrentVersion,
                ReportType = string.IsNullOrEmpty(reportType) ? "FullVerification" : reportType,
                ArtifactFileName = fileName,
                ArtifactPath = filePath,
                FileSizeBytes = contentBytes.Length,
                ChecksumSha256 = hashStr,
                Status = "Validated",
                VerificationLimitations = "Mocked third party network calls. Tested on .NET 10 / SQLite runtime.",
                CreatedAt = DateTime.UtcNow
            };

            await _db.ReportArtifacts.AddAsync(report);
            await _db.SaveChangesAsync();

            return Ok(report);
        }

        [HttpGet("{id}/download")]
        public async Task<IActionResult> DownloadReport(string id)
        {
            var report = await _db.ReportArtifacts.FirstOrDefaultAsync(r => r.Id == id);
            if (report == null) return NotFound(new { message = "Report record not found." });

            if (string.IsNullOrEmpty(report.ArtifactPath) || !System.IO.File.Exists(report.ArtifactPath))
            {
                return NotFound(new { message = "Artifact physical file does not exist on disk." });
            }

            var bytes = await System.IO.File.ReadAllBytesAsync(report.ArtifactPath);
            return File(bytes, "application/octet-stream", report.ArtifactFileName);
        }
    }
}
