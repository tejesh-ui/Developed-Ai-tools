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
    public class DefectsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public DefectsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("{projectId}")]
        public async Task<ActionResult<List<Defect>>> GetDefects(string projectId)
        {
            var defects = await _db.Defects
                .Where(d => d.ProjectId == projectId)
                .OrderBy(d => d.Code)
                .ToListAsync();

            return Ok(defects);
        }

        [HttpPost]
        public async Task<ActionResult<Defect>> CreateDefect([FromBody] Defect defect)
        {
            if (string.IsNullOrWhiteSpace(defect.Code))
            {
                var count = await _db.Defects.CountAsync(d => d.ProjectId == defect.ProjectId);
                defect.Code = $"DEF-{(count + 1):D3}";
            }

            defect.CreatedAt = DateTime.UtcNow;
            await _db.Defects.AddAsync(defect);
            await _db.SaveChangesAsync();

            return Ok(defect);
        }

        [HttpPost("{id}/retest")]
        public async Task<IActionResult> UpdateRetestStatus(string id, [FromBody] RetestStatus newStatus)
        {
            var defect = await _db.Defects.FirstOrDefaultAsync(d => d.Id == id);
            if (defect == null) return NotFound();

            defect.RetestStatus = newStatus;
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Defect {defect.Code} retest status changed to {newStatus}.", defect });
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class CodeChangesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public CodeChangesController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("{projectId}")]
        public async Task<ActionResult<List<CodePatch>>> GetPatches(string projectId)
        {
            var patches = await _db.CodePatches
                .Where(p => p.ProjectId == projectId)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return Ok(patches);
        }

        [HttpPost("{id}/approve")]
        public async Task<IActionResult> ApprovePatch(string id)
        {
            var patch = await _db.CodePatches.FirstOrDefaultAsync(p => p.Id == id);
            if (patch == null) return NotFound();

            patch.Status = PatchStatus.Approved;
            patch.ApprovedBy = "Sarah Connor (Owner / Lead Reviewer)";
            patch.AppliedAt = DateTime.UtcNow;

            // If there's an associated defect, set retest status to RetestPending
            if (!string.IsNullOrEmpty(patch.DefectId))
            {
                var defect = await _db.Defects.FirstOrDefaultAsync(d => d.Id == patch.DefectId);
                if (defect != null)
                {
                    defect.RetestStatus = RetestStatus.RetestPending;
                }
            }

            await _db.SaveChangesAsync();
            return Ok(new { message = $"Patch {patch.Id} approved and staged for retest.", patch });
        }

        [HttpPost("{id}/reject")]
        public async Task<IActionResult> RejectPatch(string id)
        {
            var patch = await _db.CodePatches.FirstOrDefaultAsync(p => p.Id == id);
            if (patch == null) return NotFound();

            patch.Status = PatchStatus.Rejected;
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Patch {patch.Id} rejected.", patch });
        }

        [HttpPost("{id}/rollback")]
        public async Task<IActionResult> RollbackPatch(string id)
        {
            var patch = await _db.CodePatches.FirstOrDefaultAsync(p => p.Id == id);
            if (patch == null) return NotFound();

            patch.Status = PatchStatus.RolledBack;
            await _db.SaveChangesAsync();

            return Ok(new { message = $"Patch {patch.Id} rolled back to previous version.", patch });
        }
    }
}
