using System;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VerifyAI.Api.Controllers;
using VerifyAI.Api.Data;
using VerifyAI.Api.Models;
using Xunit;

namespace VerifyAI.Tests
{
    public class VerifyAiBackendTests
    {
        private AppDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public async Task DashboardOverview_ReturnsRealPersistedMetrics()
        {
            // Arrange
            using var db = GetInMemoryDbContext();
            await DbSeeder.SeedAsync(db);

            var controller = new DashboardController(db);

            // Act
            var result = await controller.GetOverview(null);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var overview = Assert.IsType<DashboardOverviewDto>(okResult.Value);

            Assert.True(overview.TotalProjects > 0);
            Assert.True(overview.TotalConfirmedRequirements >= 2);
            Assert.True(overview.TotalTestCases >= 3);
            Assert.True(overview.TestExecutionRate > 0.0);
            Assert.True(overview.AvailableAiCredits > 0);
            Assert.NotNull(overview.TestResultsSummary);
            Assert.Equal(3, overview.TestResultsSummary.TotalPlanned);
            Assert.Equal(2, overview.TestResultsSummary.Passed);
            Assert.Equal(1, overview.TestResultsSummary.Failed);
            Assert.NotEmpty(overview.DefectsBySeverity);
            Assert.NotEmpty(overview.SystemHealth);
            Assert.Equal("Local-Only Processing Active", overview.PrivacyStatus.Mode);
        }

        [Fact]
        public async Task UploadZip_ExtractsSafelyAndIndexesFiles()
        {
            // Arrange
            using var db = GetInMemoryDbContext();
            var controller = new ProjectsController(db);

            using var memStream = new MemoryStream();
            using (var archive = new ZipArchive(memStream, ZipArchiveMode.Create, true))
            {
                var entry = archive.CreateEntry("src/Program.cs");
                using var entryStream = entry.Open();
                var bytes = Encoding.UTF8.GetBytes("Console.WriteLine(\"Hello VerifyAI\");");
                await entryStream.WriteAsync(bytes, 0, bytes.Length);
            }
            memStream.Position = 0;

            var formFile = new FormFile(memStream, 0, memStream.Length, "file", "test-project.zip");

            // Act: Call with null/empty projectName
            var result = await controller.UploadZip(formFile, null, null);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            Assert.NotNull(okResult.Value);

            var createdProject = await db.Projects.FirstOrDefaultAsync(p => p.Name == "test-project");
            Assert.NotNull(createdProject);
            var files = await db.ProjectFiles.Where(f => f.ProjectId == createdProject.Id).ToListAsync();
            Assert.Single(files);
            Assert.Equal("src/Program.cs", files[0].RelativePath);
        }

        [Fact]
        public async Task PatchApproval_UpdatesStatusAndStagesRetest()
        {
            // Arrange
            using var db = GetInMemoryDbContext();
            await DbSeeder.SeedAsync(db);

            var patchController = new CodeChangesController(db);
            var defect = await db.Defects.FirstAsync();
            var patch = await db.CodePatches.FirstAsync(p => p.DefectId == defect.Id);

            // Act
            var result = await patchController.ApprovePatch(patch.Id);

            // Assert
            Assert.IsType<OkObjectResult>(result);
            var updatedPatch = await db.CodePatches.FirstAsync(p => p.Id == patch.Id);
            Assert.Equal(PatchStatus.Approved, updatedPatch.Status);
            Assert.NotNull(updatedPatch.AppliedAt);

            var updatedDefect = await db.Defects.FirstAsync(d => d.Id == defect.Id);
            Assert.Equal(RetestStatus.RetestPending, updatedDefect.RetestStatus);
        }

        [Fact]
        public async Task Security_ExternalTransfer_CanAuthorizeAndRevoke()
        {
            // Arrange
            using var db = GetInMemoryDbContext();
            await DbSeeder.SeedAsync(db);

            var secController = new SecurityController(db);
            var transfer = await db.ExternalTransferAuths.FirstAsync();

            // Act: Authorize
            var authResult = await secController.AuthorizeTransfer(transfer.Id);
            Assert.IsType<OkObjectResult>(authResult);

            var authorizedTransfer = await db.ExternalTransferAuths.FirstAsync(t => t.Id == transfer.Id);
            Assert.Equal(TransferStatus.Authorized, authorizedTransfer.Status);
            Assert.NotNull(authorizedTransfer.AuthorizedAt);

            // Act: Revoke
            var revokeResult = await secController.RevokeTransfer(transfer.Id);
            Assert.IsType<OkObjectResult>(revokeResult);

            var revokedTransfer = await db.ExternalTransferAuths.FirstAsync(t => t.Id == transfer.Id);
            Assert.Equal(TransferStatus.Revoked, revokedTransfer.Status);
            Assert.NotNull(revokedTransfer.RevokedAt);
        }

        [Fact]
        public async Task Billing_RechargeCredits_UpdatesLedgerAndInvoice()
        {
            // Arrange
            using var db = GetInMemoryDbContext();
            await DbSeeder.SeedAsync(db);

            var billingController = new BillingController(db);
            var initialBal = (await db.CreditLedgers.OrderByDescending(c => c.CreatedAt).FirstAsync()).BalanceAfter;

            // Act
            var rechargeReq = new CreatePaymentRequest
            {
                AmountInr = 5000.00m,
                PlanTier = "Developer Top-Up",
                PaymentMethod = "UPI"
            };

            var result = await billingController.PurchaseCredits(rechargeReq);

            // Assert
            Assert.IsType<OkObjectResult>(result);
            var updatedBal = (await db.CreditLedgers.OrderByDescending(c => c.CreatedAt).FirstAsync()).BalanceAfter;
            Assert.True(updatedBal > initialBal);

            var latestInvoice = await db.PaymentInvoices.OrderByDescending(i => i.CreatedAt).FirstAsync();
            Assert.Equal(5000.00m, latestInvoice.AmountInr);
            Assert.Equal("Paid", latestInvoice.PaymentStatus);
        }

        [Fact]
        public async Task SystemHealth_ReturnsRealComponentsStatus()
        {
            // Arrange
            using var db = GetInMemoryDbContext();
            var healthController = new HealthController(db);

            // Act
            var result = await healthController.GetHealth();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            Assert.NotNull(okResult.Value);
        }
    }
}
