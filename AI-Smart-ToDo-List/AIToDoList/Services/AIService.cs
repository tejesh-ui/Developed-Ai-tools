using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using AIToDoList.Models;

namespace AIToDoList.Services;

/// <summary>
/// Analyzes a task using either Mock AI (offline sample suggestions)
/// or an OpenAI-compatible Chat Completions API.
/// </summary>
public class AIService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private static readonly string[] AllowedPriorities = ["High", "Medium", "Low"];
    private static readonly string[] AllowedCategories =
    [
        "Study",
        "Work",
        "Personal",
        "Interview Preparation",
        "Other"
    ];

    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AIService> _logger;

    public AIService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<AIService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    /// <summary>
    /// Returns true when the app is configured to use local Mock AI instead of a live API call.
    /// </summary>
    public bool IsMockMode => _configuration.GetValue<bool>("AI:UseMock", true);

    /// <summary>
    /// Analyzes the given task and returns priority, category, time estimate, steps, and reasoning.
    /// </summary>
    public async Task<AIAnalysisResult> AnalyzeTaskAsync(
        string title,
        string? description,
        DateTime? dueDate = null,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException("Task title is required for AI analysis.", nameof(title));
        }

        if (IsMockMode)
        {
            var mockResult = AnalyzeWithMockAI(title, description, dueDate);
            return NormalizeResult(mockResult);
        }

        return await AnalyzeWithOpenAIAsync(title, description, dueDate, cancellationToken);
    }

    private async Task<AIAnalysisResult> AnalyzeWithOpenAIAsync(
        string title,
        string? description,
        DateTime? dueDate,
        CancellationToken cancellationToken)
    {
        var apiKey = ResolveApiKey();
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException(
                "No AI API key is configured. Set it using User Secrets (AI:ApiKey) or environment variables, or switch AI:UseMock to true.");
        }

        var apiUrl = _configuration["AI:ApiUrl"];
        if (string.IsNullOrWhiteSpace(apiUrl))
        {
            apiUrl = "https://api.openai.com/v1/chat/completions";
        }

        var model = _configuration["AI:Model"];
        if (string.IsNullOrWhiteSpace(model))
        {
            model = "gpt-4o-mini";
        }

        var requestPayload = new
        {
            model,
            temperature = 0.3,
            response_format = new { type = "json_object" },
            messages = new object[]
            {
                new
                {
                    role = "system",
                    content = """
                        You are a helpful task planning assistant.
                        Analyze the task and respond ONLY with a valid JSON object using these exact properties:
                        - "priority": "High", "Medium", or "Low"
                        - "category": "Study", "Work", "Personal", "Interview Preparation", or "Other"
                        - "estimatedMinutes": integer between 5 and 10080
                        - "suggestedSteps": array of 3 to 5 concise, actionable step strings
                        - "reason": short 1-2 sentence explanation for the chosen priority
                        """
                },
                new
                {
                    role = "user",
                    content = BuildUserPrompt(title, description, dueDate)
                }
            }
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, apiUrl);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Content = JsonContent.Create(requestPayload);

        HttpResponseMessage response;
        try
        {
            response = await _httpClient.SendAsync(request, cancellationToken);
        }
        catch (TaskCanceledException ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "AI API request timed out.");
            throw new InvalidOperationException("The AI service took too long to respond. Please try again.");
        }
        catch (HttpRequestException ex)
        {
            _logger.LogWarning(ex, "Network error while contacting AI API.");
            throw new InvalidOperationException(
                "Unable to reach the AI service right now. Check your internet connection or try again.");
        }

        using (response)
        {
            var rawBody = await response.Content.ReadAsStringAsync(cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("AI API returned HTTP {StatusCode}.", (int)response.StatusCode);

                throw response.StatusCode switch
                {
                    HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden =>
                        new InvalidOperationException("AI API authentication failed. Please verify your API key and retry."),
                    HttpStatusCode.TooManyRequests =>
                        new InvalidOperationException("AI API rate limit reached. Please wait a moment and retry."),
                    _ =>
                        new InvalidOperationException("The AI service returned an error. Your task was not changed—please retry.")
                };
            }

            var messageJson = ExtractAssistantContent(rawBody);
            if (string.IsNullOrWhiteSpace(messageJson))
            {
                throw new InvalidOperationException("The AI service returned an empty response. Please retry.");
            }

            try
            {
                var parsed = JsonSerializer.Deserialize<AIAnalysisResult>(messageJson, JsonOptions);
                if (parsed == null)
                {
                    throw new InvalidOperationException("Could not parse AI suggestions. Please retry.");
                }

                return NormalizeResult(parsed);
            }
            catch (JsonException ex)
            {
                _logger.LogWarning(ex, "Failed to deserialize AI response JSON.");
                throw new InvalidOperationException("The AI service returned invalid JSON. Please try again.");
            }
        }
    }

    private string? ResolveApiKey()
    {
        var configuredKey = _configuration["AI:ApiKey"];
        if (!IsPlaceholder(configuredKey))
        {
            return configuredKey!.Trim();
        }

        var envKey = Environment.GetEnvironmentVariable("OPENAI_API_KEY");
        if (!IsPlaceholder(envKey))
        {
            return envKey!.Trim();
        }

        return null;
    }

    private static bool IsPlaceholder(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return true;
        }

        var trimmed = value.Trim();
        return trimmed.StartsWith("YOUR_", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("REPLACE_WITH_YOUR_API_KEY", StringComparison.OrdinalIgnoreCase);
    }

    private static string BuildUserPrompt(string title, string? description, DateTime? dueDate)
    {
        var details = string.IsNullOrWhiteSpace(description) ? "None provided" : description.Trim();
        var dueText = dueDate.HasValue ? dueDate.Value.ToString("yyyy-MM-dd") : "Not specified";
        var todayText = DateTime.Today.ToString("yyyy-MM-dd");

        return $"Today's Date: {todayText}\nTask Title: {title.Trim()}\nDescription: {details}\nDue Date: {dueText}";
    }

    private static string? ExtractAssistantContent(string rawResponseBody)
    {
        try
        {
            using var doc = JsonDocument.Parse(rawResponseBody);
            if (!doc.RootElement.TryGetProperty("choices", out var choices) || choices.GetArrayLength() == 0)
            {
                return null;
            }

            var content = choices[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            if (string.IsNullOrWhiteSpace(content))
            {
                return null;
            }

            // Remove optional markdown code fences if a provider wraps the JSON object.
            var cleaned = content.Trim();
            if (cleaned.StartsWith("```"))
            {
                cleaned = Regex.Replace(cleaned, @"^```(?:json)?\s*", "", RegexOptions.IgnoreCase);
                cleaned = Regex.Replace(cleaned, @"\s*```$", "");
            }

            return cleaned.Trim();
        }
        catch (Exception)
        {
            return null;
        }
    }

    /// <summary>
    /// Generates helpful offline suggestions based on keywords and due date without calling an API.
    /// </summary>
    private static AIAnalysisResult AnalyzeWithMockAI(string title, string? description, DateTime? dueDate)
    {
        var combinedText = $"{title} {description}".ToLowerInvariant();

        // Determine priority from due date and urgency keywords.
        string priority;
        string reason;

        var isDueVerySoon = dueDate.HasValue && dueDate.Value.Date <= DateTime.Today.AddDays(1);
        var isDueThisWeek = dueDate.HasValue && dueDate.Value.Date <= DateTime.Today.AddDays(4);

        if (isDueVerySoon || ContainsAny(combinedText, "tomorrow", "today", "urgent", "asap", "deadline"))
        {
            priority = "High";
            reason = isDueVerySoon
                ? "The due date is within the next day, so this task needs immediate focus."
                : "The task wording indicates an urgent or near-term deadline.";
        }
        else if (ContainsAny(combinedText, "interview", "exam", "test", "client", "deploy"))
        {
            priority = "High";
            reason = "Important milestone tasks benefit from early and thorough preparation.";
        }
        else if (isDueThisWeek || ContainsAny(combinedText, "project", "report", "study", "assignment", "meeting"))
        {
            priority = "Medium";
            reason = "This task is important to complete on schedule, though not an immediate emergency.";
        }
        else if (ContainsAny(combinedText, "optional", "someday", "clean", "organize", "browse", "watch"))
        {
            priority = "Low";
            reason = "This looks like a flexible task that can be handled after higher-priority work.";
        }
        else
        {
            priority = "Medium";
            reason = "Balanced priority assigned because no urgent deadline was specified.";
        }

        // Determine category, time estimate, and 3-5 actionable steps.
        if (ContainsAny(combinedText, "interview", "resume", "leetcode", "hr", "mock interview"))
        {
            if (combinedText.Contains("java"))
            {
                return new AIAnalysisResult
                {
                    Priority = priority,
                    Category = "Interview Preparation",
                    EstimatedMinutes = 180,
                    SuggestedSteps =
                    [
                        "Revise Java OOP concepts and core collections.",
                        "Practice 10 SQL and coding interview questions.",
                        "Prepare a clear 2-minute self-introduction.",
                        "Review commonly asked Java programs and past projects."
                    ],
                    Reason = combinedText.Contains("tomorrow")
                        ? "The interview is scheduled for tomorrow, so the task is urgent."
                        : reason
                };
            }

            return new AIAnalysisResult
            {
                Priority = priority,
                Category = "Interview Preparation",
                EstimatedMinutes = 120,
                SuggestedSteps =
                [
                    "Review core technical concepts mentioned in the role description.",
                    "Practice 5 to 8 common interview questions out loud.",
                    "Prepare concise examples from your projects using the STAR method.",
                    "Write down 2 thoughtful questions to ask the interviewer."
                ],
                Reason = reason
            };
        }

        if (ContainsAny(combinedText, "study", "exam", "quiz", "homework", "assignment", "course", "learn", "tutorial"))
        {
            return new AIAnalysisResult
            {
                Priority = priority,
                Category = "Study",
                EstimatedMinutes = 90,
                SuggestedSteps =
                [
                    "Gather notes, syllabus topics, and reference materials.",
                    "Break the topic into 2 or 3 focused 25-minute study blocks.",
                    "Practice active recall or solve sample exercises.",
                    "Summarize key takeaways in your own words."
                ],
                Reason = reason
            };
        }

        if (ContainsAny(combinedText, "work", "meeting", "report", "deploy", "bug", "ticket", "email", "presentation", "office"))
        {
            return new AIAnalysisResult
            {
                Priority = priority,
                Category = "Work",
                EstimatedMinutes = 60,
                SuggestedSteps =
                [
                    "Clarify the expected outcome and any stakeholder requirements.",
                    "Complete the main deliverable or draft first without distractions.",
                    "Review the output for accuracy and missing details.",
                    "Send an update or mark the deliverable ready for review."
                ],
                Reason = reason
            };
        }

        if (ContainsAny(combinedText, "buy", "grocery", "groceries", "gym", "doctor", "clean", "bill", "pay", "personal", "family"))
        {
            return new AIAnalysisResult
            {
                Priority = priority,
                Category = "Personal",
                EstimatedMinutes = 45,
                SuggestedSteps =
                [
                    "List the exact items or errands needed before starting.",
                    "Set aside a dedicated time slot today or this week.",
                    "Complete the main task and double-check nothing was missed."
                ],
                Reason = reason
            };
        }

        return new AIAnalysisResult
        {
            Priority = priority,
            Category = "Other",
            EstimatedMinutes = 45,
            SuggestedSteps =
            [
                $"Define what 'done' looks like for \"{title.Trim()}\".",
                "Work through the first small step for 15–20 minutes to build momentum.",
                "Review progress and finish any remaining follow-up items."
            ],
            Reason = reason
        };
    }

    private static bool ContainsAny(string text, params string[] keywords)
    {
        foreach (var keyword in keywords)
        {
            if (text.Contains(keyword, StringComparison.Ordinal))
            {
                return true;
            }
        }
        return false;
    }

    private static AIAnalysisResult NormalizeResult(AIAnalysisResult raw)
    {
        var normalizedPriority = AllowedPriorities.FirstOrDefault(p =>
            p.Equals(raw.Priority?.Trim(), StringComparison.OrdinalIgnoreCase)) ?? "Medium";

        var normalizedCategory = AllowedCategories.FirstOrDefault(c =>
            c.Equals(raw.Category?.Trim(), StringComparison.OrdinalIgnoreCase)) ?? "Other";

        var clampedMinutes = raw.EstimatedMinutes <= 0
            ? 30
            : Math.Clamp(raw.EstimatedMinutes, 5, 10080);

        var cleanedSteps = (raw.SuggestedSteps ?? [])
            .Select(step => Regex.Replace(step?.Trim() ?? string.Empty, @"^(\d+[\.\)]\s*|-\s*)", ""))
            .Where(step => !string.IsNullOrWhiteSpace(step))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(5)
            .ToList();

        while (cleanedSteps.Count < 3)
        {
            cleanedSteps.Add(cleanedSteps.Count switch
            {
                0 => "Break the task into a small starting step.",
                1 => "Focus on completing the core work without distractions.",
                _ => "Review your work and verify everything is complete."
            });
        }

        var reason = string.IsNullOrWhiteSpace(raw.Reason)
            ? "Priority selected based on task urgency and estimated effort."
            : raw.Reason.Trim();

        return new AIAnalysisResult
        {
            Priority = normalizedPriority,
            Category = normalizedCategory,
            EstimatedMinutes = clampedMinutes,
            SuggestedSteps = cleanedSteps,
            Reason = reason
        };
    }
}
