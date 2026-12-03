import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { CodePatch } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-code-changes',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="patches-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Controlled Code Repair & Patch Review</h1>
          <p class="page-subtitle">Inspect line-by-line unified diffs, assess risk impacts, and enforce human sign-off.</p>
        </div>
      </div>

      <div class="patches-list">
        <div class="va-card patch-card" *ngFor="let p of patches">
          <div class="va-card-header">
            <div>
              <span class="patch-id">Patch #{{ p.id }}</span>
              <h3 class="patch-summary">{{ p.changeSummary }}</h3>
            </div>
            <va-badge [status]="p.status"></va-badge>
          </div>

          <div class="patch-details-grid">
            <div class="detail-box">
              <span class="d-label">Risk & Impact Summary</span>
              <p class="d-val">{{ p.riskImpactSummary }}</p>
            </div>
            <div class="detail-box">
              <span class="d-label">Required Validation Tests</span>
              <p class="d-val code-val">{{ p.requiredTestsJson }}</p>
            </div>
          </div>

          <!-- Unified Line-by-Line Diff Viewer -->
          <div class="diff-container">
            <div class="diff-header">
              <span class="diff-title">Unified Patch Diff</span>
              <span class="diff-files">{{ p.affectedFilesJson }}</span>
            </div>
            <pre class="diff-pre"><code>{{ p.unifiedDiff }}</code></pre>
          </div>

          <!-- Governance Controls -->
          <div class="patch-footer">
            <div class="signoff-meta">
              <span *ngIf="p.approvedBy"><strong>Sign-off:</strong> {{ p.approvedBy }} at {{ p.appliedAt | date:'medium' }}</span>
              <span *ngIf="!p.approvedBy" class="text-warning">⚠️ Awaiting authorized reviewer approval before staging.</span>
            </div>

            <div class="btn-group">
              <button *ngIf="p.status === 'PendingApproval'" class="btn btn-success btn-sm" (click)="approve(p.id)">
                ✓ Approve & Stage Patch
              </button>
              <button *ngIf="p.status === 'PendingApproval'" class="btn btn-destructive btn-sm" (click)="reject(p.id)">
                ✕ Reject Patch
              </button>
              <button *ngIf="p.status === 'Approved'" class="btn btn-secondary btn-sm" (click)="rollback(p.id)">
                ↺ Rollback Patch
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="patches.length === 0" class="va-card empty-hint">
          No patches currently pending or applied.
        </div>
      </div>
    </div>
  `,
  styles: [`
    .patches-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .patches-list { display: flex; flex-direction: column; gap: var(--space-4); }
    .patch-card { display: flex; flex-direction: column; gap: 14px; }
    .patch-id { font-size: 12px; font-family: var(--font-family-mono); color: var(--color-text-muted); }
    .patch-summary { font-size: 16px; font-weight: 600; color: var(--color-navy-midnight); margin-top: 2px; }

    .patch-details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
    .detail-box { background: #F8FAFC; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 10px 12px; }
    .d-label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--color-text-secondary); display: block; margin-bottom: 4px; }
    .d-val { font-size: 12.5px; color: var(--color-navy-midnight); margin: 0; }
    .code-val { font-family: var(--font-family-mono); }

    .diff-container { background: #0F172A; border-radius: var(--radius-input); overflow: hidden; border: 1px solid #1E293B; }
    .diff-header { display: flex; justify-content: space-between; padding: 8px 12px; background: #1E293B; color: #94A3B8; font-size: 12px; }
    .diff-title { font-weight: 600; color: #E2E8F0; }
    .diff-files { font-family: var(--font-family-mono); }
    .diff-pre { margin: 0; padding: 12px; color: #38BDF8; font-family: var(--font-family-mono); font-size: 12px; line-height: 1.5; overflow-x: auto; }

    .patch-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid var(--color-divider); }
    .signoff-meta { font-size: 12px; color: var(--color-text-secondary); }
    .text-warning { color: var(--color-warning); font-weight: 500; }
    .btn-group { display: flex; gap: 8px; }
    .empty-hint { padding: 32px; text-align: center; color: var(--color-text-muted); font-size: 13px; }
  `]
})
export class CodeChangesComponent implements OnInit {
  patches: CodePatch[] = [];

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadPatches(p.id);
    });
  }

  loadPatches(projectId: string) {
    this.api.getCodePatches(projectId).subscribe({
      next: (patches) => this.patches = patches
    });
  }

  approve(id: string) {
    this.api.approvePatch(id).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadPatches(p.id);
      }
    });
  }

  reject(id: string) {
    this.api.rejectPatch(id).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadPatches(p.id);
      }
    });
  }

  rollback(id: string) {
    this.api.rollbackPatch(id).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadPatches(p.id);
      }
    });
  }
}
