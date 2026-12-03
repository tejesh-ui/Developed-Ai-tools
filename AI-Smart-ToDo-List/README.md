# AI Smart To-Do List

A beginner-friendly **ASP.NET Core MVC** task management web application built with **C#**, **Bootstrap 5**, **Entity Framework Core**, and **SQLite**. It lets users create, filter, edit, complete, and delete tasks, and includes an **Analyze with AI** feature (with both an offline **Mock AI** mode and real **OpenAI API** integration).

---

## Project Structure

```text
Ai.Smart todo list/
├── .gitignore
├── README.md
└── AIToDoList/
    ├── Controllers/
    │   ├── HomeController.cs       # Redirects /Home/Index to Tasks dashboard; handles Error/Privacy
    │   └── TasksController.cs      # Index, Create, Edit, Complete, Analyze, Delete actions
    ├── Data/
    │   └── ApplicationDbContext.cs # EF Core DbContext mapping TaskItem to SQLite "Tasks" table
    ├── Migrations/                 # EF Core database migrations (InitialCreate)
    ├── Models/
    │   ├── TaskItem.cs             # Database entity + DataAnnotations validation
    │   ├── AIAnalysisResult.cs     # Structured JSON model for AI suggestions
    │   └── ErrorViewModel.cs
    ├── Services/
    │   └── AIService.cs            # Mock AI & OpenAI API integration with error handling
    ├── Views/
    │   ├── Shared/
    │   │   ├── _Layout.cshtml      # Bootstrap 5 layout & top navigation bar
    │   │   └── _ValidationScriptsPartial.cshtml
    │   └── Tasks/
    │       ├── Index.cshtml        # Dashboard, summary cards, filters, task cards & AI output
    │       ├── Create.cshtml       # Add new task form
    │       ├── Edit.cshtml         # Edit title, description, priority, category, due date, status
    │       └── Delete.cshtml       # Delete confirmation page
    ├── wwwroot/
    │   ├── css/site.css            # Clean white-background card styles
    │   ├── js/site.js              # Double-submit protection for forms
    │   └── lib/                    # Local Bootstrap 5.3.3 and jQuery libraries
    ├── appsettings.json            # SQLite connection string and non-secret AI settings
    ├── AIToDoList.csproj           # Project file targeting .NET 10 (net10.0)
    └── Program.cs                  # Configures MVC, SQLite DbContext, HttpClient, and routing
```

---

## Prerequisites

