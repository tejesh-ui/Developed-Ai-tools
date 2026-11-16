import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'va-stat-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-title">{{ title }}</span>
        <span class="stat-icon" *ngIf="icon">{{ icon }}</span>
      </div>
      <div class="stat-value-row">
        <span class="stat-value" *ngIf="!loading">{{ formattedValue }}</span>
        <div class="skeleton-val" *ngIf="loading"></div>
        <span class="stat-suffix" *ngIf="suffix && !loading">{{ suffix }}</span>
      </div>
      <div class="stat-footer">
        <span class="stat-sub">{{ subtitle }}</span>
        <a [routerLink]="link" class="stat-link" *ngIf="link">
          View details &rarr;
        </a>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: #FFFFFF;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-card);
      padding: 18px 20px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 0.15s ease-in-out;
    }
    .stat-card:hover {
      border-color: var(--color-border-hover);
    }
    .stat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .stat-title {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-secondary);
    }
    .stat-icon {
      font-size: 16px;
      color: var(--color-teal-primary);
    }
    .stat-value-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }
    .stat-value {
      font-size: 26px;
      font-weight: 700;
      color: var(--color-navy-midnight);
      letter-spacing: -0.02em;
    }
    .stat-suffix {
      font-size: 14px;
      font-weight: 500;
      color: var(--color-text-secondary);
    }
    .skeleton-val {
      width: 80px;
      height: 32px;
      border-radius: 4px;
      background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s infinite;
    }
    .stat-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 4px;
      font-size: 12px;
    }
    .stat-sub {
      color: var(--color-text-muted);
    }
    .stat-link {
      color: var(--color-teal-primary);
      font-weight: 500;
      text-decoration: none;
    }
    .stat-link:hover {
      color: var(--color-teal-hover);
      text-decoration: underline;
    }
  `]
})
export class StatCardComponent {
  @Input() title: string = '';
  @Input() value: number | string = 0;
  @Input() suffix?: string;
  @Input() subtitle: string = '';
  @Input() link?: string;
  @Input() icon?: string;
  @Input() loading: boolean = false;

  get formattedValue(): string {
    if (typeof this.value === 'number') {
      return this.value.toLocaleString();
    }
    return this.value;
  }
}
