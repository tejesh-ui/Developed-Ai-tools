using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VerifyAI.Api.Models
{
    public enum UserRole
    {
        Developer,
        Reviewer,
        Admin,
        Owner
    }

    public enum ProjectStatus
    {
        Imported,
        Analyzing,
        Ready,
        Failed
    }

    public enum RequirementStatus
    {
        Draft,
        InReview,
        Confirmed,
        Verified
    }

    public enum RequirementPriority
    {
        Low,
        Medium,
        High,
        Critical
    }

    public enum TestCaseCategory
    {
        Unit,
        Integration,
        Security,
        Performance,
        E2E
    }

    public enum ReviewStatus
    {
        PendingReview,
        Approved,
        Rejected
    }

    public enum TestRunStatus
    {
        Queued,
        Running,
        Completed,
        Failed,
        Cancelled
    }

    public enum TestResultStatus
    {
        Passed,
        Failed,
        Blocked,
        NotTested,
        Cancelled
    }

    public enum DefectSeverity
    {
        Critical,
        High,
        Medium,
        Low
    }

    public enum DefectPriority
    {
        P1,
        P2,
        P3,
        P4
    }

    public enum RetestStatus
    {
        Open,
        RetestPending,
        VerifiedFixed,
        Reopened,
        Closed
    }

    public enum PatchStatus
    {
        PendingApproval,
        Approved,
        Rejected,
        Applied,
        RolledBack
    }

    public enum SuggestionLifecycle
    {
        Proposed,
        UnderReview,
        Accepted,
        Implemented,
        Discarded
    }

    public enum PrivacyMode
    {
        LocalOnlyActive,
        ExternalAwaitingAuthorization,
        ExternalAuthorized,
        LocalExecutionUnavailable,
        ConfigurationRequired
    }

    public enum TransferStatus
    {
        Pending,
        Authorized,
        Rejected,
        Revoked
    }

    public enum HealthStatus
    {
        Healthy,
        Unavailable,
        Degraded,
        Unknown
    }

    public class User
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string Username { get; set; } = string.Empty;
        [Required]
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public UserRole Role { get; set; } = UserRole.Developer;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class Project
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string TechStack { get; set; } = "C# / ASP.NET / TypeScript";
        public string CurrentVersion { get; set; } = "v1.0.0";
        public ProjectStatus Status { get; set; } = ProjectStatus.Ready;
        public string StoragePath { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public List<ProjectFile> Files { get; set; } = new();
        public List<Requirement> Requirements { get; set; } = new();
        public List<TestCase> TestCases { get; set; } = new();
        public List<TestRun> TestRuns { get; set; } = new();
        public List<Defect> Defects { get; set; } = new();
        public List<CodePatch> CodePatches { get; set; } = new();
        public List<AiSuggestion> AiSuggestions { get; set; } = new();
        public List<ReportArtifact> Reports { get; set; } = new();
    }

    public class ProjectFile
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public string RelativePath { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public string Extension { get; set; } = string.Empty;
        public long SizeBytes { get; set; }
        public bool IsDirectory { get; set; }
        public string Content { get; set; } = string.Empty;
        public string Language { get; set; } = "plaintext";
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }

    public class Requirement
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        [Required]
        public string Code { get; set; } = string.Empty; // e.g. REQ-001
        [Required]
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string AcceptanceCriteria { get; set; } = string.Empty;
        public RequirementPriority Priority { get; set; } = RequirementPriority.Medium;
        public RequirementStatus Status { get; set; } = RequirementStatus.Confirmed;
        public string Source { get; set; } = "Specification"; // Manual, AI-Extracted, Specification
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public List<RequirementMapping> Mappings { get; set; } = new();
    }

    public class RequirementMapping
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        [Required]
        public string RequirementId { get; set; } = string.Empty;
        public string TargetType { get; set; } = "File"; // File, Endpoint, Model, TestCase, Defect
        public string TargetIdentifier { get; set; } = string.Empty;
        public string TargetName { get; set; } = string.Empty;
        public double ConfidenceScore { get; set; } = 1.0;
        public string EvidenceText { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class TestCase
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public string? RequirementId { get; set; }
        [Required]
        public string Code { get; set; } = string.Empty; // TC-001
        [Required]
        public string Title { get; set; } = string.Empty;
        public TestCaseCategory Category { get; set; } = TestCaseCategory.Unit;
        public string Prerequisites { get; set; } = string.Empty;
        public string StepsJson { get; set; } = "[]";
        public string ExpectedResult { get; set; } = string.Empty;
        public string EvidenceRequired { get; set; } = string.Empty;
        public RequirementPriority Priority { get; set; } = RequirementPriority.High;
        public ReviewStatus ReviewStatus { get; set; } = ReviewStatus.Approved;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class TestRun
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public int RunNumber { get; set; }
        public string TriggeredBy { get; set; } = "System";
        public TestRunStatus Status { get; set; } = TestRunStatus.Completed;
        public int TotalTests { get; set; }
        public int PassedTests { get; set; }
        public int FailedTests { get; set; }
        public int BlockedTests { get; set; }
        public int SkippedTests { get; set; }
        public DateTime StartTime { get; set; } = DateTime.UtcNow;
        public DateTime? EndTime { get; set; }
        public string EnvironmentInfo { get; set; } = "Isolated Container (.NET 10 / Node 24)";
        public string LogOutput { get; set; } = string.Empty;

        public List<TestResult> Results { get; set; } = new();
    }

    public class TestResult
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string TestRunId { get; set; } = string.Empty;
        public string TestCaseId { get; set; } = string.Empty;
        public string TestCaseCode { get; set; } = string.Empty;
        public string TestCaseTitle { get; set; } = string.Empty;
        public TestResultStatus Status { get; set; } = TestResultStatus.Passed;
        public int DurationMs { get; set; }
        public string ExpectedOutput { get; set; } = string.Empty;
        public string ActualOutput { get; set; } = string.Empty;
        public string? ErrorStackTrace { get; set; }
        public string? EvidenceArtifactUrl { get; set; }
        public string SourceReference { get; set; } = string.Empty;
        public string? DefectId { get; set; }
    }

    public class Defect
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public string? TestResultId { get; set; }
        [Required]
        public string Code { get; set; } = string.Empty; // DEF-001
        [Required]
        public string Title { get; set; } = string.Empty;
        public DefectSeverity Severity { get; set; } = DefectSeverity.Medium;
        public DefectPriority Priority { get; set; } = DefectPriority.P2;
        public string ReproductionSteps { get; set; } = string.Empty;
        public string ActualResult { get; set; } = string.Empty;
        public string ExpectedResult { get; set; } = string.Empty;
        public string SourceLocation { get; set; } = string.Empty;
        public RetestStatus RetestStatus { get; set; } = RetestStatus.Open;
        public bool IsAiSuspicion { get; set; } = false; // Never infer confirmed defect solely from AI suspicion
        public string RootCauseAnalysis { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class CodePatch
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public string? DefectId { get; set; }
        public string ChangeSummary { get; set; } = string.Empty;
        public string AffectedFilesJson { get; set; } = "[]";
        public string OriginalCode { get; set; } = string.Empty;
        public string ProposedCode { get; set; } = string.Empty;
        public string UnifiedDiff { get; set; } = string.Empty;
        public string RiskImpactSummary { get; set; } = string.Empty;
        public string RequiredTestsJson { get; set; } = "[]";
        public PatchStatus Status { get; set; } = PatchStatus.PendingApproval;
        public string? ApprovedBy { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? AppliedAt { get; set; }
    }

    public class AiSuggestion
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty; // SUG-001
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Benefit { get; set; } = string.Empty;
        public int RiskScore { get; set; } = 2; // 1-5 scale
        public string EffortScore { get; set; } = "Medium"; // Low, Medium, High
        public string AffectedRequirementsJson { get; set; } = "[]";
        public string SuggestedAcceptanceCriteria { get; set; } = string.Empty;
        public SuggestionLifecycle LifecycleStatus { get; set; } = SuggestionLifecycle.Proposed;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class ReportArtifact
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        [Required]
        public string ProjectId { get; set; } = string.Empty;
        public string ReportName { get; set; } = string.Empty;
        public string Version { get; set; } = "v1.0.0";
        public string ReportType { get; set; } = "FullVerification";
        public string ArtifactFileName { get; set; } = string.Empty;
        public string ArtifactPath { get; set; } = string.Empty;
        public long FileSizeBytes { get; set; }
        public string ChecksumSha256 { get; set; } = string.Empty;
        public string Status { get; set; } = "Validated"; // Generated, Validated, Archived
        public string VerificationLimitations { get; set; } = "None identified. Validated against test suite.";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class CreditLedger
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string UserId { get; set; } = string.Empty;
        public int ChangeAmount { get; set; }
        public int BalanceAfter { get; set; }
        public string TransactionType { get; set; } = "Grant"; // Purchase, Deduction, Grant
        public string Description { get; set; } = string.Empty;
        public string ReferenceId { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class PaymentInvoice
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string UserId { get; set; } = string.Empty;
        public string InvoiceNumber { get; set; } = string.Empty;
        public string PlanTier { get; set; } = "Developer Pro";
        public decimal AmountInr { get; set; }
        public decimal TaxAmountInr { get; set; }
        public decimal TotalAmountInr { get; set; }
        public string PaymentMethod { get; set; } = "UPI / Card";
        public string PaymentStatus { get; set; } = "Paid"; // Paid, Pending, Failed
        public string PaymentReference { get; set; } = string.Empty;
        public string GstNumber { get; set; } = "29AAAAA0000A1Z5";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class AuditLog
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string UserId { get; set; } = string.Empty;
        public string? ProjectId { get; set; }
        public string Action { get; set; } = string.Empty;
        public string EntityType { get; set; } = string.Empty;
        public string EntityId { get; set; } = string.Empty;
        public string Details { get; set; } = string.Empty;
        public string IpAddress { get; set; } = "127.0.0.1";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class ExternalTransferAuth
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string ProjectId { get; set; } = string.Empty;
        public string ProviderName { get; set; } = string.Empty; // e.g. OpenAI / Anthropic
        public string ModelName { get; set; } = string.Empty;
        public string Purpose { get; set; } = string.Empty;
        public string DataCategories { get; set; } = string.Empty;
        public string CodeScope { get; set; } = string.Empty;
        public string Destination { get; set; } = string.Empty;
        public string RetentionInfo { get; set; } = string.Empty;
        public TransferStatus Status { get; set; } = TransferStatus.Pending;
        public string? AuthorizedBy { get; set; }
        public DateTime? AuthorizedAt { get; set; }
        public DateTime? RevokedAt { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class ProjectAccessGrant
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string ProjectId { get; set; } = string.Empty;
        public string RecipientEmail { get; set; } = string.Empty;
        public string Role { get; set; } = "Developer";
        public string AuthorizedScope { get; set; } = "FullProject";
        public string Purpose { get; set; } = "Code review & verification";
        public DateTime? ExpiryDate { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
