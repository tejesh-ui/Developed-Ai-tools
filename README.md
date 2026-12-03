# Developed AI Tools

A collection of AI-powered developer and productivity applications, organized into separate self-contained project folders.

---

## Projects in This Repository

| Folder | Description | Tech Stack |
| :--- | :--- | :--- |
| **[AI-Smart-ToDo-List/](./AI-Smart-ToDo-List)** | Beginner-friendly AI task manager with priority/category analysis, time estimates, actionable steps, and Mock/OpenAI API modes. | C#, ASP.NET Core 10 MVC, EF Core, SQLite, Bootstrap 5 |
| **[VerifyAI/](./VerifyAI)** | Full-stack AI-powered software verification, requirement traceability, test execution, and controlled code repair platform (`frontend/`, `backend/`, `.vscode/`). | Angular, TypeScript, ASP.NET Core 10 Web API, EF Core, SQLite, SignalR |

---

## Notes on Repository Structure

- **`.devcontainer/`** sits at the repository root because GitHub Codespaces only detects devcontainer configurations from the root `.devcontainer/` directory. Use **Code → Codespaces → New with options...** to launch **AI Smart To-Do List (.NET 10)**.
- Each project folder (`AI-Smart-ToDo-List/` and `VerifyAI/`) contains its own `README.md` with setup, test, and run commands.
