using Microsoft.EntityFrameworkCore;
using VerifyAI.Api.Models;

namespace VerifyAI.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();
        public DbSet<Project> Projects => Set<Project>();
        public DbSet<ProjectFile> ProjectFiles => Set<ProjectFile>();
        public DbSet<Requirement> Requirements => Set<Requirement>();
        public DbSet<RequirementMapping> RequirementMappings => Set<RequirementMapping>();
        public DbSet<TestCase> TestCases => Set<TestCase>();
        public DbSet<TestRun> TestRuns => Set<TestRun>();
        public DbSet<TestResult> TestResults => Set<TestResult>();
        public DbSet<Defect> Defects => Set<Defect>();
        public DbSet<CodePatch> CodePatches => Set<CodePatch>();
        public DbSet<AiSuggestion> AiSuggestions => Set<AiSuggestion>();
        public DbSet<ReportArtifact> ReportArtifacts => Set<ReportArtifact>();
        public DbSet<CreditLedger> CreditLedgers => Set<CreditLedger>();
        public DbSet<PaymentInvoice> PaymentInvoices => Set<PaymentInvoice>();
        public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
        public DbSet<ExternalTransferAuth> ExternalTransferAuths => Set<ExternalTransferAuth>();
        public DbSet<ProjectAccessGrant> ProjectAccessGrants => Set<ProjectAccessGrant>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.Files)
                .WithOne()
                .HasForeignKey(f => f.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.Requirements)
                .WithOne()
                .HasForeignKey(r => r.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.TestCases)
                .WithOne()
                .HasForeignKey(t => t.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.TestRuns)
                .WithOne()
                .HasForeignKey(t => t.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<TestRun>()
                .HasMany(r => r.Results)
                .WithOne()
                .HasForeignKey(res => res.TestRunId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.Defects)
                .WithOne()
                .HasForeignKey(d => d.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.CodePatches)
                .WithOne()
                .HasForeignKey(c => c.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.AiSuggestions)
                .WithOne()
                .HasForeignKey(s => s.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Project>()
                .HasMany(p => p.Reports)
                .WithOne()
                .HasForeignKey(r => r.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Requirement>()
                .HasMany(r => r.Mappings)
                .WithOne()
                .HasForeignKey(m => m.RequirementId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
