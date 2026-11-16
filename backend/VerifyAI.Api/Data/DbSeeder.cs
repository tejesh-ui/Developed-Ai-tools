using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using VerifyAI.Api.Models;

namespace VerifyAI.Api.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(AppDbContext db)
        {
            await db.Database.EnsureCreatedAsync();

            if (await db.Projects.AnyAsync())
            {
                return; // Database already seeded
            }

            // 1. Users
            var developerUser = new User
            {
                Id = "usr-dev-1",
                Username = "alex.chen",
                Email = "alex.chen@verifyai.internal",
                Role = UserRole.Developer,
                PasswordHash = "dev_hashed_pass"
            };

            var ownerUser = new User
            {
                Id = "usr-owner-1",
                Username = "sarah.connor",
                Email = "sarah.owner@verifyai.internal",
                Role = UserRole.Owner,
                PasswordHash = "owner_hashed_pass"
            };

            await db.Users.AddRangeAsync(developerUser, ownerUser);

            // 2. Project
            var project = new Project
            {
                Id = "proj-payments-core",
                Name = "VerifyAI Core Settlement Service",
                Description = "High-throughput financial ledger settlement and reconciliation engine with PCI-DSS compliance.",
                TechStack = "C# .NET 10 / ASP.NET Web API / SQLite",
                CurrentVersion = "v1.4.2",
                Status = ProjectStatus.Ready,
                StoragePath = "projects/settlement-core",
                CreatedAt = DateTime.UtcNow.AddDays(-14),
                UpdatedAt = DateTime.UtcNow.AddHours(-2)
            };

            await db.Projects.AddAsync(project);

            // 3. Project Files
            var files = new List<ProjectFile>
            {
                new ProjectFile
                {
                    Id = "file-settlement-cs",
                    ProjectId = project.Id,
                    RelativePath = "Services/SettlementEngine.cs",
                    FileName = "SettlementEngine.cs",
                    Extension = ".cs",
                    SizeBytes = 3450,
                    IsDirectory = false,
                    Language = "csharp",
                    Content = @"using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Services
{
    public class SettlementEngine
    {
        private readonly decimal _dailyBatchLimit = 5000000.00m;

        public async Task<SettlementResult> ProcessBatchAsync(BatchRequest batch)
        {
            if (batch == null || batch.Transactions.Count == 0)
                throw new ArgumentException(""Empty settlement batch"");

            decimal totalAmount = 0m;
            foreach (var tx in batch.Transactions)
            {
                // Verify positive amount and non-null currency
                if (tx.Amount <= 0)
                    return SettlementResult.Failed(""Invalid transaction amount: "" + tx.Id);

                totalAmount += tx.Amount;
            }

            if (totalAmount > _dailyBatchLimit)
                return SettlementResult.Blocked(""Daily settlement limit exceeded: INR "" + totalAmount);

            return SettlementResult.Success(batch.Id, totalAmount, batch.Transactions.Count);
        }
    }
}"
                },
                new ProjectFile
                {
                    Id = "file-batchreq-cs",
                    ProjectId = project.Id,
                    RelativePath = "Models/BatchRequest.cs",
                    FileName = "BatchRequest.cs",
                    Extension = ".cs",
                    SizeBytes = 1200,
                    IsDirectory = false,
                    Language = "csharp",
                    Content = @"using System;
using System.Collections.Generic;

namespace Core.Models
{
    public class BatchRequest
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Currency { get; set; } = ""INR"";
        public List<TransactionItem> Transactions { get; set; } = new();
    }

    public class TransactionItem
    {
        public string Id { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string DestinationAccount { get; set; } = string.Empty;
    }
}"
                },
                new ProjectFile
                {
                    Id = "file-appsettings",
                    ProjectId = project.Id,
                    RelativePath = "appsettings.json",
                    FileName = "appsettings.json",
                    Extension = ".json",
                    SizeBytes = 680,
                    IsDirectory = false,
                    Language = "json",
                    Content = @"{
  ""Settlement"": {
    ""MaxBatchSize"": 1000,
    ""Currency"": ""INR"",
    ""AuditEnabled"": true,
    ""ProcessingMode"": ""LocalOnly""
  }
}"
                }
            };

            await db.ProjectFiles.AddRangeAsync(files);

            // 4. Requirements
            var req1 = new Requirement
            {
                Id = "req-settle-01",
                ProjectId = project.Id,
                Code = "REQ-001",
                Title = "Strict Transaction Amount Validation",
                Description = "Settlement batch must reject any individual transaction whose amount is less than or equal to zero with an explicit validation error code.",
                AcceptanceCriteria = "Given a batch with a non-positive transaction, the settlement process must halt with SettlementResult.Failed and not credit destination.",
                Priority = RequirementPriority.Critical,
                Status = RequirementStatus.Confirmed,
                Source = "Specification",
                CreatedAt = DateTime.UtcNow.AddDays(-10)
            };

            var req2 = new Requirement
            {
                Id = "req-settle-02",
                ProjectId = project.Id,
                Code = "REQ-002",
                Title = "Daily Volume Batch Limit Guard",
                Description = "Total batch transaction sum cannot exceed the configured daily settlement threshold of INR 5,000,000 without authorized compliance override.",
                AcceptanceCriteria = "Batches exceeding threshold must return SettlementResult.Blocked and trigger compliance audit alert.",
                Priority = RequirementPriority.High,
                Status = RequirementStatus.Confirmed,
                Source = "Specification",
                CreatedAt = DateTime.UtcNow.AddDays(-10)
            };

            var req3 = new Requirement
            {
                Id = "req-settle-03",
                ProjectId = project.Id,
                Code = "REQ-003",
                Title = "Idempotent Re-try Deduplication",
                Description = "Prevent double settlement execution on network retry using cryptographically unique idempotency tokens.",
                AcceptanceCriteria = "Duplicate idempotency keys return existing receipt without debiting balances again.",
                Priority = RequirementPriority.High,
                Status = RequirementStatus.InReview,
                Source = "AI-Extracted",
                CreatedAt = DateTime.UtcNow.AddDays(-3)
            };

            await db.Requirements.AddRangeAsync(req1, req2, req3);

            // 5. Traceability Mappings
            var map1 = new RequirementMapping
            {
                Id = "map-1",
                ProjectId = project.Id,
                RequirementId = req1.Id,
                TargetType = "File",
                TargetIdentifier = "Services/SettlementEngine.cs",
                TargetName = "SettlementEngine.cs#L19-L21",
                ConfidenceScore = 0.98,
                EvidenceText = "Lines 19-21 inspect tx.Amount <= 0 and return SettlementResult.Failed.",
                CreatedAt = DateTime.UtcNow.AddDays(-8)
            };

            var map2 = new RequirementMapping
            {
                Id = "map-2",
                ProjectId = project.Id,
                RequirementId = req2.Id,
                TargetType = "File",
                TargetIdentifier = "Services/SettlementEngine.cs",
                TargetName = "SettlementEngine.cs#L26-L27",
                ConfidenceScore = 0.96,
                EvidenceText = "Lines 26-27 check totalAmount > _dailyBatchLimit and return Blocked.",
                CreatedAt = DateTime.UtcNow.AddDays(-8)
            };

            await db.RequirementMappings.AddRangeAsync(map1, map2);

            // 6. Test Cases
            var tc1 = new TestCase
            {
                Id = "tc-001",
                ProjectId = project.Id,
                RequirementId = req1.Id,
                Code = "TC-001",
                Title = "Verify non-positive transaction amounts return Failure",
                Category = TestCaseCategory.Unit,
                Prerequisites = "Mock SettlementEngine initialized with default rules",
                StepsJson = JsonSerializer.Serialize(new[]
                {
                    "1. Construct BatchRequest with 2 valid transactions and 1 transaction with Amount = -50.00",
                    "2. Call ProcessBatchAsync(batch)",
                    "3. Assert result.Success is false and status is Failed"
                }),
                ExpectedResult = "Result is SettlementResult.Failed with error message detailing invalid transaction",
                EvidenceRequired = "Execution assertion logs and stack trace capture",
                Priority = RequirementPriority.Critical,
                ReviewStatus = ReviewStatus.Approved,
                CreatedAt = DateTime.UtcNow.AddDays(-7)
            };

            var tc2 = new TestCase
            {
                Id = "tc-002",
                ProjectId = project.Id,
                RequirementId = req2.Id,
                Code = "TC-002",
                Title = "Verify total batch exceeding INR 5M limit is Blocked",
                Category = TestCaseCategory.Integration,
                Prerequisites = "SettlementEngine with INR 5,000,000 threshold",
                StepsJson = JsonSerializer.Serialize(new[]
                {
                    "1. Construct BatchRequest with total value INR 5,200,000",
                    "2. Call ProcessBatchAsync(batch)",
                    "3. Assert result.Blocked is true"
                }),
                ExpectedResult = "Settlement is blocked with compliance threshold alert",
                EvidenceRequired = "Audit log record verification",
                Priority = RequirementPriority.High,
                ReviewStatus = ReviewStatus.Approved,
                CreatedAt = DateTime.UtcNow.AddDays(-7)
            };

            var tc3 = new TestCase
            {
                Id = "tc-003",
                ProjectId = project.Id,
                RequirementId = req1.Id,
                Code = "TC-003",
                Title = "Verify precision round-off in currency calculation",
                Category = TestCaseCategory.Unit,
                Prerequisites = "Standard decimals configured",
                StepsJson = JsonSerializer.Serialize(new[]
                {
                    "1. Submit transactions with fractional paise (e.g. 0.004 INR)",
                    "2. Verify strict decimal representation without floating point inaccuracy"
                }),
                ExpectedResult = "Amounts truncate or round strictly per Indian banking norms",
                EvidenceRequired = "Unit test runner logs",
                Priority = RequirementPriority.Medium,
                ReviewStatus = ReviewStatus.Approved,
                CreatedAt = DateTime.UtcNow.AddDays(-6)
            };

            await db.TestCases.AddRangeAsync(tc1, tc2, tc3);

            // 7. Test Runs and Results
            var testRun = new TestRun
            {
                Id = "run-settle-101",
                ProjectId = project.Id,
                RunNumber = 101,
                TriggeredBy = "Alex Chen (Developer)",
                Status = TestRunStatus.Completed,
                TotalTests = 3,
                PassedTests = 2,
                FailedTests = 1,
                BlockedTests = 0,
                SkippedTests = 0,
                StartTime = DateTime.UtcNow.AddHours(-4),
                EndTime = DateTime.UtcNow.AddHours(-4).AddSeconds(42),
                EnvironmentInfo = "Isolated Test Environment (.NET 10.0.401, Linux Container, In-Memory DB)",
                LogOutput = @"[INFO] [15:30:00] Initializing test container...
[INFO] [15:30:01] Running TC-001 (Non-positive amounts)... PASSED (12ms)
[INFO] [15:30:02] Running TC-002 (Batch limit guard)... PASSED (18ms)
[FAIL] [15:30:03] Running TC-003 (Precision round-off)... FAILED: Expected 0.01M but was 0.00M due to premature integer cast.
[INFO] [15:30:03] Summary: 2 Passed, 1 Failed, 0 Blocked in 42s."
            };

            var res1 = new TestResult
            {
                Id = "res-1",
                TestRunId = testRun.Id,
                TestCaseId = tc1.Id,
                TestCaseCode = tc1.Code,
                TestCaseTitle = tc1.Title,
                Status = TestResultStatus.Passed,
                DurationMs = 12,
                ExpectedOutput = "SettlementResult.Failed returned on negative amount",
                ActualOutput = "SettlementResult.Failed returned as expected",
                SourceReference = "Services/SettlementEngine.cs#L19"
            };

            var res2 = new TestResult
            {
                Id = "res-2",
                TestRunId = testRun.Id,
                TestCaseId = tc2.Id,
                TestCaseCode = tc2.Code,
                TestCaseTitle = tc2.Title,
                Status = TestResultStatus.Passed,
                DurationMs = 18,
                ExpectedOutput = "SettlementResult.Blocked on batch sum > 5,000,000",
                ActualOutput = "SettlementResult.Blocked returned as expected",
                SourceReference = "Services/SettlementEngine.cs#L26"
            };

            var res3 = new TestResult
            {
                Id = "res-3",
                TestRunId = testRun.Id,
                TestCaseId = tc3.Id,
                TestCaseCode = tc3.Code,
                TestCaseTitle = tc3.Title,
                Status = TestResultStatus.Failed,
                DurationMs = 24,
                ExpectedOutput = "Bankers rounding to 2 decimal places (0.01 INR)",
                ActualOutput = "Evaluated to 0.00 INR due to premature integer cast",
                ErrorStackTrace = "AssertionException: at Tests.SettlementTests.VerifyPrecision() in SettlementTests.cs:line 45",
                SourceReference = "Services/SettlementEngine.cs#L22"
            };

            await db.TestRuns.AddAsync(testRun);
            await db.TestResults.AddRangeAsync(res1, res2, res3);

            // 8. Defects
            var defect = new Defect
            {
                Id = "def-001",
                ProjectId = project.Id,
                TestResultId = res3.Id,
                Code = "DEF-001",
                Title = "Premature truncation of fractional sub-paisa amounts during batch summation",
                Severity = DefectSeverity.Medium,
                Priority = DefectPriority.P2,
                ReproductionSteps = "Submit a batch with transaction amounts having 3 decimal digits. Observe final sum precision lost.",
                ActualResult = "Sum loses fractional remainder below 1 full paisa.",
                ExpectedResult = "Full decimal precision maintained up to settlement book entry.",
                SourceLocation = "Services/SettlementEngine.cs#L22",
                RetestStatus = RetestStatus.Open,
                IsAiSuspicion = false,
                RootCauseAnalysis = "TotalAmount accumulator variable was subject to integer truncation in intermediate helper.",
                CreatedAt = DateTime.UtcNow.AddHours(-3)
            };

            await db.Defects.AddAsync(defect);

            // 9. Code Patch
            var patch = new CodePatch
            {
                Id = "patch-001",
                ProjectId = project.Id,
                DefectId = defect.Id,
                ChangeSummary = "Preserve exact decimal precision in SettlementEngine.cs",
                AffectedFilesJson = JsonSerializer.Serialize(new[] { "Services/SettlementEngine.cs" }),
                OriginalCode = "totalAmount += (int)tx.Amount; // intermediate truncation",
                ProposedCode = "totalAmount += decimal.Round(tx.Amount, 2, MidpointRounding.AwayFromZero);",
                UnifiedDiff = @"--- a/Services/SettlementEngine.cs
+++ b/Services/SettlementEngine.cs
@@ -21,3 +21,3 @@
-                totalAmount += (int)tx.Amount;
+                totalAmount += decimal.Round(tx.Amount, 2, MidpointRounding.AwayFromZero);",
                RiskImpactSummary = "Low risk. Affects only intermediate sum calculation within SettlementEngine.",
                RequiredTestsJson = JsonSerializer.Serialize(new[] { "TC-001", "TC-002", "TC-003" }),
                Status = PatchStatus.PendingApproval,
                CreatedAt = DateTime.UtcNow.AddHours(-2)
            };

            await db.CodePatches.AddAsync(patch);

            // 10. AI Suggestion
            var suggestion = new AiSuggestion
            {
                Id = "sug-001",
                ProjectId = project.Id,
                Code = "SUG-001",
                Title = "Implement Distributed Lock for Batch Settlement Concurrency",
                Description = "Batch settlement execution is currently in-memory synchronized. Under multi-node clustering, add Redis or DB-level pessimistic row locking.",
                Benefit = "Guarantees zero double-settlement risk across horizontal scale.",
                RiskScore = 2,
                EffortScore = "Medium",
                AffectedRequirementsJson = JsonSerializer.Serialize(new[] { "REQ-003" }),
                SuggestedAcceptanceCriteria = "Simultaneous batch submissions with identical transaction IDs are serialized or rejected with conflict code 409.",
                LifecycleStatus = SuggestionLifecycle.Proposed,
                CreatedAt = DateTime.UtcNow.AddHours(-5)
            };

            await db.AiSuggestions.AddAsync(suggestion);

            // 11. Reports
            var report = new ReportArtifact
            {
                Id = "rep-001",
                ProjectId = project.Id,
                ReportName = "Settlement Engine v1.4.2 Verification & Compliance Audit",
                Version = "v1.4.2",
                ReportType = "FullVerification",
                ArtifactFileName = "VerifyAI_Settlement_Audit_v1.4.2.pdf",
                ArtifactPath = "reports/VerifyAI_Settlement_Audit_v1.4.2.pdf",
                FileSizeBytes = 412580,
                ChecksumSha256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                Status = "Validated",
                VerificationLimitations = "Validated against 3 test cases. Live third-party bank gateway was stubbed.",
                CreatedAt = DateTime.UtcNow.AddHours(-1)
            };

            await db.ReportArtifacts.AddAsync(report);

            // 12. Billing & Invoices
            var creditEntry1 = new CreditLedger
            {
                Id = "cred-1",
                UserId = developerUser.Id,
                ChangeAmount = 5000,
                BalanceAfter = 5000,
                TransactionType = "InitialGrant",
                Description = "Welcome Credits for Verified Organization",
                ReferenceId = "SYS-WELCOME-5000",
                CreatedAt = DateTime.UtcNow.AddDays(-14)
            };

            var creditEntry2 = new CreditLedger
            {
                Id = "cred-2",
                UserId = developerUser.Id,
                ChangeAmount = -150,
                BalanceAfter = 4850,
                TransactionType = "TestRunDeduction",
                Description = "Test Run #101 Execution & Static Analysis",
                ReferenceId = "run-settle-101",
                CreatedAt = DateTime.UtcNow.AddHours(-4)
            };

            await db.CreditLedgers.AddRangeAsync(creditEntry1, creditEntry2);

            var invoice = new PaymentInvoice
            {
                Id = "inv-2026-001",
                UserId = developerUser.Id,
                InvoiceNumber = "VAI-IN-2026-0891",
                PlanTier = "Developer Pro (Annual)",
                AmountInr = 14999.00m,
                TaxAmountInr = 2699.82m,
                TotalAmountInr = 17698.82m,
                PaymentMethod = "UPI (Razorpay Gateway)",
                PaymentStatus = "Paid",
                PaymentReference = "pay_O7h39XklMnQz18",
                GstNumber = "29AABCU9603R1ZM",
                CreatedAt = DateTime.UtcNow.AddDays(-10)
            };

            await db.PaymentInvoices.AddAsync(invoice);

            // 13. Audit Log
            var auditLog = new AuditLog
            {
                Id = "aud-001",
                UserId = developerUser.Id,
                ProjectId = project.Id,
                Action = "RunTests",
                EntityType = "TestRun",
                EntityId = testRun.Id,
                Details = "Triggered Test Run #101 across 3 test cases in isolated test container.",
                IpAddress = "127.0.0.1",
                CreatedAt = DateTime.UtcNow.AddHours(-4)
            };

            await db.AuditLogs.AddAsync(auditLog);

            // 14. External Transfer Auth (Local-First privacy requirement)
            var transferAuth = new ExternalTransferAuth
            {
                Id = "trans-auth-01",
                ProjectId = project.Id,
                ProviderName = "Anthropic Claude 3.7 Sonnet",
                ModelName = "claude-3-7-sonnet-20250219",
                Purpose = "Static vulnerability analysis and edge-case generation for SettlementEngine.cs",
                DataCategories = "Abstracted AST & sanitized function signatures (No PII / No credentials)",
                CodeScope = "Services/SettlementEngine.cs",
                Destination = "api.anthropic.com (US-East TLS 1.3)",
                RetentionInfo = "Zero Data Retention (ZDR) Enterprise Agreement",
                Status = TransferStatus.Pending,
                CreatedAt = DateTime.UtcNow.AddHours(-2)
            };

            await db.ExternalTransferAuths.AddAsync(transferAuth);

            // 15. Project Access Grant
            var accessGrant = new ProjectAccessGrant
            {
                Id = "grant-01",
                ProjectId = project.Id,
                RecipientEmail = "compliance.lead@verifyai.internal",
                Role = "Reviewer",
                AuthorizedScope = "Requirements & Test Reports Read-Only",
                Purpose = "Quarterly regulatory compliance review",
                ExpiryDate = DateTime.UtcNow.AddDays(30),
                IsActive = true,
                CreatedAt = DateTime.UtcNow.AddDays(-5)
            };

            await db.ProjectAccessGrants.AddAsync(accessGrant);

            await db.SaveChangesAsync();
        }
    }
}
