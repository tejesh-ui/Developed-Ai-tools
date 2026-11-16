import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ExternalTransferAuth } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-security',
  standalone: true,
  imports: [CommonModule, BadgeComponent, ButtonComponent],
  template: `
    <div class="security-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Security, Privacy & Data Boundary Governance</h1>
          <p class="page-subtitle">Inspect local-first execution boundaries, manage access grants, and audit external AI dispatches.</p>
        </div>
      </div>

      <!-- Privacy Mode Banner -->
      <div class="va-card privacy-banner" *ngIf="privacyInfo">
        <div class="banner-icon">🛡️</div>
        <div class="banner-content">
          <div class="banner-title-row">
            <h3 class="banner-title">{{ privacyInfo.ActiveMode }}</h3>
            <span class="badge badge-healthy">Strict Egress Guard Active</span>
          </div>
          <p class="banner-desc">{{ privacyInfo.Description }}</p>
        </div>
      </div>

      <!-- External Data Transfer Authorizations (MANDATORY REQUIREMENT) -->
      <div class="va-card">
        <div class="va-card-header">
          <div>
            <h2 class="va-card-title">External Data-Transfer Authorizations</h2>
            <p class="subtitle-text">
              Explicit cryptographic authorization required before any file snippet or token leaves host memory.
            </p>
          </div>
          <span class="badge badge-blocked">{{ transfers.length }} Requests</span>
        </div>

        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Target Provider & Model</th>
                <th>Transfer Purpose</th>
                <th>Data Categories & Scope</th>
                <th>Destination & Retention Policy</th>
                <th>Status</th>
                <th>Governance Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of transfers">
                <td>
                  <strong>{{ t.providerName }}</strong>
                  <div class="text-muted">{{ t.modelName }}</div>
                </td>
                <td class="purpose-cell">{{ t.purpose }}</td>
                <td>
                  <div><strong>Categories:</strong> {{ t.dataCategories }}</div>
                  <div class="code-scope"><code>{{ t.codeScope }}</code></div>
                </td>
                <td>
                  <div><strong>Dest:</strong> <code>{{ t.destination }}</code></div>
                  <div class="retention-info">{{ t.retentionInfo }}</div>
                </td>
                <td><va-badge [status]="t.status"></va-badge></td>
                <td>
                  <div class="btn-group">
                    <button *ngIf="t.status === 'Pending'" class="btn btn-primary btn-sm" (click)="openAuthModal(t)">
                      Review & Authorize
                    </button>
                    <button *ngIf="t.status === 'Authorized'" class="btn btn-destructive btn-sm" (click)="revoke(t.id)">
                      Revoke Access
                    </button>
                    <span *ngIf="t.status === 'Revoked'" class="text-error">Revoked</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Project Access Grants -->
      <div class="va-card">
        <div class="va-card-header">
          <h2 class="va-card-title">Project Access Grants & Collaborators</h2>
        </div>

        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Recipient Email</th>
                <th>Assigned Role</th>
                <th>Authorized Scope</th>
                <th>Purpose</th>
                <th>Expiry</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let g of accessGrants">
                <td><strong>{{ g.recipientEmail }}</strong></td>
                <td><va-badge [status]="g.role"></va-badge></td>
                <td><code>{{ g.authorizedScope }}</code></td>
                <td>{{ g.purpose }}</td>
                <td>{{ g.expiryDate | date:'mediumDate' }}</td>
                <td><span class="badge badge-success">Active</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Audit Events -->
      <div class="va-card">
        <div class="va-card-header">
          <h2 class="va-card-title">Security & Audit Event Trail</h2>
        </div>

        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User / Principal</th>
                <th>Action</th>
                <th>Entity Target</th>
                <th>Audit Details</th>
                <th>Client IP</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let log of auditLogs">
                <td>{{ log.createdAt | date:'medium' }}</td>
                <td><code>{{ log.userId }}</code></td>
                <td><strong>{{ log.action }}</strong></td>
                <td>{{ log.entityType }}</td>
                <td>{{ log.details }}</td>
                <td><code>{{ log.ipAddress }}</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Authorization Modal (MANDATORY REQUIREMENT 8) -->
      <div class="modal-backdrop" *ngIf="activeModalTransfer">
        <div class="modal-card">
          <div class="modal-header">
            <h3>Authorize External Data Transfer</h3>
            <button class="close-btn" (click)="activeModalTransfer = null">&times;</button>
          </div>
          <div class="modal-body">
            <div class="auth-warning">
              ⚠️ By granting authorization, the specified data scope will be transmitted to the external AI provider for processing.
            </div>

            <div class="meta-row">
              <span class="m-lbl">Provider & Model:</span>
              <span class="m-val">{{ activeModalTransfer.providerName }} ({{ activeModalTransfer.modelName }})</span>
            </div>
            <div class="meta-row">
              <span class="m-lbl">Specific Purpose:</span>
              <span class="m-val">{{ activeModalTransfer.purpose }}</span>
            </div>
            <div class="meta-row">
              <span class="m-lbl">Data Scope to be Transmitted:</span>
              <span class="m-val code-scope">{{ activeModalTransfer.codeScope }}</span>
            </div>
            <div class="meta-row">
              <span class="m-lbl">Data Categories:</span>
              <span class="m-val">{{ activeModalTransfer.dataCategories }}</span>
            </div>
            <div class="meta-row">
              <span class="m-lbl">Destination Endpoint:</span>
              <span class="m-val">{{ activeModalTransfer.destination }}</span>
            </div>
            <div class="meta-row">
              <span class="m-lbl">Retention Agreement:</span>
              <span class="m-val">{{ activeModalTransfer.retentionInfo }}</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="activeModalTransfer = null">Cancel</button>
            <va-button variant="primary" (action)="confirmAuthorize()" [loading]="isAuthorizing">
              Sign & Confirm Authorization
            </va-button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .security-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .privacy-banner { display: flex; align-items: flex-start; gap: 16px; background: #F0FDF4; border-color: #BBF7D0; }
    .banner-icon { font-size: 32px; }
    .banner-content { flex: 1; }
    .banner-title-row { display: flex; align-items: center; justify-content: space-between; }
    .banner-title { font-size: 16px; font-weight: 700; color: #166534; }
    .banner-desc { font-size: 13px; color: #15803D; margin-top: 4px; line-height: 1.5; }

    .subtitle-text { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
    .purpose-cell { font-size: 12.5px; max-width: 240px; }
    .code-scope { font-family: var(--font-family-mono); font-size: 11.5px; margin-top: 2px; color: var(--color-teal-primary); }
    .retention-info { font-size: 11.5px; color: var(--color-text-muted); margin-top: 2px; }
    .btn-group { display: flex; gap: 6px; }
    .text-error { color: var(--color-error); font-weight: 600; font-size: 12px; }

    .modal-backdrop { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(11, 31, 54, 0.6); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal-card { background: #FFFFFF; border-radius: var(--radius-dialog); width: 100%; max-width: 560px; box-shadow: var(--shadow-dialog); overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--color-border); }
    .modal-header h3 { font-size: 16px; font-weight: 600; color: var(--color-navy-midnight); }
    .close-btn { background: none; border: none; font-size: 22px; cursor: pointer; color: var(--color-text-secondary); }
    .modal-body { padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    .auth-warning { background: var(--color-warning-bg); border-left: 3px solid var(--color-warning); padding: 10px; font-size: 12.5px; color: #78350F; line-height: 1.4; }
    .meta-row { display: flex; flex-direction: column; gap: 2px; }
    .m-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--color-text-secondary); }
    .m-val { font-size: 13px; color: var(--color-navy-midnight); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; background: #F8FAFC; border-top: 1px solid var(--color-border); }
  `]
})
export class SecurityComponent implements OnInit {
  privacyInfo: any = null;
  transfers: ExternalTransferAuth[] = [];
  accessGrants: any[] = [];
  auditLogs: any[] = [];

  activeModalTransfer: ExternalTransferAuth | null = null;
  isAuthorizing = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.api.getPrivacyMode().subscribe(info => this.privacyInfo = info);
    this.api.getExternalTransfers().subscribe(t => this.transfers = t);
    this.api.getAccessGrants().subscribe(g => this.accessGrants = g);
    this.api.getSecurityAuditLogs().subscribe(l => this.auditLogs = l);
  }

  openAuthModal(t: ExternalTransferAuth) {
    this.activeModalTransfer = t;
  }

  confirmAuthorize() {
    if (!this.activeModalTransfer) return;
    this.isAuthorizing = true;
    this.api.authorizeTransfer(this.activeModalTransfer.id).subscribe({
      next: () => {
        this.isAuthorizing = false;
        this.activeModalTransfer = null;
        this.loadAll();
      },
      error: () => this.isAuthorizing = false
    });
  }

  revoke(id: string) {
    if (confirm('Revoke external AI transfer authorization immediately?')) {
      this.api.revokeTransfer(id).subscribe({
        next: () => this.loadAll()
      });
    }
  }
}
