import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-pricing',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  template: `
    <div class="pricing-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Pricing & Subscription Plans</h1>
          <p class="page-subtitle">Transparent Indian Rupee (INR ₹) enterprise pricing. All plans include full local-first privacy compliance.</p>
        </div>
      </div>

      <div class="pricing-cards-grid">
        <div class="va-card pricing-card" *ngFor="let plan of plans" [class.popular]="plan.isPopular">
          <div class="badge-pop" *ngIf="plan.isPopular">Most Popular</div>
          <div class="plan-header">
            <h3 class="plan-name">{{ plan.name }}</h3>
            <p class="plan-desc">{{ plan.desc }}</p>
          </div>

          <div class="plan-price">
            <span class="currency">₹</span>
            <span class="amount">{{ plan.priceInr | number }}</span>
            <span class="billing-period">/ year</span>
          </div>

          <div class="plan-credits-box">
            <span class="cred-val">{{ plan.credits | number }}</span> AI Credits included
          </div>

          <ul class="plan-features">
            <li *ngFor="let f of plan.features">✓ {{ f }}</li>
          </ul>

          <div class="plan-action">
            <va-button [variant]="plan.isPopular ? 'primary' : 'secondary'" (action)="selectPlan(plan)">
              {{ plan.current ? 'Current Plan' : 'Upgrade Plan' }}
            </va-button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pricing-page { display: flex; flex-direction: column; gap: var(--space-5); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .pricing-cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: var(--space-5); }
    .pricing-card { display: flex; flex-direction: column; justify-content: space-between; position: relative; padding: 28px 24px; }
    .pricing-card.popular { border: 2px solid var(--color-teal-primary); }
    .badge-pop { position: absolute; top: -12px; right: 24px; background: var(--color-teal-primary); color: #FFFFFF; font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: var(--radius-pill); text-transform: uppercase; }

    .plan-name { font-size: 20px; font-weight: 700; color: var(--color-navy-midnight); }
    .plan-desc { font-size: 13px; color: var(--color-text-secondary); margin-top: 4px; }

    .plan-price { display: flex; align-items: baseline; margin: 18px 0; }
    .currency { font-size: 22px; font-weight: 600; color: var(--color-navy-midnight); }
    .amount { font-size: 38px; font-weight: 800; color: var(--color-navy-midnight); margin-left: 2px; }
    .billing-period { font-size: 13px; color: var(--color-text-muted); margin-left: 6px; }

    .plan-credits-box { background: var(--color-teal-surface); padding: 10px; border-radius: var(--radius-sm); font-size: 13px; color: var(--color-teal-hover); margin-bottom: 20px; }
    .cred-val { font-weight: 700; font-size: 15px; }

    .plan-features { list-style: none; padding: 0; margin: 0 0 24px; display: flex; flex-direction: column; gap: 10px; font-size: 13px; color: var(--color-navy-midnight); }
    .plan-action { margin-top: auto; }
  `]
})
export class PricingComponent implements OnInit {
  plans = [
    {
      name: 'Developer Starter',
      priceInr: 4999,
      credits: 2500,
      desc: 'Ideal for independent engineers and single-service microservices.',
      isPopular: false,
      current: false,
      features: [
        '1 Active Project',
        'Unit & Integration Testing',
        'Strict Local-First Sandbox',
        'Manual Patch Approvals',
        'Community Forum Support'
      ]
    },
    {
      name: 'Developer Pro',
      priceInr: 14999,
      credits: 10000,
      desc: 'For growing development teams demanding continuous automated verification.',
      isPopular: true,
      current: true,
      features: [
        '5 Active Projects',
        'Automated Patch Diff Generation',
        'Traceability Matrix Mapping',
        'Realtime SignalR Execution Logs',
        'Priority Local Sandbox Execution',
        'GST-Compliant Tax Invoices'
      ]
    },
    {
      name: 'Enterprise Organization',
      priceInr: 49999,
      credits: 50000,
      desc: 'Dedicated enterprise infrastructure with high-volume test throughput.',
      isPopular: false,
      current: false,
      features: [
        'Unlimited Registered Projects',
        'Role-Based Owner Governance Console',
        'Zero Data Retention Enterprise SLA',
        'Custom Regulatory Audit Packages',
        'Dedicated Dedicated CI/CD Agents'
      ]
    }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {}

  selectPlan(plan: any) {
    if (plan.current) {
      alert('You are already subscribed to ' + plan.name);
      return;
    }
    this.api.purchaseCredits(plan.priceInr, plan.name).subscribe({
      next: (res) => {
        alert(res.message);
      },
      error: (err) => alert('Payment failed: ' + err.message)
    });
  }
}
