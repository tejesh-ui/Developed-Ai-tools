import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell/shell.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProjectsComponent } from './features/projects/projects.component';
import { ProjectFilesComponent } from './features/project-files/project-files.component';
import { RequirementsComponent } from './features/requirements/requirements.component';
import { MappingComponent } from './features/mapping/mapping.component';
import { TestPlansComponent } from './features/test-plans/test-plans.component';
import { TestRunsComponent } from './features/test-runs/test-runs.component';
import { DefectsComponent } from './features/defects/defects.component';
import { CodeChangesComponent } from './features/code-changes/code-changes.component';
import { AiSuggestionsComponent } from './features/ai-suggestions/ai-suggestions.component';
import { ReportsComponent } from './features/reports/reports.component';
import { BillingComponent } from './features/billing/billing.component';
import { PricingComponent } from './features/pricing/pricing.component';
import { CreditsComponent } from './features/credits/credits.component';
import { InvoicesComponent } from './features/invoices/invoices.component';
import { SettingsComponent } from './features/settings/settings.component';
import { SecurityComponent } from './features/security/security.component';
import { AdminComponent } from './features/admin/admin.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      // Workspace
      { path: 'dashboard', component: DashboardComponent },
      { path: 'projects', component: ProjectsComponent },
      { path: 'project-files', component: ProjectFilesComponent },
      { path: 'requirements', component: RequirementsComponent },
      { path: 'mapping', component: MappingComponent },
      { path: 'test-plans', component: TestPlansComponent },
      { path: 'test-runs', component: TestRunsComponent },
      { path: 'defects', component: DefectsComponent },
      { path: 'code-changes', component: CodeChangesComponent },
      { path: 'ai-suggestions', component: AiSuggestionsComponent },
      { path: 'reports', component: ReportsComponent },

      // Billing
      { path: 'billing', component: BillingComponent },
      { path: 'pricing', component: PricingComponent },
      { path: 'credits', component: CreditsComponent },
      { path: 'invoices', component: InvoicesComponent },

      // Administration
      { path: 'settings', component: SettingsComponent },
      { path: 'security', component: SecurityComponent },
      { path: 'admin', component: AdminComponent }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