- [.NET 8 SDK or newer](https://dotnet.microsoft.com/download) *(this project is configured for `.NET 10`, `net10.0`)*
- Optional IDE: **Visual Studio 2022** or **Visual Studio Code**
- Optional: EF Core CLI tool (`dotnet-ef`):
  ```powershell
  dotnet tool install --global dotnet-ef --version 10.0.*
  ```

---

## Quick Start (Offline Mock AI Mode)

By default, `"UseMock": true` is enabled in `AIToDoList/appsettings.json`, so you can run and test the entire app—including **Analyze with AI**—without an API key.

1. Move into the project folder:
   ```powershell
   cd AIToDoList
   ```

2. Restore dependencies and create/update the SQLite database (`aitodolist.db`):
   ```powershell
   dotnet restore
   $env:PATH = "$env:USERPROFILE\.dotnet\tools;$env:PATH"
   dotnet ef database update
   ```

3. Build and run the application:
   ```powershell
   dotnet build
   dotnet run
   ```

4. Open the URL shown in the terminal (default: `http://localhost:5171`).

---

## Entity Framework Core Migration Commands

If you ever change `Models/TaskItem.cs`, create and apply a new migration from inside `AIToDoList/`:

```powershell
# Add a new migration after editing a model
dotnet ef migrations add <MigrationName>

# Apply pending migrations to aitodolist.db
dotnet ef database update
```

*(In Visual Studio 2022 Package Manager Console, the equivalents are `Add-Migration <MigrationName>` and `Update-Database`.)*

---

## Configuring the Real AI API (No Hardcoded Secrets)

Never place real API keys in `appsettings.json` or source code.

### 1. Sample Configuration (`AIToDoList/appsettings.json` using placeholders)

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=aitodolist.db"
  },
  "AI": {
    "UseMock": false,
    "ApiUrl": "https://api.openai.com/v1/chat/completions",
    "Model": "gpt-4o-mini",
    "ApiKey": "YOUR_API_KEY_HERE"
  }
}
```

### 2. Store Your API Key Securely (Recommended)

Keep `"ApiKey": ""` in `appsettings.json`, set `"UseMock": false`, and store your real key using **.NET User Secrets** or an **Environment Variable**:

**Option A — .NET User Secrets (for local development):**
```powershell
cd AIToDoList
dotnet user-secrets set "AI:ApiKey" "YOUR_REAL_API_KEY"
```

**Option B — Environment Variable (PowerShell):**
```powershell
$env:AI__ApiKey = "YOUR_REAL_API_KEY"
# or:
$env:OPENAI_API_KEY = "YOUR_REAL_API_KEY"
```

---

## Manual Testing Checklist (All 10 Scenarios)

1. **Create a task:** Click **+ Add Task**, enter `"Prepare for Java interview tomorrow."`, optional description, and tomorrow's due date, then click **Save Task**.
2. **View all tasks:** Verify the task appears on the dashboard with updated **Total Tasks** and **Pending Tasks** summary cards. Test **All Tasks**, **Pending**, and **Completed** filters.
3. **Edit an existing task:** Click **Edit**, update description/priority/due date, and click **Update Task**.
4. **Analyze with Mock AI:** With `"UseMock": true`, click **Analyze with AI**. Verify Priority (`High`), Category (`Interview Preparation`), Estimated Time (`3 hours`), Suggested Steps (1–4), and Reason appear.
5. **Analyze with Real AI API:** Set `"UseMock": false`, set your API key via `dotnet user-secrets`, restart the app, and click **Analyze with AI** on a task.
6. **Handle an AI API failure:** Set `"UseMock": false` with no key (or an invalid key/URL), click **Analyze with AI**, and verify a friendly red alert appears with a **Retry** button while the task remains safe.
7. **Mark as completed:** Click **Complete** on a pending task and verify its card visually dims with a strikethrough title and **Completed Tasks** count increases.
8. **Invalid task submission:** Open **+ Add Task** and click **Save Task** with an empty title; verify validation blocks submission with `"Please enter a task title."`.
9. **Delete a task:** Click **Delete**, verify the confirmation page appears, and click **Confirm Delete**.
10. **Persistence across restart:** Stop the server (`Ctrl+C`), run `dotnet run` again, and refresh the browser to confirm tasks remain saved in `aitodolist.db`.

---

## Publishing the Application

### Option 1: Command Line (`dotnet publish`)

Run from inside `AIToDoList/`:

```powershell
dotnet publish -c Release -o ./publish
```

To run the published app:

```powershell
cd publish
dotnet AIToDoList.dll --urls http://localhost:5000
```

Set production secrets as environment variables before starting (`AI__ApiKey` or `OPENAI_API_KEY`), because User Secrets are only for local development.

### Option 2: Visual Studio 2022

1. Right-click the **AIToDoList** project in **Solution Explorer** and choose **Publish...**.
2. Choose **Folder** (for local/server deployment) or **Azure** (Azure App Service).
3. Click **Publish** to generate the release build output.

---

## Run Live from GitHub (Codespaces & Docker)

### Run Inside GitHub with Codespaces
1. Open the GitHub repository → **Code** → **Codespaces** → **New with options...**
2. Select **AI Smart To-Do List (.NET 10)** (`.devcontainer/ai-smart-todo-list/devcontainer.json`).
3. Codespaces automatically restores dependencies, creates `aitodolist.db`, runs the app on port `5171`, and opens the live preview URL.

### Deploy to Railway, Render, or Any Docker Host
- Use the included `Dockerfile` (inside `AI-Smart-ToDo-List/`) and set the service **Root Directory** to `AI-Smart-ToDo-List`.
- The app automatically applies EF Core SQLite migrations on startup and binds to `$PORT` (default `8080`).
