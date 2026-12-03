import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { TestRun } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-test-runs',
  standalone: true,
  imports: [CommonModule, BadgeComponent, ButtonComponent],
  template: `
    <div class="testruns-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Live Test Runs & Execution Center</h1>
          <p class="page-subtitle">Monitor isolated container runs, real-time log outputs, and assertion results.</p>
        </div>
        <div>
          <va-button variant="primary" (action)="executeRun()" [loading]="isRunning">
            ▶️ Run Full Suite
          </va-button>
        </div>
      </div>

      <div class="runs-layout">
        <!-- Runs List -->
        <div class="runs-sidebar va-card">
          <div class="panel-header">
            <span class="panel-title">Execution History</span>
          </div>
          <div class="runs-list">
            <div
              *ngFor="let run of runs"
              class="run-item"
              [class.selected]="run.id === selectedRun?.id"
              (click)="selectRun(run)">
              <div class="run-header">
                <span class="run-number">Run #{{ run.runNumber }}</span>
                <va-badge [status]="run.status"></va-badge>
              </div>
              <div class="run-meta">
                <span>{{ run.passedTests }} passed &bull; {{ run.failedTests }} failed</span>
                <span class="run-time">{{ run.startTime | date:'shortTime' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Run Details & Logs -->
        <div class="run-detail va-card" *ngIf="selectedRun">
          <div class="va-card-header">
            <div>
              <h2 class="va-card-title">Run #{{ selectedRun.runNumber }} Results</h2>
              <span class="env-info">{{ selectedRun.environmentInfo }}</span>
            </div>
            <div class="run-stats">
              <span class="stat-badge pass">{{ selectedRun.passedTests }} Passed</span>
              <span class="stat-badge fail">{{ selectedRun.failedTests }} Failed</span>
              <span class="stat-badge block">{{ selectedRun.blockedTests }} Blocked</span>
            </div>
          </div>

          <!-- Assertions Table -->
          <div class="section-title">Individual Assertions</div>
          <div class="data-table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Test Case</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Expected Output</th>
                  <th>Actual Output</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let res of selectedRun.results">
                  <td>
                    <strong>{{ res.testCaseCode }}</strong>
                    <div class="sub-title">{{ res.testCaseTitle }}</div>
                  </td>
                  <td><code>{{ res.durationMs }}ms</code></td>
                  <td><va-badge [status]="res.status"></va-badge></td>
                  <td class="text-secondary">{{ res.expectedOutput }}</td>
                  <td>
                    <span [class.text-error]="res.status === 'Failed'">{{ res.actualOutput }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Live Log Console -->
          <div class="section-title log-title">Execution Logs</div>
          <div class="console-box">
            <pre class="log-text">{{ selectedRun.logOutput }}</pre>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .testruns-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .runs-layout { display: grid; grid-template-columns: 320px 1fr; gap: var(--space-4); }
    .runs-sidebar { padding: 0; display: flex; flex-direction: column; overflow: hidden; }
    .panel-header { padding: 14px 16px; background: #F8FAFC; border-bottom: 1px solid var(--color-border); }
    .panel-title { font-size: 13.5px; font-weight: 600; color: var(--color-navy-midnight); }

    .runs-list { overflow-y: auto; max-height: 600px; }
    .run-item { padding: 12px 16px; border-bottom: 1px solid var(--color-divider); cursor: pointer; border-left: 3px solid transparent; }
    .run-item:hover { background: #F8FAFC; }
    .run-item.selected { background: var(--color-teal-surface); border-left-color: var(--color-teal-primary); }
    .run-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .run-number { font-weight: 600; font-size: 13.5px; color: var(--color-navy-midnight); }
    .run-meta { display: flex; justify-content: space-between; font-size: 12px; color: var(--color-text-secondary); }
    .run-time { font-family: var(--font-family-mono); color: var(--color-text-muted); }

    .run-detail { display: flex; flex-direction: column; gap: 16px; }
    .env-info { font-size: 12px; color: var(--color-text-muted); font-family: var(--font-family-mono); }
    .run-stats { display: flex; gap: 8px; }
    .stat-badge { font-size: 12px; font-weight: 600; padding: 3px 8px; border-radius: var(--radius-sm); }
    .stat-badge.pass { background: var(--color-success-bg); color: var(--color-success); }
    .stat-badge.fail { background: var(--color-error-bg); color: var(--color-error); }
    .stat-badge.block { background: var(--color-warning-bg); color: var(--color-warning); }

    .section-title { font-size: 13.5px; font-weight: 600; color: var(--color-navy-midnight); }
    .log-title { margin-top: 8px; }
    .sub-title { font-size: 12px; color: var(--color-text-muted); }
    .text-error { color: var(--color-error); font-weight: 600; }

    .console-box { background: #0F172A; border-radius: var(--radius-sm); padding: 14px; max-height: 250px; overflow-y: auto; }
    .log-text { color: #E2E8F0; font-family: var(--font-family-mono); font-size: 12px; line-height: 1.5; margin: 0; white-space: pre-wrap; }

    @media (max-width: 900px) {
      .runs-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class TestRunsComponent implements OnInit {
  runs: TestRun[] = [];
  selectedRun: TestRun | null = null;
  isRunning = false;

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadRuns(p.id);
    });
  }

  loadRuns(projectId: string) {
    this.api.getTestRuns(projectId).subscribe({
      next: (runs) => {
        this.runs = runs;
        if (runs.length > 0) this.selectRun(runs[0]);
      }
    });
  }

  selectRun(run: TestRun) {
    this.api.getTestRunDetails(run.id).subscribe({
      next: (full) => this.selectedRun = full,
      error: () => this.selectedRun = run
    });
  }

  executeRun() {
    const p = this.projectState.getActiveProject();
    if (!p) return;

    this.isRunning = true;
    this.api.executeTestRun(p.id).subscribe({
      next: () => {
        this.isRunning = false;
        this.loadRuns(p.id);
      },
      error: (err) => {
        this.isRunning = false;
        alert('Run error: ' + (err.error?.message || err.message));
      }
    });
  }
}
