import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { TestCase } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-test-plans',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="testplans-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Test Plans & Suite Governance</h1>
          <p class="page-subtitle">Inspect test prerequisites, multi-step assertions, evidence rules, and QA approvals.</p>
        </div>
      </div>

      <div class="va-card">
        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Test Code</th>
                <th>Title & Prerequisites</th>
                <th>Category</th>
                <th>Expected Assertion</th>
                <th>Review Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of testCases">
                <td><code>{{ t.code }}</code></td>
                <td>
                  <strong>{{ t.title }}</strong>
                  <div class="prereq-text"><em>Prereq:</em> {{ t.prerequisites }}</div>
                </td>
                <td><va-badge [status]="t.category"></va-badge></td>
                <td class="assertion-cell">{{ t.expectedResult }}</td>
                <td><va-badge [status]="t.reviewStatus"></va-badge></td>
                <td>
                  <div class="action-btn-row">
                    <button *ngIf="t.reviewStatus !== 'Approved'" class="btn btn-success btn-sm" (click)="approve(t.id)">
                      Approve
                    </button>
                    <button *ngIf="t.reviewStatus !== 'Rejected'" class="btn btn-destructive btn-sm" (click)="reject(t.id)">
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .testplans-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .prereq-text { font-size: 12px; color: var(--color-text-muted); margin-top: 2px; }
    .assertion-cell { font-size: 12.5px; color: var(--color-text-secondary); max-width: 320px; }
    .action-btn-row { display: flex; gap: 6px; }
  `]
})
export class TestPlansComponent implements OnInit {
  testCases: TestCase[] = [];

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadTests(p.id);
    });
  }

  loadTests(projectId: string) {
    this.api.getTestCases(projectId).subscribe({
      next: (tests) => this.testCases = tests
    });
  }

  approve(id: string) {
    this.api.approveTestCase(id).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadTests(p.id);
      }
    });
  }

  reject(id: string) {
    this.api.rejectTestCase(id).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadTests(p.id);
      }
    });
  }
}
