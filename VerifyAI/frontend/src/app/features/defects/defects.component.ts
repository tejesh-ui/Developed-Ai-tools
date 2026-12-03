import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { Defect } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-defects',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="defects-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Defect Tracking & Root Cause Analysis</h1>
          <p class="page-subtitle">Track verified failures, reproduction steps, code locations, and retest states.</p>
        </div>
      </div>

      <div class="va-card">
        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Defect</th>
                <th>Severity</th>
                <th>Reproduction & Expected</th>
                <th>Source Location</th>
                <th>Retest Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of defects">
                <td>
                  <strong>{{ d.code }}</strong>: {{ d.title }}
                  <div class="root-cause" *ngIf="d.rootCauseAnalysis">
                    <em>Root Cause:</em> {{ d.rootCauseAnalysis }}
                  </div>
                </td>
                <td><va-badge [status]="d.severity"></va-badge></td>
                <td>
                  <div class="repro-text"><strong>Steps:</strong> {{ d.reproductionSteps }}</div>
                  <div class="expected-text"><strong>Expected:</strong> {{ d.expectedResult }}</div>
                </td>
                <td><code>{{ d.sourceLocation }}</code></td>
                <td><va-badge [status]="d.retestStatus"></va-badge></td>
                <td>
                  <button *ngIf="d.retestStatus !== 'VerifiedFixed'" class="btn btn-secondary btn-sm" (click)="markVerified(d.id)">
                    Verify Fixed
                  </button>
                  <span *ngIf="d.retestStatus === 'VerifiedFixed'" class="text-success">Fixed ✓</span>
                </td>
              </tr>
              <tr *ngIf="defects.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">No open defects recorded for project.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .defects-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .root-cause { font-size: 12px; color: var(--color-text-secondary); margin-top: 4px; }
    .repro-text, .expected-text { font-size: 12px; color: var(--color-text-secondary); margin-bottom: 2px; }
    .text-success { color: var(--color-success); font-weight: 600; font-size: 13px; }
  `]
})
export class DefectsComponent implements OnInit {
  defects: Defect[] = [];

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadDefects(p.id);
    });
  }

  loadDefects(projectId: string) {
    this.api.getDefects(projectId).subscribe({
      next: (defs) => this.defects = defs
    });
  }

  markVerified(id: string) {
    this.api.updateRetestStatus(id, 2).subscribe({ // 2 = VerifiedFixed
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadDefects(p.id);
      }
    });
  }
}
