import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { App } from './app';
import { ButtonComponent } from './shared/components/button/button.component';
import { BadgeComponent } from './shared/components/badge/badge.component';
import { StatCardComponent } from './shared/components/stat-card/stat-card.component';
import { AuthService } from './core/services/auth.service';
import { ApiService } from './core/services/api.service';
import { ShellComponent } from './layout/shell/shell.component';

describe('VerifyAI Design System & Components', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, ButtonComponent, BadgeComponent, StatCardComponent, ShellComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService
      ]
    }).compileComponents();
  });

  it('should create the App root component', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('ButtonComponent', () => {
    it('should emit action on click when not disabled or loading', () => {
      const fixture = TestBed.createComponent(ButtonComponent);
      const comp = fixture.componentInstance;
      comp.variant = 'primary';
      fixture.detectChanges();

      let clicked = false;
      comp.action.subscribe(() => (clicked = true));

      const btn = fixture.nativeElement.querySelector('button');
      btn.click();
      expect(clicked).toBe(true);
    });

    it('should NOT emit action when disabled or loading (prevent duplicate submission)', () => {
      const fixture = TestBed.createComponent(ButtonComponent);
      const comp = fixture.componentInstance;
      comp.loading = true;
      fixture.detectChanges();

      let clicked = false;
      comp.action.subscribe(() => (clicked = true));

      const btn = fixture.nativeElement.querySelector('button');
      btn.click();
      expect(clicked).toBe(false);
      expect(btn.disabled).toBe(true);
    });

    it('should render loading spinner when loading is true', () => {
      const fixture = TestBed.createComponent(ButtonComponent);
      fixture.componentInstance.loading = true;
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('.spinner');
      expect(spinner).toBeTruthy();
    });
  });

  describe('BadgeComponent', () => {
    it('should normalize status passed, healthy, success to passed class', () => {
      const fixture = TestBed.createComponent(BadgeComponent);
      fixture.componentInstance.status = 'Healthy';
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.badge');
      expect(badge.className).toContain('badge-passed');
    });

    it('should normalize status failed, critical to failed class', () => {
      const fixture = TestBed.createComponent(BadgeComponent);
      fixture.componentInstance.status = 'Critical';
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.badge');
      expect(badge.className).toContain('badge-failed');
    });
  });

  describe('StatCardComponent', () => {
    it('should format numbers with commas and display title and link', () => {
      const fixture = TestBed.createComponent(StatCardComponent);
      const comp = fixture.componentInstance;
      comp.title = 'Total Test Cases';
      comp.value = 14250;
      comp.subtitle = 'Planned tests';
      comp.link = '/test-plans';
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.stat-title')?.textContent).toContain('Total Test Cases');
      expect(el.querySelector('.stat-value')?.textContent).toContain('14,250');
      expect(el.querySelector('.stat-link')).toBeTruthy();
    });
  });

  describe('AuthService & Role Visibility', () => {
    it('should enforce role changes and owner privileges', () => {
      const auth = TestBed.inject(AuthService);
      expect(auth.getCurrentUser().role).toBe('Developer');
      expect(auth.isOwner()).toBe(false);

      auth.switchRole('Owner');
      expect(auth.getCurrentUser().role).toBe('Owner');
      expect(auth.isOwner()).toBe(true);
    });
  });

  describe('ShellComponent Navigation', () => {
    it('should create the shell and display logo with VerifyAI brand', () => {
      const fixture = TestBed.createComponent(ShellComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.brand-name')?.textContent).toContain('VerifyAI');
    });
  });
});
