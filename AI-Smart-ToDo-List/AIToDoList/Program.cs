using AIToDoList.Data;
using AIToDoList.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add MVC controllers and Razor views.
builder.Services.AddControllersWithViews();

// Register the SQLite database context so controllers can read and save tasks.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Data Source=aitodolist.db";
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(connectionString));

// Register AIService with a managed HttpClient and a 30-second timeout.
builder.Services.AddHttpClient<AIService>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(30);
});

var app = builder.Build();

// Automatically create or update the SQLite database on startup (useful for Docker & Codespaces).
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    dbContext.Database.Migrate();
}

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}
app.UseRouting();

app.UseAuthorization();

app.MapStaticAssets();

// Open the Tasks dashboard by default at "/".
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Tasks}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();
