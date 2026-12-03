import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { CreditLedger, PaymentInvoice } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-billing',
  standalone: true,
  imports: [CommonModule, RouterLink, BadgeComponent],
  template: `
    <div class="billing-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Billing & Subscription Management</h1>
          <p class="page-subtitle">Manage Indian Rupee (INR ₹) plans, monitor AI token consumption, and download GST receipts.</p>
        </div>
      </div>

      <!-- Overview Cards -->
      <div class="billing-grid" *ngIf="summary">
        <div class="va-card">
          <div class="card-lbl">Current Plan</div>
          <div class="card-val">{{ summary.currentPlan }}</div>
          <div class="card-sub">Next renewal: {{ summary.nextBillingDate }}</div>
        </div>

        <div class="va-card">
          <div class="card-lbl">Available AI Credits</div>
          <div class="card-val text-teal">{{ summary.creditBalance | number }}</div>
          <div class="card-sub">Monthly allowance: {{ summary.monthlyLimit | number }}</div>
        </div>

        <div class="va-card">
          <div class="card-lbl">Payment Gateway</div>
          <div class="card-val-sm">{{ summary.paymentGateway }}</div>
          <div class="card-sub"><va-badge status="Active" label="Verified"></va-badge></div>
        </div>
      </div>

      <!-- Quick Links -->
      <div class="subnav-row">
        <a routerLink="/pricing" class="btn btn-primary">Compare Pricing & Plans (INR ₹) &rarr;</a>
        <a routerLink="/credits" class="btn btn-secondary">View Credit Ledger & Recharge &rarr;</a>
        <a routerLink="/invoices" class="btn btn-secondary">Tax Invoices (GST) &rarr;</a>
      </div>

      <!-- Recent Invoices Summary -->
      <div class="va-card">
        <div class="va-card-header">
          <h2 class="va-card-title">Recent Tax Invoices</h2>
          <a routerLink="/invoices" class="text-teal text-sm">View All &rarr;</a>
        </div>

        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Plan Tier</th>
                <th>Amount (INR)</th>
                <th>GST (18%)</th>
                <th>Total Paid</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inv of invoices">
                <td><code>{{ inv.invoiceNumber }}</code></td>
                <td>{{ inv.planTier }}</td>
                <td>₹{{ inv.amountInr | number:'1.2-2' }}</td>
                <td>₹{{ inv.taxAmountInr | number:'1.2-2' }}</td>
                <td><strong>₹{{ inv.totalAmountInr | number:'1.2-2' }}</strong></td>
                <td><va-badge [status]="inv.paymentStatus"></va-badge></td>
                <td>{{ inv.createdAt | date:'mediumDate' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .billing-page { display: flex; flex-direction: column; gap: var(--space-5); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .billing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--space-4); }
    .card-lbl { font-size: 12px; font-weight: 600; text-transform: uppercase; color: var(--color-text-secondary); margin-bottom: 6px; }
    .card-val { font-size: 26px; font-weight: 700; color: var(--color-navy-midnight); }
    .card-val-sm { font-size: 15px; font-weight: 600; color: var(--color-navy-midnight); }
    .card-sub { font-size: 12px; color: var(--color-text-muted); margin-top: 4px; }
    .text-teal { color: var(--color-teal-primary); }
    .text-sm { font-size: 13px; text-decoration: none; }
    .subnav-row { display: flex; gap: var(--space-3); flex-wrap: wrap; }
  `]
})
export class BillingComponent implements OnInit {
  summary: any = null;
  invoices: PaymentInvoice[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getBillingSummary().subscribe({
      next: (s) => this.summary = s
    });
    this.api.getInvoices().subscribe({
      next: (invs) => this.invoices = invs
    });
  }
}
