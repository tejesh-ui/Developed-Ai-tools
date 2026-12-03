import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-mapping',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mapping-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Requirement Traceability Matrix</h1>
          <p class="page-subtitle">Inspect bi-directional lineage connecting requirements to files, assertions, and defects.</p>
        </div>
      </div>

      <div class="va-card">
        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Requirement</th>
                <th>Source Code Reference</th>
                <th>Confidence</th>
                <th>Automated Assertions</th>
                <th>Known Defects</th>
                <th>Coverage Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of matrix">
                <td>
                  <strong>{{ item.requirement.code }}</strong>: {{ item.requirement.title }}
                </td>
                <td>
                  <div *ngFor="let m of item.mappedFiles" class="mapping-ref">
                    <code>{{ m.targetName }}</code>
                    <p class="evidence-text">{{ m.evidenceText }}</p>
                  </div>
                  <span *ngIf="item.mappedFiles.length === 0" class="text-muted">Unmapped in source</span>
                </td>
                <td>
                  <span class="confidence-badge" *ngIf="item.mappedFiles[0]">
                    {{ (item.mappedFiles[0].confidenceScore * 100) | number:'1.0-0' }}%
                  </span>
                </td>
                <td>
                  <div *ngFor="let t of item.associatedTests" class="test-pill">
                    <strong>{{ t.code }}</strong>: {{ t.title }}
                  </div>
                  <span *ngIf="item.associatedTests.length === 0" class="badge badge-error">No Tests</span>
                </td>
                <td>
                  <div *ngFor="let d of item.associatedDefects">
                    <span class="badge badge-critical">{{ d.code }}</span>
                  </div>
                  <span *ngIf="item.associatedDefects.length === 0" class="text-success">Clean</span>
                </td>
                <td>
                  <span class="badge" [class.badge-passed]="item.coverageRatio > 0" [class.badge-blocked]="item.coverageRatio === 0">
                    {{ item.coverageRatio > 0 ? 'Covered' : 'Uncovered' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mapping-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .mapping-ref { margin-bottom: 4px; }
    .evidence-text { font-size: 11.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .confidence-badge { font-size: 12px; font-weight: 700; color: var(--color-teal-primary); background: var(--color-teal-surface); padding: 2px 8px; border-radius: var(--radius-sm); }
    .test-pill { font-size: 12px; color: var(--color-navy-midnight); margin-bottom: 4px; }
    .text-success { color: var(--color-success); font-weight: 600; font-size: 12px; }
    .text-muted { color: var(--color-text-muted); font-size: 12px; }
  `]
})
export class MappingComponent implements OnInit {
  matrix: any[] = [];

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadMatrix(p.id);
    });
  }

  loadMatrix(projectId: string) {
    this.api.getTraceabilityMatrix(projectId).subscribe({
      next: (data) => this.matrix = data
    });
  }
}
