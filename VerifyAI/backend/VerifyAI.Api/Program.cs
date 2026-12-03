using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using VerifyAI.Api.Data;
using VerifyAI.Api.Hubs;

var builder = WebApplication.CreateBuilder(args);

// 1. Add DbContext with SQLite
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "Data Source=verifyai.db";
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString));

// 2. Add SignalR
builder.Services.AddSignalR();

// 3. Add CORS for Frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "http://127.0.0.1:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// 4. Add Authentication & JWT
var jwtKey = builder.Configuration["Jwt:Key"] ?? "VerifyAI_Super_Secret_Security_Key_2026_AtLeast32BytesLong!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "VerifyAI",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "VerifyAI_Client",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("OwnerOnly", policy => policy.RequireRole("Owner"));
    options.AddPolicy("AdminOrOwner", policy => policy.RequireRole("Admin", "Owner"));
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

var app = builder.Build();

// Ensure Database and Seed initial data
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await DbSeeder.SeedAsync(db);
}

app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

// Root route so visitors navigating to port 5000 see a clean dashboard gateway
app.MapGet("/", () => Results.Content(@"<!DOCTYPE html>
<html>
<head>
  <meta charset='utf-8'>
  <title>VerifyAI Backend Gateway</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #F4F7FA; color: #14243A; padding: 40px; display: flex; justify-content: center; }
    .card { background: white; border-radius: 12px; padding: 32px; max-width: 600px; border: 1px solid #DCE5EF; box-shadow: 0 4px 12px rgba(15,23,42,0.06); }
    h1 { color: #14243A; margin-top: 0; display: flex; align-items: center; gap: 10px; }
    .badge { background: #E8F5F2; color: #0F766E; font-size: 12px; padding: 4px 10px; border-radius: 9999px; font-weight: 600; }
    p { color: #64748B; line-height: 1.6; }
    .btn { display: inline-block; background: #0F766E; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0; }
    .btn:hover { background: #115E59; }
    .links { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 16px; margin-top: 16px; }
    .links a { color: #0F766E; text-decoration: none; font-weight: 500; }
    .links a:hover { text-decoration: underline; }
    code { background: #F1F5F9; padding: 2px 6px; border-radius: 4px; font-family: monospace; }
  </style>
</head>
<body>
  <div class='card'>
    <h1>VerifyAI Engine <span class='badge'>API Active</span></h1>
    <p>You have reached the <strong>ASP.NET Core 10 Web API backend</strong> on port <code>5000</code>.</p>
    <p>To access the full interactive <strong>VerifyAI Web Application</strong>, open the Angular user interface:</p>
    <a class='btn' href='http://localhost:4200'>Open VerifyAI Web App (Port 4200) &rarr;</a>
    <div class='links'>
      <strong>Available API Endpoints:</strong>
      <ul>
        <li><a href='/api/dashboard/overview'>/api/dashboard/overview</a> — Live Telemetry & Metrics</li>
        <li><a href='/api/health'>/api/health</a> — System Health Checks</li>
        <li><a href='/api/projects'>/api/projects</a> — Project Inventory</li>
        <li><a href='/api/billing/summary'>/api/billing/summary</a> — Billing & INR Limits</li>
      </ul>
    </div>
  </div>
</body>
</html>", "text/html"));

app.MapControllers();
app.MapHub<ExecutionHub>("/hubs/execution");

app.Run();
