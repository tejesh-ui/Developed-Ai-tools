import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, AuthUser } from '../../core/services/auth.service';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Account & Application Settings</h1>
          <p class="page-subtitle">Configure developer workspace preferences, local test runners, and notification rules.</p>
        </div>
      </div>

      <div class="settings-grid">
        <!-- Profile Card -->
        <div class="va-card">
          <div class="va-card-header">
            <h2 class="va-card-title">User Profile</h2>
          </div>
          <div class="form-group">
            <label class="form-label">Username</label>
            <input type="text" [value]="currentUser.username" disabled class="form-control">
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="text" [value]="currentUser.email" disabled class="form-control">
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Role</label>
            <input type="text" [value]="currentUser.role" disabled class="form-control">
          </div>
        </div>

        <!-- Local Test Environment Preferences -->
        <div class="va-card">
          <div class="va-card-header">
            <h2 class="va-card-title">Test Runner Configuration</h2>
          </div>
          <div class="form-group">
            <label class="form-label">Execution Sandbox Isolation Mode</label>
            <select class="form-control">
              <option>Strict Container Isolation (Recommended)</option>
              <option>Direct Process Runner (Fast)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Default Currency for Billing</label>
            <input type="text" value="Indian Rupee (INR ₹)" disabled class="form-control">
          </div>
          <div class="form-group">
            <label class="form-label">Maximum Test Duration Timeout (Seconds)</label>
            <input type="number" value="120" class="form-control">
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: var(--space-4); }
  `]
})
export class SettingsComponent implements OnInit {
  currentUser: AuthUser;

  constructor(private auth: AuthService) {
    this.currentUser = this.auth.getCurrentUser();
  }

  ngOnInit() {
    this.auth.currentUser$.subscribe(u => this.currentUser = u);
  }
}
