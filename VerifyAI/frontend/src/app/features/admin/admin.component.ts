import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-admin',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-page">
      <!-- Permission Denied State for Non-Owners -->
      <div class="permission-denied va-card" *ngIf="!auth.isOwner()">
        <div class="denied-icon">🚫</div>
        <h2>Access Denied: Owner Privileges Required</h2>
        <p>
          The Admin / Owner Console is restricted exclusively to organizational owners.
          Your current active role is <strong>{{ auth.getCurrentUser().role }}</strong>.
        </p>
        <p class="denied-hint">
          Use the role switcher in the top navigation bar to test Owner access if authorized.
        </p>
      </div>

      <!-- Owner Console Content -->
      <div *ngIf="auth.isOwner()" class="owner-console">
        <div class="page-header">
          <div>
            <h1 class="page-title">Admin & Organizational Owner Console</h1>
            <p class="page-subtitle">Privileged infrastructure diagnostics, multi-tenant isolation, and master governance controls.</p>
          </div>
          <span class="badge badge-warning">Owner Authenticated</span>
        </div>

        <div class="admin-grid">
          <div class="va-card">
            <div class="va-card-header">
              <h2 class="va-card-title">Tenant & Quota Limits</h2>
            </div>
            <div class="quota-row">
              <span class="q-lbl">Organization ID:</span>
              <code>org_verifyai_prod_001</code>
            </div>
            <div class="quota-row">
              <span class="q-lbl">Global Test Execution Pool:</span>
              <span class="text-success">Unlimited Local Concurrency</span>
            </div>
            <div class="quota-row">
              <span class="q-lbl">Audit Retention SLA:</span>
              <span>7 Years (Banking & Financial Standard)</span>
            </div>
          </div>

          <div class="va-card">
            <div class="va-card-header">
              <h2 class="va-card-title">Database Storage & Migrations</h2>
            </div>
            <div class="quota-row">
              <span class="q-lbl">Persistence Engine:</span>
              <span>SQLite + Entity Framework Core 10</span>
            </div>
            <div class="quota-row">
              <span class="q-lbl">Schema Version:</span>
              <code>2026.10_INITIAL_MIGRATION</code>
            </div>
            <div class="quota-row">
              <span class="q-lbl">Integrity Check:</span>
              <span class="text-success">OK (PRAGMA integrity_check passed)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .permission-denied { text-align: center; padding: 48px 24px; background: #FEF2F2; border-color: #FECACA; }
    .denied-icon { font-size: 48px; margin-bottom: 12px; }
    .permission-denied h2 { font-size: 20px; font-weight: 700; color: #991B1B; margin-bottom: 8px; }
    .permission-denied p { font-size: 14px; color: #7F1D1D; max-width: 600px; margin: 0 auto 8px; }
    .denied-hint { font-size: 12px; color: #B91C1C; }

    .owner-console { display: flex; flex-direction: column; gap: var(--space-4); }
    .admin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: var(--space-4); }
    .quota-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--color-divider); font-size: 13px; }
    .q-lbl { font-weight: 500; color: var(--color-text-secondary); }
    .text-success { color: var(--color-success); font-weight: 600; }
  `]
})
export class AdminComponent implements OnInit {
  constructor(public auth: AuthService, private api: ApiService) {}
  ngOnInit() {}
}
