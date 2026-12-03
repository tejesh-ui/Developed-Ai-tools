import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { DashboardOverview } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatCardComponent, BadgeComponent, ButtonComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  data: DashboardOverview | null = null;
  loading: boolean = true;
  error: string | null = null;
  isTriggeringRun: boolean = false;

  constructor(
    private api: ApiService,
    public auth: AuthService,
    public projectState: ProjectStateService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;
    this.error = null;
    const active = this.projectState.getActiveProject();

    this.api.getDashboardOverview(active?.id).subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to retrieve live telemetry and verification metrics from backend API.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  triggerLiveTestRun() {
    const active = this.projectState.getActiveProject();
    if (!active) return;

    this.isTriggeringRun = true;
    this.api.executeTestRun(active.id).subscribe({
      next: () => {
        this.isTriggeringRun = false;
        this.loadDashboardData();
      },
      error: (err) => {
        this.isTriggeringRun = false;
        alert('Test execution failed: ' + (err.error?.message || err.message));
      }
    });
  }

  getDownloadUrl(reportId: string): string {
    return this.api.downloadReportUrl(reportId);
  }
}
