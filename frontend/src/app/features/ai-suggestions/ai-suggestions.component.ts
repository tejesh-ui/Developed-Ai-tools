import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { AiSuggestion } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-ai-suggestions',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="sug-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">AI Suggestions & Architectural Advisory</h1>
          <p class="page-subtitle">Inspect automated suggestions with quantified risk/effort scores. AI suggestions are never silently applied.</p>
        </div>
      </div>

      <div class="suggestions-list">
        <div class="va-card sug-card" *ngFor="let s of suggestions">
          <div class="va-card-header">
            <div>
              <span class="sug-code">{{ s.code }}</span>
              <h3 class="sug-title">{{ s.title }}</h3>
            </div>
            <va-badge [status]="s.lifecycleStatus"></va-badge>
          </div>

          <p class="sug-desc">{{ s.description }}</p>

          <div class="sug-metrics">
            <div class="m-box">
              <span class="m-lbl">Quantified Benefit</span>
              <span class="m-val">{{ s.benefit }}</span>
            </div>
            <div class="m-box">
              <span class="m-lbl">Risk Score (1-5)</span>
              <span class="m-val text-warning">{{ s.riskScore }}/5</span>
            </div>
            <div class="m-box">
              <span class="m-lbl">Implementation Effort</span>
              <span class="m-val">{{ s.effortScore }}</span>
            </div>
          </div>

          <div class="criteria-box">
            <span class="m-lbl">Suggested Acceptance Criteria</span>
            <p class="crit-text">{{ s.suggestedAcceptanceCriteria }}</p>
          </div>

          <div class="sug-footer">
            <span class="text-muted">Target Specs: {{ s.affectedRequirementsJson }}</span>
            <div class="btn-group">
              <button *ngIf="s.lifecycleStatus === 'Proposed'" class="btn btn-success btn-sm" (click)="decide(s.id, 'accept')">
                Accept Suggestion
              </button>
              <button *ngIf="s.lifecycleStatus === 'Proposed'" class="btn btn-secondary btn-sm" (click)="decide(s.id, 'discard')">
                Discard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sug-page { display: flex; flex-direction: column; gap: var(--space-4); max-width: 1400px; margin: 0 auto; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }
    .suggestions-list { display: flex; flex-direction: column; gap: var(--space-4); }
    .sug-card { display: flex; flex-direction: column; gap: 12px; }
    .sug-code { font-family: var(--font-family-mono); font-size: 12px; color: var(--color-teal-primary); font-weight: 600; }
    .sug-title { font-size: 16px; font-weight: 600; color: var(--color-navy-midnight); margin-top: 2px; }
    .sug-desc { font-size: 13.5px; color: var(--color-text-secondary); line-height: 1.5; }

    .sug-metrics { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: var(--space-3); }
    .m-box { background: #F8FAFC; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 10px 12px; }
    .m-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--color-text-secondary); display: block; margin-bottom: 2px; }
    .m-val { font-size: 13px; font-weight: 600; color: var(--color-navy-midnight); }
    .text-warning { color: var(--color-warning) !important; }

    .criteria-box { background: var(--color-teal-surface); padding: 12px; border-radius: var(--radius-sm); border: 1px solid rgba(15, 118, 110, 0.2); }
    .crit-text { font-size: 13px; color: var(--color-teal-hover); margin-top: 4px; }

    .sug-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid var(--color-divider); }
    .text-muted { font-size: 12px; color: var(--color-text-muted); font-family: var(--font-family-mono); }
    .btn-group { display: flex; gap: 8px; }
  `]
})
export class AiSuggestionsComponent implements OnInit {
  suggestions: AiSuggestion[] = [];

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadSuggestions(p.id);
    });
  }

  loadSuggestions(projectId: string) {
    this.api.getAiSuggestions(projectId).subscribe({
      next: (sugs) => this.suggestions = sugs
    });
  }

  decide(id: string, decision: 'accept' | 'discard') {
    this.api.reviewAiSuggestion(id, decision).subscribe({
      next: () => {
        const p = this.projectState.getActiveProject();
        if (p) this.loadSuggestions(p.id);
      }
    });
  }
}
