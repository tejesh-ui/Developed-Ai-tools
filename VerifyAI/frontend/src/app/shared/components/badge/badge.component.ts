import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'va-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [class]="'badge badge-' + normalizeStatus(status)">
      <span class="dot" [class]="'dot-' + normalizeStatus(status)"></span>
      {{ label || status }}
    </span>
  `,
  styles: [`
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      display: inline-block;
    }
    .dot-passed, .dot-healthy, .dot-success, .dot-approved, .dot-paid { background-color: var(--color-success); }
    .dot-failed, .dot-error, .dot-critical, .dot-rejected { background-color: var(--color-error); }
    .dot-blocked, .dot-warning, .dot-pending, .dot-inreview, .dot-high { background-color: var(--color-warning); }
    .dot-info, .dot-running, .dot-analyzing { background-color: var(--color-info); }
    .dot-neutral, .dot-nottested, .dot-draft, .dot-medium, .dot-low { background-color: var(--color-neutral); }
  `]
})
export class BadgeComponent {
  @Input() status: string = 'neutral';
  @Input() label?: string;

  normalizeStatus(s: string): string {
    if (!s) return 'neutral';
    const lower = s.toLowerCase().replace(/[^a-z]/g, '');
    if (lower.includes('pass') || lower.includes('health') || lower.includes('success') || lower.includes('approve') || lower.includes('paid')) return 'passed';
    if (lower.includes('fail') || lower.includes('error') || lower.includes('critic') || lower.includes('reject')) return 'failed';
    if (lower.includes('block') || lower.includes('warn') || lower.includes('pend') || lower.includes('review') || lower.includes('high')) return 'blocked';
    if (lower.includes('run') || lower.includes('analyz') || lower.includes('info')) return 'info';
    return 'neutral';
  }
}
