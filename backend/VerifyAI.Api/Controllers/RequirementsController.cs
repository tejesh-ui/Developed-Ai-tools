using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VerifyAI.Api.Data;
using VerifyAI.Api.Models;

namespace VerifyAI.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RequirementsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public RequirementsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<List<Requirement>>> GetRequirements([FromQuery] string? projectId)
        {
            var query = _db.Requirements.Include(r => r.Mappings).AsQueryable();
            if (!string.IsNullOrEmpty(projectId))
            {
                query = query.Where(r => r.ProjectId == projectId);
            }
            return Ok(await query.OrderBy(r => r.Code).ToListAsync());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Requirement>> GetRequirement(string id)
        {
            var req = await _db.Requirements
                .Include(r => r.Mappings)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null)
                return NotFound(new { message = "Requirement not found." });

            return Ok(req);
        }

        [HttpPost]
        public async Task<ActionResult<Requirement>> CreateRequirement([FromBody] Requirement req)
        {
            if (string.IsNullOrWhiteSpace(req.ProjectId))
                return BadRequest(new { message = "ProjectId is required." });

            if (string.IsNullOrWhiteSpace(req.Code))
            {
                var count = await _db.Requirements.CountAsync(r => r.ProjectId == req.ProjectId);
                req.Code = $"REQ-{(count + 1):D3}";
            }

            req.CreatedAt = DateTime.UtcNow;
            req.UpdatedAt = DateTime.UtcNow;

            await _db.Requirements.AddAsync(req);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetRequirement), new { id = req.Id }, req);
        }

        [HttpPost("{id}/confirm")]
        public async Task<IActionResult> ConfirmRequirement(string id)
        {
            var req = await _db.Requirements.FirstOrDefaultAsync(r => r.Id == id);
            if (req == null) return NotFound();

            req.Status = RequirementStatus.Confirmed;
            req.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Requirement {req.Code} confirmed.", requirement = req });
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class MappingController : ControllerBase
    {
        private readonly AppDbContext _db;

        public MappingController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("{projectId}")]
        public async Task<IActionResult> GetTraceabilityMatrix(string projectId)
        {
            var requirements = await _db.Requirements
                .Where(r => r.ProjectId == projectId)
                .Include(r => r.Mappings)
                .ToListAsync();

            var testCases = await _db.TestCases
                .Where(t => t.ProjectId == projectId)
                .ToListAsync();

            var defects = await _db.Defects
                .Where(d => d.ProjectId == projectId)
                .ToListAsync();

            var matrix = requirements.Select(r => new
            {
                Requirement = r,
                MappedFiles = r.Mappings.Where(m => m.TargetType == "File").ToList(),
                MappedEndpoints = r.Mappings.Where(m => m.TargetType == "Endpoint").ToList(),
                AssociatedTests = testCases.Where(t => t.RequirementId == r.Id).ToList(),
                AssociatedDefects = defects.Where(d => d.SourceLocation.Contains(r.Code) || r.Mappings.Any(m => d.SourceLocation.Contains(m.TargetIdentifier))).ToList(),
                CoverageRatio = testCases.Any(t => t.RequirementId == r.Id) ? 1.0 : 0.0
            });

            return Ok(matrix);
        }
    }
}
