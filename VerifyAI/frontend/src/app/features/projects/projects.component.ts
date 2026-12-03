import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { Project } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'va-projects',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, BadgeComponent, ButtonComponent],
  template: `
    <div class="projects-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Project Management</h1>
          <p class="page-subtitle">Inspect codebases, import ZIP archives, and configure verification targets.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="showUploadModal = true">📦 Upload ZIP Archive</button>
          <button class="btn btn-primary" (click)="showCreateModal = true">+ New Project</button>
        </div>
      </div>

      <!-- Projects Grid -->
      <div class="projects-grid" *ngIf="projects.length > 0; else emptyTpl">
        <div class="va-card project-card" *ngFor="let p of projects" [class.active-card]="p.id === activeProject?.id">
          <div class="va-card-header">
            <div>
              <h3 class="project-card-title">{{ p.name }}</h3>
              <span class="project-card-ver">{{ p.currentVersion }} &bull; {{ p.techStack }}</span>
            </div>
            <va-badge [status]="p.status"></va-badge>
          </div>

          <p class="project-desc">{{ p.description || 'No description provided.' }}</p>

          <div class="project-footer">
            <span class="updated-time">Updated: {{ p.updatedAt | date:'mediumDate' }}</span>
            <div class="card-btn-group">
              <button class="btn btn-secondary btn-sm" (click)="selectProject(p)">
                {{ p.id === activeProject?.id ? 'Selected' : 'Select Project' }}
              </button>
              <a routerLink="/project-files" class="btn btn-primary btn-sm">Explore Files &rarr;</a>
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyTpl>
        <div class="empty-state va-card">
          <p>No projects registered yet.</p>
        </div>
      </ng-template>

      <!-- Create Project Modal -->
      <div class="modal-backdrop" *ngIf="showCreateModal">
        <div class="modal-card">
          <div class="modal-header">
            <h3>Create New Project</h3>
            <button class="close-btn" (click)="showCreateModal = false">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Project Name *</label>
              <input type="text" [(ngModel)]="newProjectName" class="form-control" placeholder="e.g. Settlement Core Service">
            </div>
            <div class="form-group">
              <label class="form-label">Tech Stack</label>
              <input type="text" [(ngModel)]="newProjectTech" class="form-control" placeholder="e.g. C# .NET 10 / ASP.NET">
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea [(ngModel)]="newProjectDesc" class="form-control" rows="3" placeholder="Brief system scope..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCreateModal = false">Cancel</button>
            <va-button variant="primary" (action)="createProject()" [loading]="isSubmitting">Create Project</va-button>
          </div>
        </div>
      </div>

      <!-- Upload ZIP Modal -->
      <div class="modal-backdrop" *ngIf="showUploadModal">
        <div class="modal-card">
          <div class="modal-header">
            <h3>Upload Project ZIP Archive</h3>
            <button class="close-btn" (click)="showUploadModal = false">&times;</button>
          </div>
          <div class="modal-body">
            <p class="modal-info">
              VerifyAI extracts archives safely with Zip-Slip path-traversal validation and indexes source files locally.
            </p>
            <div class="form-group">
              <label class="form-label">Select .zip Archive *</label>
              <input type="file" (change)="onFileSelected($event)" accept=".zip" class="form-control">
            </div>
            <div class="form-group">
              <label class="form-label">Project Name (Optional)</label>
              <input type="text" [(ngModel)]="zipProjectName" class="form-control" placeholder="Defaults to file name">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showUploadModal = false">Cancel</button>
            <va-button variant="primary" (action)="uploadZip()" [loading]="isSubmitting">Extract & Index</va-button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .projects-page { display: flex; flex-direction: column; gap: var(--space-5); max-width: 1400px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4); flex-wrap: wrap; }
    .page-title { font-size: 26px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 14px; color: var(--color-text-secondary); margin-top: 4px; }
    .header-actions { display: flex; gap: var(--space-3); }
    .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: var(--space-4); }
    .project-card { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
    .active-card { border-color: var(--color-teal-primary); box-shadow: 0 0 0 1px var(--color-teal-primary); }
    .project-card-title { font-size: 16px; font-weight: 600; color: var(--color-navy-midnight); }
    .project-card-ver { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; display: block; }
    .project-desc { font-size: 13px; color: var(--color-text-secondary); line-height: 1.5; flex: 1; }
    .project-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid var(--color-divider); }
    .updated-time { font-size: 12px; color: var(--color-text-muted); }
    .card-btn-group { display: flex; gap: 8px; }

    /* Modal */
    .modal-backdrop { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(11, 31, 54, 0.6); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal-card { background: #FFFFFF; border-radius: var(--radius-dialog); width: 100%; max-width: 500px; box-shadow: var(--shadow-dialog); overflow: hidden; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--color-border); }
    .modal-header h3 { font-size: 16px; font-weight: 600; color: var(--color-navy-midnight); }
    .close-btn { background: none; border: none; font-size: 22px; cursor: pointer; color: var(--color-text-secondary); }
    .modal-body { padding: 20px; }
    .modal-info { font-size: 13px; color: var(--color-text-secondary); margin-bottom: 16px; line-height: 1.5; background: var(--color-teal-surface); padding: 10px; border-radius: var(--radius-sm); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; background: #F8FAFC; border-top: 1px solid var(--color-border); }
  `]
})
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  activeProject: Project | null = null;
  showCreateModal = false;
  showUploadModal = false;
  isSubmitting = false;

  newProjectName = '';
  newProjectTech = '';
  newProjectDesc = '';

  selectedFile: File | null = null;
  zipProjectName = '';

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => this.activeProject = p);
    this.loadProjects();
  }

  loadProjects() {
    this.api.getProjects().subscribe({
      next: (projs) => {
        this.projects = projs;
        if (!this.activeProject && projs.length > 0) {
          this.selectProject(projs[0]);
        }
      }
    });
  }

  selectProject(p: Project) {
    this.activeProject = p;
    this.projectState.setActiveProject(p);
  }

  createProject() {
    if (!this.newProjectName.trim()) {
      alert('Project name is required.');
      return;
    }

    this.isSubmitting = true;
    this.api.createProject(this.newProjectName, this.newProjectDesc, this.newProjectTech).subscribe({
      next: (created) => {
        this.isSubmitting = false;
        this.showCreateModal = false;
        this.newProjectName = '';
        this.newProjectDesc = '';
        this.newProjectTech = '';
        this.loadProjects();
        this.selectProject(created);
      },
      error: (err) => {
        this.isSubmitting = false;
        alert('Failed: ' + (err.error?.message || err.message));
      }
    });
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  uploadZip() {
    if (!this.selectedFile) {
      alert('Please select a .zip file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile, this.selectedFile.name);
    if (this.zipProjectName.trim()) {
      formData.append('projectName', this.zipProjectName.trim());
    }

    this.isSubmitting = true;
    this.api.uploadZip(formData).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.showUploadModal = false;
        this.selectedFile = null;
        this.zipProjectName = '';
        this.loadProjects();
        alert(res.message || 'ZIP archive extracted and indexed successfully.');
      },
      error: (err) => {
        this.isSubmitting = false;
        let errorMsg = err.error?.message;
        if (!errorMsg && err.error?.errors) {
          errorMsg = Object.values(err.error.errors).flat().join(', ');
        }
        if (!errorMsg) {
          errorMsg = err.message || 'Unknown error occurred';
        }
        alert('Extraction failed: ' + errorMsg);
      }
    });
  }
}
