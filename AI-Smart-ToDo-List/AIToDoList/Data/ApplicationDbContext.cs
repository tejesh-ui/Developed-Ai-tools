using AIToDoList.Models;
using Microsoft.EntityFrameworkCore;

namespace AIToDoList.Data;

/// <summary>
/// Entity Framework Core database context for the application.
/// Connects our C# models to the SQLite database file.
/// </summary>
public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // Represents the "Tasks" table in SQLite.
    public DbSet<TaskItem> Tasks => Set<TaskItem>();
}
