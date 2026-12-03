using System;
using System.Collections.Generic;

namespace VerifyAI.Api.Models
{
    public class DashboardOverviewDto
    {
        public int TotalProjects { get; set; }
        public int TotalConfirmedRequirements { get; set; }
        public int TotalTestCases { get; set; }
        public double TestExecutionRate { get; set; } // Percentage e.g. 100.0 or 66.7
        public int OpenDefects { get; set; }
        public int AvailableAiCredits { get; set; }

        public TestDistributionDto TestResultsSummary { get; set; } = new();
        public List<DefectSeverityCountDto> DefectsBySeverity { get; set; } = new();
        public PendingActionsDto PendingActions { get; set; } = new();
        public List<RecentProjectDto> RecentProjects { get; set; } = new();
        public List<RecentReportDto> RecentReports { get; set; } = new();
        public List<SystemHealthComponentDto> SystemHealth { get; set; } = new();
        public PrivacyStatusDto PrivacyStatus { get; set; } = new();
        public List<ActivityEventDto> RecentActivity { get; set; } = new();
    }

    public class TestDistributionDto
    {
        public int TotalPlanned { get; set; }
        public int TotalExecuted { get; set; }
        public int Passed { get; set; }
        public int Failed { get; set; }
        public int Blocked { get; set; }
        public int NotTested { get; set; }
        public int Cancelled { get; set; }
    }

    public class DefectSeverityCountDto
    {
        public string Severity { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class PendingActionsDto
    {
        public int PendingCodeChanges { get; set; }
        public int PendingAiSuggestions { get; set; }
        public int PendingRequirementReviews { get; set; }
        public int PendingTestPlanApprovals { get; set; }
    }

    public class RecentProjectDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string TechStack { get; set; } = string.Empty;
        public string CurrentVersion { get; set; } = string.Empty;
        public DateTime LastModified { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class RecentReportDto
    {
        public string Id { get; set; } = string.Empty;
        public string ReportName { get; set; } = string.Empty;
        public string ProjectName { get; set; } = string.Empty;
        public string Version { get; set; } = string.Empty;
        public DateTime GeneratedAt { get; set; }
        public string Status { get; set; } = string.Empty;
        public bool ArtifactExists { get; set; }
        public long FileSizeBytes { get; set; }
    }

    public class SystemHealthComponentDto
    {
        public string Component { get; set; } = string.Empty; // API, Database, Background Workers, Local Storage, Test Execution Environment, Configured AI Provider
        public string Status { get; set; } = "Healthy"; // Healthy, Unavailable, Degraded, Unknown
        public string Latency { get; set; } = string.Empty;
        public string Details { get; set; } = string.Empty;
        public DateTime LastCheckedAt { get; set; } = DateTime.UtcNow;
    }

    public class PrivacyStatusDto
    {
        public string Mode { get; set; } = "Local-Only Processing Active";
        public string Code { get; set; } = "LocalOnlyActive";
        public string Description { get; set; } = "All code inspection, AST verification, and unit execution run on premises. External transfers are disabled unless explicitly authorized.";
        public int PendingAuthorizations { get; set; }
        public bool LocalExecutionAvailable { get; set; } = true;
    }

    public class ActivityEventDto
    {
        public string Id { get; set; } = string.Empty;
        public string ActionType { get; set; } = string.Empty; // TestRunCompleted, DefectCreated, PatchProposed, ReportGenerated
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string EntityId { get; set; } = string.Empty;
        public string ProjectId { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
    }

    public class LoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }

    public class CreateProjectDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string TechStack { get; set; } = "C# / ASP.NET / TypeScript";
    }

    public class ExecuteTestRunRequest
    {
        public string ProjectId { get; set; } = string.Empty;
        public List<string>? TestCaseIds { get; set; }
    }

    public class PatchApprovalRequest
    {
        public string PatchId { get; set; } = string.Empty;
        public bool Approved { get; set; }
        public string? Comments { get; set; }
    }

    public class AuthorizeTransferRequest
    {
        public string TransferId { get; set; } = string.Empty;
        public bool Authorize { get; set; }
        public string Reason { get; set; } = string.Empty;
    }

    public class CreatePaymentRequest
    {
        public string PlanTier { get; set; } = string.Empty;
        public decimal AmountInr { get; set; }
        public string PaymentMethod { get; set; } = "UPI";
    }
}
