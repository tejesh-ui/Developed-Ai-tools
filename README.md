# Developed AI Tools

# VerifyAI — AI-Powered Software Verification, Testing, Controlled Code Repair & Delivery Platform

VerifyAI is an enterprise software verification, requirement traceability, isolated test execution, and controlled code repair platform built for mission-critical software engineering teams.

---

## 1. UI/UX Design System Specification

- **Product Identity**: VerifyAI
- **Visual Style**: Professional enterprise SaaS, clean, minimal, trustworthy, developer-focused
- **Primary Theme**: Midnight Navy (`#14243A`) + Teal (`#0F766E`)
- **Default Appearance**: Light Theme
- **Frontend Stack**: Angular 19+, TypeScript, Angular Router, Reactive Forms, RxJS, Angular HttpClient
- **Backend Stack**: C# ASP.NET Core 10 Web API, Entity Framework Core with SQLite, SignalR Real-Time Hubs

### Centralized CSS Design Tokens
All design tokens are centralized in `frontend/src/styles.scss`:
- **Midnight Navy**: `#14243A`
- **Deep Navy**: `#0B1F36`
- **Primary Teal**: `#0F766E`
- **Teal Hover**: `#115E59`
- **Light Teal Surface**: `#E8F5F2`
- **Main Background**: `#F4F7FA`
- **Card Background**: `#FFFFFF`
- **Borders & Dividers**: `#DCE5EF` & `#E8EDF3`
- **Semantic Colors**: Success (`#15803D`), Error (`#B91C1C`), Warning (`#B45309`), Info (`#1D4ED8`), Neutral (`#64748B`), Disabled (`#94A3B8`)

---

## 2. Navigation Structure & Routes

The expanded left sidebar provides navigation across three core operational groups:

### Workspace
1. `/dashboard` — Executive overview metrics, test distribution, defects, system health, privacy boundary.
2. `/projects` — Project inventory, new project creation, and safe ZIP archive extraction.
3. `/project-files` — Three-panel code explorer (folder tree, safe preview, traceability metadata).
4. `/requirements` — Confirmed requirements, acceptance criteria, and AI-suggested specification reviews.
5. `/mapping` — Bi-directional requirement traceability matrix connecting requirements to files, tests, and defects.
6. `/test-plans` — Test suites, prerequisites, steps, expected assertions, and QA approval workflow.
7. `/test-runs` — Live test execution center with container progress and real-time logs.
8. `/defects` — Verified defects, severity rankings, reproduction steps, source location, and retest states.
9. `/code-changes` — Controlled code repair with line-by-line unified diffs, sign-off, and rollback.
10. `/ai-suggestions` — Architectural advisory with benefit/risk/effort scoring (never silently applied).
11. `/reports` — Certified delivery packages with SHA-256 checksums and validated artifact downloads.

### Billing
12. `/billing` — Indian Rupee (INR ₹) subscription overview, credit balance, and renewal dates.
13. `/pricing` — INR tier comparison (Developer Starter ₹4,999, Developer Pro ₹14,999, Enterprise ₹49,999).
14. `/credits` — AI credit ledger, token consumption history, and instant top-ups.
15. `/invoices` — GST-compliant tax invoices with HSN/SAC codes and gateway references.

### Administration
16. `/settings` — Developer workspace preferences, timeout rules, and sandbox execution settings.
17. `/security` — Local-first privacy mode, external AI data transfer authorization modal, and audit logs.
18. `/admin` — Owner-only privileged console (enforces backend & frontend permission-denied state).

---

## 3. Getting Started & Running Locally

### Prerequisites
- .NET 10 SDK (`dotnet --version` >= 10.0)
- Node.js (`node -v` >= 20.0, npm >= 10.0)

### Running the ASP.NET Core 10 Web API Backend
```bash
cd backend/VerifyAI.Api
dotnet run
```
The backend starts on `http://localhost:5000` and `https://localhost:5001`. It automatically initializes `verifyai.db` with seeded real data.

### Running the Angular Frontend
```bash
cd frontend
npm start
```
The frontend is served at `http://localhost:4200`.

---

## 4. Verification & Automated Test Commands

### Backend Tests (xUnit)
Run the automated test suite covering metrics calculation, patch approval, external transfer authorization, and billing ledger calculations:
```bash
dotnet test backend/VerifyAI.Tests
```
*Result: 6 Passed, 0 Failed.*

### Frontend Production Build
```bash
cd frontend
npm run build
```
*Result: Clean bundle compilation with 0 warnings and 0 errors.*

### Frontend Unit Tests (Vitest)
```bash
cd frontend
npm test -- --watch=false
```
*Result: 9 Passed, 0 Failed.*
