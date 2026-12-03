namespace AIToDoList.Models;

/// <summary>
/// Holds the structured JSON suggestions returned by the AI analysis service.
/// </summary>
public class AIAnalysisResult
{
    public string Priority { get; set; } = "Medium";

    public string Category { get; set; } = "Other";

    public int EstimatedMinutes { get; set; } = 30;

    public List<string> SuggestedSteps { get; set; } = new();

    public string Reason { get; set; } = string.Empty;
}
