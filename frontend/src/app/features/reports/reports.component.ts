import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { ReportArtifact } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-reports',
  standalone: true,
  imports: [CommonModule, BadgeComponent, ButtonComponent],
  template: `
    <div class="reports-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Verification Reports & Delivery Packages</h1>
          <p class="page-subtitle">Generate tamper-evident compliance audit packages with SHA-256 integrity checksums.</p>
        </div>
        <div>
          <va-button variant="primary" (action)="generateReport()" [loading]="isGenerating">
            📑 Generate New Audit Package
          </va-button>
        </div>
      </div>

      <div class="va-card">
        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Package Name</th>
                <th>Version</th>
                <th>Artifact Checksum (SHA-256)</th>
                <th>Size</th>
                <th>Validation Status</th>
                <th>Limitations</th>
                <th>Download</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of reports">
                <td>
                  <strong>{{ r.reportName }}</strong>
                  <div class="text-muted">{{ r.artifactFileName }}</div>
                </td>
                <td><code>{{ r.version }}</code></td>
                <td><code class="checksum-code">{{ r.checksumSha256 }}</code></td>
                <td>{{ (r.fileSizeBytes / 1024) | number:'1.0-1' }} KB</td>
                <td><va-badge [status]="r.status"></va-badge></td>
                <td class="limitations-cell">{{ r.verificationLimitations }}</td>
                <td>
                  <a [href]="getDownloadUrl(r.id)" class="btn btn-secondary btn-sm" download>
                    ⬇️ Download
                  </a>
                </td>
              </tr>
              <tr *ngIf="reports.length === 0">
                <td colspan="7" class="text-center py-4 text-muted">No report packages generated yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .checksum-code { font-size: 11px; color: var(--color-teal-primary); word-break: break-all; }
    .limitations-cell { font-size: 12px; color: var(--color-text-secondary); max-width: 250px; }
  `]
})
export class ReportsComponent implements OnInit {
  reports: ReportArtifact[] = [];
  isGenerating = false;

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadReports(p.id);
    });
  }

  loadReports(projectId: string) {
    this.api.getReports(projectId).subscribe({
      next: (reps) => this.reports = reps
    });
  }

  generateReport() {
    const p = this.projectState.getActiveProject();
    if (!p) return;

    this.isGenerating = true;
    this.api.generateReport(p.id).subscribe({
      next: () => {
        this.isGenerating = false;
        this.loadReports(p.id);
      },
      error: (err) => {
        this.isGenerating = false;
        alert('Report generation failed: ' + (err.error?.message || err.message));
      }
    });
  }

  getDownloadUrl(id: string): string {
    return this.api.downloadReportUrl(id);
  }
}
