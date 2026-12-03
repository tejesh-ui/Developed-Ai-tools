import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PaymentInvoice } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-invoices',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="invoices-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Tax Invoices & Receipts (GST)</h1>
          <p class="page-subtitle">Official Indian GST compliance tax invoices with HSN/SAC codes and payment references.</p>
        </div>
      </div>

      <div class="va-card">
        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Plan Tier / Description</th>
                <th>Net Amount (INR)</th>
                <th>GST (18%)</th>
                <th>Total Invoiced</th>
                <th>Payment Method</th>
                <th>Gateway Reference</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inv of invoices">
                <td><code>{{ inv.invoiceNumber }}</code></td>
                <td><strong>{{ inv.planTier }}</strong></td>
                <td>₹{{ inv.amountInr | number:'1.2-2' }}</td>
                <td>₹{{ inv.taxAmountInr | number:'1.2-2' }}</td>
                <td><strong>₹{{ inv.totalAmountInr | number:'1.2-2' }}</strong></td>
                <td>{{ inv.paymentMethod }}</td>
                <td><code>{{ inv.paymentReference }}</code></td>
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
    .invoices-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
  `]
})
export class InvoicesComponent implements OnInit {
  invoices: PaymentInvoice[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getInvoices().subscribe({
      next: (invs) => this.invoices = invs
    });
  }
}
