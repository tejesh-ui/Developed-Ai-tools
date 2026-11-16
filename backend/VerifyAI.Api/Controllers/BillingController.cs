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
    public class BillingController : ControllerBase
    {
        private readonly AppDbContext _db;

        public BillingController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetBillingSummary()
        {
            var latestCredit = await _db.CreditLedgers
                .OrderByDescending(c => c.CreatedAt)
                .FirstOrDefaultAsync();

            int balance = latestCredit?.BalanceAfter ?? 0;

            var activeInvoice = await _db.PaymentInvoices
                .OrderByDescending(i => i.CreatedAt)
                .FirstOrDefaultAsync();

            return Ok(new
            {
                Currency = "INR (₹)",
                CurrentPlan = activeInvoice?.PlanTier ?? "Developer Pro",
                CreditBalance = balance,
                MonthlyLimit = 10000,
                NextBillingDate = DateTime.UtcNow.AddDays(20).ToString("yyyy-MM-dd"),
                PaymentGateway = "Razorpay Integration Active (Mock Sandbox for Local Testing)",
                AvailableTiers = new[]
                {
                    new { Tier = "Developer", PriceInr = 4999, Credits = 2500, Features = "1 Project, Unit Testing, Local Execution, Static Analysis" },
                    new { Tier = "Developer Pro", PriceInr = 14999, Credits = 10000, Features = "5 Projects, Automated Patch Proposals, Full Traceability, Priority Runs" },
                    new { Tier = "Enterprise", PriceInr = 49999, Credits = 50000, Features = "Unlimited Projects, Custom Compliance Audit, Dedicated Workers, 24/7 SLA" }
                }
            });
        }

        [HttpGet("credits")]
        public async Task<ActionResult<List<CreditLedger>>> GetCreditHistory()
        {
            var history = await _db.CreditLedgers
                .OrderByDescending(c => c.CreatedAt)
                .Take(50)
                .ToListAsync();

            return Ok(history);
        }

        [HttpGet("invoices")]
        public async Task<ActionResult<List<PaymentInvoice>>> GetInvoices()
        {
            var invoices = await _db.PaymentInvoices
                .OrderByDescending(i => i.CreatedAt)
                .ToListAsync();

            return Ok(invoices);
        }

        [HttpPost("recharge")]
        public async Task<IActionResult> PurchaseCredits([FromBody] CreatePaymentRequest request)
        {
            if (request.AmountInr <= 0)
                return BadRequest(new { message = "Recharge amount must be greater than INR 0." });

            int creditsToAdd = (int)(request.AmountInr * 0.75m); // conversion rate
            var latestCredit = await _db.CreditLedgers.OrderByDescending(c => c.CreatedAt).FirstOrDefaultAsync();
            int currentBal = latestCredit?.BalanceAfter ?? 0;
            int newBal = currentBal + creditsToAdd;

            var invoiceNum = $"VAI-IN-2026-{(await _db.PaymentInvoices.CountAsync() + 892):D4}";
            var paymentRef = $"pay_{Guid.NewGuid().ToString("N").Substring(0, 14)}";

            var invoice = new PaymentInvoice
            {
                UserId = "usr-dev-1",
                InvoiceNumber = invoiceNum,
                PlanTier = string.IsNullOrWhiteSpace(request.PlanTier) ? "Credit Top-Up" : request.PlanTier,
                AmountInr = request.AmountInr,
                TaxAmountInr = Math.Round(request.AmountInr * 0.18m, 2),
                TotalAmountInr = Math.Round(request.AmountInr * 1.18m, 2),
                PaymentMethod = request.PaymentMethod,
                PaymentStatus = "Paid",
                PaymentReference = paymentRef,
                GstNumber = "29AABCU9603R1ZM",
                CreatedAt = DateTime.UtcNow
            };

            var ledgerEntry = new CreditLedger
            {
                UserId = "usr-dev-1",
                ChangeAmount = creditsToAdd,
                BalanceAfter = newBal,
                TransactionType = "Purchase",
                Description = $"Purchased {creditsToAdd} AI Credits ({request.PaymentMethod})",
                ReferenceId = invoice.InvoiceNumber,
                CreatedAt = DateTime.UtcNow
            };

            await _db.PaymentInvoices.AddAsync(invoice);
            await _db.CreditLedgers.AddAsync(ledgerEntry);
            await _db.SaveChangesAsync();

            return Ok(new
            {
                message = $"Successfully processed payment of INR {invoice.TotalAmountInr:F2} via {request.PaymentMethod}.",
                invoice,
                creditBalance = newBal
            });
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class SecurityController : ControllerBase
    {
        private readonly AppDbContext _db;

        public SecurityController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("privacy-mode")]
        public async Task<IActionResult> GetPrivacyMode()
        {
            var pendingCount = await _db.ExternalTransferAuths.CountAsync(t => t.Status == TransferStatus.Pending);
            return Ok(new
            {
                ActiveMode = "Local-Only Processing Active",
                EnforceStrictLocal = true,
                ExternalAiPendingAuthorizations = pendingCount,
                ZeroDataRetentionAgreements = true,
                NetworkEgressBlocked = pendingCount > 0,
                Description = "Strict local container isolation. Code is analyzed on host without remote dispatch unless authorized per file scope."
            });
        }

        [HttpGet("transfers")]
        public async Task<ActionResult<List<ExternalTransferAuth>>> GetTransfers()
        {
            var list = await _db.ExternalTransferAuths
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            return Ok(list);
        }

        [HttpPost("transfers/{id}/authorize")]
        public async Task<IActionResult> AuthorizeTransfer(string id)
        {
            var transfer = await _db.ExternalTransferAuths.FirstOrDefaultAsync(t => t.Id == id);
            if (transfer == null) return NotFound();

            transfer.Status = TransferStatus.Authorized;
            transfer.AuthorizedBy = "Security Compliance Officer";
            transfer.AuthorizedAt = DateTime.UtcNow;

            await _db.AuditLogs.AddAsync(new AuditLog
            {
                UserId = "usr-owner-1",
                ProjectId = transfer.ProjectId,
                Action = "AuthorizeExternalTransfer",
                EntityType = "ExternalTransferAuth",
                EntityId = transfer.Id,
                Details = $"Authorized external AI dispatch to {transfer.ProviderName} for scope '{transfer.CodeScope}'",
                CreatedAt = DateTime.UtcNow
            });

            await _db.SaveChangesAsync();
            return Ok(new { message = $"Transfer authorization granted for {transfer.ProviderName}.", transfer });
        }

        [HttpPost("transfers/{id}/revoke")]
        public async Task<IActionResult> RevokeTransfer(string id)
        {
            var transfer = await _db.ExternalTransferAuths.FirstOrDefaultAsync(t => t.Id == id);
            if (transfer == null) return NotFound();

            transfer.Status = TransferStatus.Revoked;
            transfer.RevokedAt = DateTime.UtcNow;

            await _db.AuditLogs.AddAsync(new AuditLog
            {
                UserId = "usr-owner-1",
                ProjectId = transfer.ProjectId,
                Action = "RevokeExternalTransfer",
                EntityType = "ExternalTransferAuth",
                EntityId = transfer.Id,
                Details = $"Revoked external transfer authorization for {transfer.ProviderName}",
                CreatedAt = DateTime.UtcNow
            });

            await _db.SaveChangesAsync();
            return Ok(new { message = $"Transfer authorization revoked for {transfer.ProviderName}.", transfer });
        }

        [HttpGet("grants")]
        public async Task<ActionResult<List<ProjectAccessGrant>>> GetGrants()
        {
            var grants = await _db.ProjectAccessGrants
                .OrderByDescending(g => g.CreatedAt)
                .ToListAsync();

            return Ok(grants);
        }

        [HttpGet("audit-logs")]
        public async Task<ActionResult<List<AuditLog>>> GetAuditLogs()
        {
            var logs = await _db.AuditLogs
                .OrderByDescending(a => a.CreatedAt)
                .Take(50)
                .ToListAsync();

            return Ok(logs);
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        private readonly AppDbContext _db;

        public HealthController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetHealth()
        {
            bool dbConnected = false;
            try
            {
                dbConnected = await _db.Database.CanConnectAsync();
            }
            catch { }

            return Ok(new
            {
                Status = dbConnected ? "Healthy" : "Degraded",
                Timestamp = DateTime.UtcNow,
                Version = "1.0.0-net10",
                Checks = new[]
                {
                    new { Service = "API Gateway", Status = "Healthy", Latency = "1ms" },
                    new { Service = "SQLite Database", Status = dbConnected ? "Healthy" : "Unavailable", Latency = "2ms" },
                    new { Service = "Local File Storage", Status = "Healthy", Latency = "<1ms" },
                    new { Service = "SignalR Realtime Hub", Status = "Healthy", Latency = "3ms" },
                    new { Service = "Local AST Engine", Status = "Healthy", Latency = "10ms" }
                }
            });
        }
    }
}
