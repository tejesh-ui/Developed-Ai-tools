import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { Requirement } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-requirements',
  standalone: true,
  imports: [CommonModule, FormsModule, BadgeComponent],
  template: `
    <div class="req-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Requirements & Specifications</h1>
          <p class="page-subtitle">Manage confirmed product requirements, acceptance criteria, and review AI suggestions.</p>
        </div>
      </div>

      <div class="va-card">
        <div class="table-toolbar">
          <input type="text" [(ngModel)]="search" placeholder="Search requirements..." class="form-control filter-input">
          <select [(ngModel)]="statusFilter" class="form-control filter-select">
            <option value="ALL">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="InReview">In Review</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Requirement Title</th>
                <th>Acceptance Criteria</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Source</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of filteredReqs">
                <td><code>{{ r.code }}</code></td>
                <td>
                  <strong>{{ r.title }}</strong>
                  <div class="desc-text">{{ r.description }}</div>
                </td>
                <td class="criteria-cell">{{ r.acceptanceCriteria }}</td>
                <td><va-badge [status]="r.priority"></va-badge></td>
                <td><va-badge [status]="r.status"></va-badge></td>
                <td><span class="source-tag">{{ r.source }}</span></td>
                <td>
                  <button *ngIf="r.status === 'InReview'" class="btn btn-primary btn-sm" (click)="confirm(r.id)">
                    Approve
                  </button>
                  <span *ngIf="r.status === 'Confirmed'" class="verified-icon" title="Confirmed Specification">✓</span>
                </td>
              </tr>
              <tr *ngIf="filteredReqs.length === 0">
                <td colspan="7" class="text-center py-4 text-muted">No requirements matching criteria.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .req-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .table-toolbar { display: flex; gap: var(--space-3); margin-bottom: var(--space-4); }
    .filter-input { max-width: 300px; }
    .filter-select { max-width: 180px; }
    .desc-text { font-size: 12px; color: var(--color-text-secondary); margin-top: 3px; }
    .criteria-cell { font-size: 12.5px; color: var(--color-text-secondary); max-width: 320px; }
    .source-tag { font-size: 11px; background: #F1F5F9; padding: 2px 6px; border-radius: 4px; color: var(--color-text-secondary); font-weight: 500; }
    .verified-icon { color: var(--color-success); font-weight: 700; font-size: 16px; }
  `]
})
export class RequirementsComponent implements OnInit {
  requirements: Requirement[] = [];
  search = '';
  statusFilter = 'ALL';

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadRequirements(p.id);
    });
  }

  loadRequirements(projectId: string) {
    this.api.getRequirements(projectId).subscribe({
      next: (reqs) => this.requirements = reqs
    });
  }

  get filteredReqs(): Requirement[] {
    return this.requirements.filter(r => {
      const matchSearch = !this.search || r.title.toLowerCase().includes(this.search.toLowerCase()) || r.code.toLowerCase().includes(this.search.toLowerCase());
      const matchStatus = this.statusFilter === 'ALL' || r.status === this.statusFilter;
      return matchSearch && matchStatus;
    });
  }

  confirm(id: string) {
    this.api.confirmRequirement(id).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadRequirements(p.id);
      }
    });
  }
}
