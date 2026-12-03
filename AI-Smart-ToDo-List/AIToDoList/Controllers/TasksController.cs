using AIToDoList.Data;
using AIToDoList.Models;
using AIToDoList.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AIToDoList.Controllers;

/// <summary>
/// Handles all web requests for viewing, creating, editing, completing, analyzing, and deleting tasks.
/// </summary>
public class TasksController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly AIService _aiService;
    private readonly ILogger<TasksController> _logger;

    // ASP.NET Core automatically injects ApplicationDbContext, AIService, and ILogger.
    public TasksController(
        ApplicationDbContext context,
        AIService aiService,
        ILogger<TasksController> logger)
    {
        _context = context;
        _aiService = aiService;
        _logger = logger;
    }

    // GET: /Tasks or /Tasks/Index?filter=pending
    public async Task<IActionResult> Index(string? filter)
    {
        // Normalize the filter value so "Pending", "pending", etc. all work consistently.
        var normalizedFilter = filter?.Trim().ToLowerInvariant() ?? "all";

        // Load summary counts directly from SQLite for the dashboard summary cards.
        ViewBag.TotalTasks = await _context.Tasks.CountAsync();
        ViewBag.PendingTasks = await _context.Tasks.CountAsync(t => !t.IsCompleted);
        ViewBag.CompletedTasks = await _context.Tasks.CountAsync(t => t.IsCompleted);
        ViewBag.CurrentFilter = normalizedFilter;
        ViewBag.IsMockAI = _aiService.IsMockMode;

        // Build the query using EF Core (parameterized automatically against SQL injection).
        IQueryable<TaskItem> query = _context.Tasks;

        if (normalizedFilter == "pending")
        {
            query = query.Where(t => !t.IsCompleted);
        }
        else if (normalizedFilter == "completed")
        {
            query = query.Where(t => t.IsCompleted);
        }
        else
        {
            ViewBag.CurrentFilter = "all";
        }

        // Show pending tasks first, ordered by newest creation date.
        var tasks = await query
            .OrderBy(t => t.IsCompleted)
            .ThenByDescending(t => t.CreatedAt)
            .ToListAsync();

        return View(tasks);
    }

    // GET: /Tasks/Create
    public IActionResult Create()
    {
        return View(new TaskItem());
    }

    // POST: /Tasks/Create
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Create([Bind("Title,Description,DueDate")] TaskItem task)
    {
        if (!ModelState.IsValid)
        {
            // Return the form with validation error messages if input is invalid.
            return View(task);
        }

        task.Title = task.Title.Trim();
        task.Description = string.IsNullOrWhiteSpace(task.Description) ? null : task.Description.Trim();
        task.Priority = "Medium";
        task.Category = "Other";
        task.IsCompleted = false;
        task.CreatedAt = DateTime.UtcNow;

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        TempData["SuccessMessage"] = "Task created successfully! Click 'Analyze with AI' to get smart suggestions.";
        return RedirectToAction(nameof(Index));
    }

    // GET: /Tasks/Edit/5
    public async Task<IActionResult> Edit(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var task = await _context.Tasks.FindAsync(id);
        if (task == null)
        {
            return NotFound();
        }

        return View(task);
    }

    // POST: /Tasks/Edit/5
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(
        int id,
        [Bind("Id,Title,Description,DueDate,Priority,Category,IsCompleted")] TaskItem formTask)
    {
        if (id != formTask.Id)
        {
            return NotFound();
        }

        if (!ModelState.IsValid)
        {
            return View(formTask);
        }

        // Fetch the existing database row so AI analysis fields (if any) are preserved.
        var existingTask = await _context.Tasks.FindAsync(id);
        if (existingTask == null)
        {
            return NotFound();
        }

        existingTask.Title = formTask.Title.Trim();
        existingTask.Description = string.IsNullOrWhiteSpace(formTask.Description)
            ? null
            : formTask.Description.Trim();
        existingTask.DueDate = formTask.DueDate;
        existingTask.Priority = formTask.Priority;
        existingTask.Category = formTask.Category;
        existingTask.IsCompleted = formTask.IsCompleted;

        try
        {
            await _context.SaveChangesAsync();
            TempData["SuccessMessage"] = "Task updated successfully!";
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!await _context.Tasks.AnyAsync(t => t.Id == id))
            {
                return NotFound();
            }

            throw;
        }

        return RedirectToAction(nameof(Index));
    }

    // POST: /Tasks/Complete/5
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Complete(int id, string? filter)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null)
        {
            return NotFound();
        }

        if (!task.IsCompleted)
        {
            task.IsCompleted = true;
            await _context.SaveChangesAsync();
            TempData["SuccessMessage"] = $"\"{task.Title}\" marked as completed!";
        }

        return RedirectToAction(nameof(Index), new { filter });
    }

    // POST: /Tasks/Analyze/5
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Analyze(int id, string? filter)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null)
        {
            return NotFound();
        }

        try
        {
            var analysis = await _aiService.AnalyzeTaskAsync(task.Title, task.Description, task.DueDate);

            task.Priority = analysis.Priority;
            task.Category = analysis.Category;
            task.EstimatedMinutes = analysis.EstimatedMinutes;
            task.SuggestedSteps = string.Join("\n", analysis.SuggestedSteps);
            task.AIReason = analysis.Reason;

            await _context.SaveChangesAsync();

            var modeLabel = _aiService.IsMockMode ? "Mock AI" : "AI";
            TempData["SuccessMessage"] = $"{modeLabel} analysis completed for \"{task.Title}\"!";
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "AI analysis failed for task {TaskId}.", id);
            TempData["ErrorMessage"] = ex is InvalidOperationException
                ? ex.Message
                : "The AI service is unavailable right now. Please retry in a moment.";
            TempData["RetryTaskId"] = id;
        }

        return RedirectToAction(nameof(Index), new { filter });
    }

    // GET: /Tasks/Delete/5
    public async Task<IActionResult> Delete(int? id)
    {
        if (id == null)
        {
            return NotFound();
        }

        var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id);
        if (task == null)
        {
            return NotFound();
        }

        return View(task);
    }

    // POST: /Tasks/Delete/5
    [HttpPost, ActionName("Delete")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null)
        {
            TempData["ErrorMessage"] = "Task was not found or was already deleted.";
            return RedirectToAction(nameof(Index));
        }

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        TempData["SuccessMessage"] = $"Deleted \"{task.Title}\".";
        return RedirectToAction(nameof(Index));
    }
}
