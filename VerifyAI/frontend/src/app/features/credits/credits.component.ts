import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { CreditLedger } from '../../core/models/models';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-credits',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonComponent],
  template: `
    <div class="credits-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">AI Credits & Consumption Ledger</h1>
          <p class="page-subtitle">Track every credit deduction, test run cost, and top-up transaction.</p>
        </div>
        <div>
          <button class="btn btn-primary" (click)="showTopUpModal = true">⚡ Top-Up Credits (INR ₹)</button>
        </div>
      </div>

      <!-- Balance Card -->
      <div class="va-card balance-card">
        <div>
          <span class="bal-lbl">Current Available Balance</span>
          <div class="bal-number">{{ currentBalance | number }} <span class="bal-unit">Credits</span></div>
        </div>
        <div class="bal-info">
          <p>Deductions occur strictly upon test execution and automated AST verification. Local static runs consume 0 external tokens.</p>
        </div>
      </div>

      <!-- Ledger Table -->
      <div class="va-card">
        <div class="va-card-header">
          <h2 class="va-card-title">Transaction Ledger History</h2>
        </div>

        <div class="data-table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Type</th>
                <th>Description</th>
                <th>Reference ID</th>
                <th>Change</th>
                <th>Balance After</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of ledger">
                <td>{{ item.createdAt | date:'medium' }}</td>
                <td><span class="type-pill">{{ item.transactionType }}</span></td>
                <td>{{ item.description }}</td>
                <td><code>{{ item.referenceId }}</code></td>
                <td>
                  <strong [class.text-success]="item.changeAmount > 0" [class.text-error]="item.changeAmount < 0">
                    {{ item.changeAmount > 0 ? '+' : '' }}{{ item.changeAmount }}
                  </strong>
                </td>
                <td><strong>{{ item.balanceAfter | number }}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Top Up Modal -->
      <div class="modal-backdrop" *ngIf="showTopUpModal">
        <div class="modal-card">
          <div class="modal-header">
            <h3>Top-Up AI Credits</h3>
            <button class="close-btn" (click)="showTopUpModal = false">&times;</button>
          </div>
          <div class="modal-body">
            <p class="modal-info">Indian Rupee (INR ₹) recharge via UPI or Net Banking with instant credit crediting.</p>
            <div class="form-group">
              <label class="form-label">Select Recharge Amount (INR ₹)</label>
              <select [(ngModel)]="topUpAmount" class="form-control">
                <option [value]="1000">₹1,000 (+750 Credits)</option>
                <option [value]="2500">₹2,500 (+1,875 Credits)</option>
                <option [value]="5000">₹5,000 (+3,750 Credits)</option>
                <option [value]="10000">₹10,000 (+7,500 Credits)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Payment Method</label>
              <select [(ngModel)]="paymentMethod" class="form-control">
                <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                <option value="NetBanking">Net Banking (HDFC / ICICI / SBI)</option>
                <option value="Card">Corporate Credit Card</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showTopUpModal = false">Cancel</button>
            <va-button variant="primary" (action)="recharge()" [loading]="isRecharging">
              Pay ₹{{ topUpAmount | number }} & Recharge
            </va-button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .credits-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .balance-card { display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #14243A, #0B1F36); color: #FFFFFF; }
    .bal-lbl { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #94A3B8; }
    .bal-number { font-size: 38px; font-weight: 800; color: #2DD4BF; margin-top: 4px; }
    .bal-unit { font-size: 18px; font-weight: 500; color: #FFFFFF; }
    .bal-info { max-width: 400px; font-size: 13px; color: #CBD5E1; line-height: 1.5; }

    .type-pill { background: #F1F5F9; padding: 2px 8px; border-radius: var(--radius-sm); font-size: 11.5px; font-weight: 600; color: var(--color-navy-midnight); }
    .text-success { color: var(--color-success); }
    .text-error { color: var(--color-error); }

    .modal-backdrop { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(11, 31, 54, 0.6); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal-card { background: #FFFFFF; border-radius: var(--radius-dialog); width: 100%; max-width: 480px; box-shadow: var(--shadow-dialog); overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--color-border); }
    .modal-header h3 { font-size: 16px; font-weight: 600; color: var(--color-navy-midnight); }
    .close-btn { background: none; border: none; font-size: 22px; cursor: pointer; color: var(--color-text-secondary); }
    .modal-body { padding: 20px; }
    .modal-info { font-size: 13px; color: var(--color-text-secondary); margin-bottom: 16px; line-height: 1.5; background: var(--color-teal-surface); padding: 10px; border-radius: var(--radius-sm); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; background: #F8FAFC; border-top: 1px solid var(--color-border); }
  `]
})
export class CreditsComponent implements OnInit {
  ledger: CreditLedger[] = [];
  currentBalance = 0;
  showTopUpModal = false;
  topUpAmount = 2500;
  paymentMethod = 'UPI';
  isRecharging = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadLedger();
  }

  loadLedger() {
    this.api.getCreditHistory().subscribe({
      next: (entries) => {
        this.ledger = entries;
        if (entries.length > 0) {
          this.currentBalance = entries[0].balanceAfter;
        }
      }
    });
  }

  recharge() {
    this.isRecharging = true;
    this.api.purchaseCredits(this.topUpAmount, 'Credit Top-Up', this.paymentMethod).subscribe({
      next: (res) => {
        this.isRecharging = false;
        this.showTopUpModal = false;
        alert(res.message);
        this.loadLedger();
      },
      error: (err) => {
        this.isRecharging = false;
        alert('Recharge error: ' + (err.error?.message || err.message));
      }
    });
  }
}
