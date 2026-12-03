using System.ComponentModel.DataAnnotations;

namespace AIToDoList.Models;

/// <summary>
/// Represents a single to-do task stored in the SQLite database.
/// Each property maps to a column in the Tasks table.
/// </summary>
public class TaskItem
{
    // Primary key: SQLite automatically generates 1, 2, 3... for each new task.
    public int Id { get; set; }

    [Required(ErrorMessage = "Please enter a task title.")]
    [StringLength(200, ErrorMessage = "Title cannot exceed 200 characters.")]
    [Display(Name = "Task Title")]
    public string Title { get; set; } = string.Empty;

    [StringLength(2000, ErrorMessage = "Description cannot exceed 2000 characters.")]
    [Display(Name = "Description")]
    public string? Description { get; set; }

    // Allowed values: High, Medium, or Low.
    [Required]
    [StringLength(20)]
    [RegularExpression("^(High|Medium|Low)$", ErrorMessage = "Priority must be High, Medium, or Low.")]
    public string Priority { get; set; } = "Medium";

    // Allowed categories: Study, Work, Personal, Interview Preparation, or Other.
    [Required]
    [StringLength(50)]
    public string Category { get; set; } = "Other";

    // Optional AI-estimated completion time in minutes (e.g., 180 for 3 hours).
    [Range(1, 10080, ErrorMessage = "Estimated time must be between 1 and 10,080 minutes.")]
    [Display(Name = "Estimated Time (minutes)")]
    public int? EstimatedMinutes { get; set; }

    // Stores the AI-generated actionable steps as newline-separated text.
    [Display(Name = "Suggested Steps")]
    public string? SuggestedSteps { get; set; }

    // Short explanation from the AI describing why this priority was chosen.
    [StringLength(1000)]
    [Display(Name = "AI Priority Reason")]
    public string? AIReason { get; set; }

    [DataType(DataType.Date)]
    [Display(Name = "Due Date")]
    public DateTime? DueDate { get; set; }

    [Display(Name = "Completed")]
    public bool IsCompleted { get; set; } = false;

    [Display(Name = "Created At")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
