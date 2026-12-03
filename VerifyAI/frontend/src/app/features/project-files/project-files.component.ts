import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { Project, ProjectFile } from '../../core/models/models';
import { BadgeComponent } from '../../shared/components/badge/badge.component';

@Component({
  selector: 'va-project-files',
  standalone: true,
  imports: [CommonModule, FormsModule, BadgeComponent],
  template: `
    <div class="files-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Project Files & Code Inspection</h1>
          <p class="page-subtitle">Inspect source tree, safe syntax previews, and trace requirement linkages.</p>
        </div>
      </div>

      <!-- Three-Part Layout -->
      <div class="three-part-layout">
        <!-- 1. Left: Folder tree & search -->
        <aside class="panel-tree va-card">
          <div class="panel-header">
            <span class="panel-title">Explorer</span>
            <span class="badge badge-neutral">{{ filteredFiles.length }} files</span>
          </div>

          <div class="search-box">
            <input type="text" [(ngModel)]="searchTerm" placeholder="Search file paths..." class="form-control form-control-sm">
          </div>

          <div class="file-list">
            <div
              *ngFor="let file of filteredFiles"
              class="file-item"
              [class.selected]="file.id === selectedFile?.id"
              (click)="selectFile(file)">
              <span class="file-icon">{{ getFileIcon(file.extension) }}</span>
              <span class="file-path">{{ file.relativePath }}</span>
            </div>
            <div *ngIf="filteredFiles.length === 0" class="empty-hint">
              No matching files found in active project.
            </div>
          </div>
        </aside>

        <!-- 2. Center: Safe File Preview / Source Code -->
        <main class="panel-code va-card">
          <div class="panel-header code-header" *ngIf="selectedFile">
            <div class="file-title-group">
              <span class="file-name">{{ selectedFile.fileName }}</span>
              <span class="file-lang-pill">{{ selectedFile.language }}</span>
            </div>
            <span class="file-size">{{ (selectedFile.sizeBytes / 1024) | number:'1.0-1' }} KB</span>
          </div>

          <div class="code-viewport" *ngIf="selectedFile; else noFileSelectedTpl">
            <pre class="code-content"><code>{{ selectedFile.content || '/* Binary or empty file content */' }}</code></pre>
          </div>

          <ng-template #noFileSelectedTpl>
            <div class="empty-preview">
              <span class="preview-icon">📄</span>
              <p>Select a file from the explorer tree to preview source code safely.</p>
            </div>
          </ng-template>
        </main>

        <!-- 3. Right: Metadata, Requirement & Test references -->
        <aside class="panel-meta va-card" *ngIf="selectedFile">
          <div class="panel-header">
            <span class="panel-title">Traceability & Metadata</span>
          </div>

          <div class="meta-section">
            <label class="meta-lbl">Path</label>
            <span class="meta-val code-path">{{ selectedFile.relativePath }}</span>
          </div>

          <div class="meta-section">
            <label class="meta-lbl">Verification Status</label>
            <div><va-badge status="Confirmed" label="Indexed"></va-badge></div>
          </div>

          <div class="meta-section">
            <label class="meta-lbl">Linked Requirements</label>
            <div class="ref-box" *ngIf="selectedFile.relativePath.includes('SettlementEngine'); else noLinkedReqTpl">
              <span class="ref-code">REQ-001</span>
              <span class="ref-desc">Strict Transaction Amount Validation</span>
            </div>
            <ng-template #noLinkedReqTpl>
              <span class="empty-hint">No direct requirements mapped.</span>
            </ng-template>
          </div>

          <div class="meta-section">
            <label class="meta-lbl">Associated Test Coverage</label>
            <div class="ref-box" *ngIf="selectedFile.relativePath.includes('SettlementEngine'); else noTestsTpl">
              <span class="ref-code">TC-001, TC-002, TC-003</span>
              <span class="ref-desc">3 unit/integration assertions linked</span>
            </div>
            <ng-template #noTestsTpl>
              <span class="empty-hint">No automated test cases bound.</span>
            </ng-template>
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .files-page { display: flex; flex-direction: column; gap: var(--space-4); height: calc(100vh - var(--topbar-height) - 48px); }
    .page-title { font-size: 24px; font-weight: 700; color: var(--color-navy-midnight); }
    .page-subtitle { font-size: 13.5px; color: var(--color-text-secondary); margin-top: 2px; }

    .three-part-layout {
      display: grid;
      grid-template-columns: 280px 1fr 280px;
      gap: var(--space-4);
      flex: 1;
      min-height: 0;
    }

    .panel-tree, .panel-code, .panel-meta {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding: 0;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid var(--color-border);
      background: #F8FAFC;
    }
    .panel-title { font-size: 13.5px; font-weight: 600; color: var(--color-navy-midnight); }

    .search-box { padding: 10px 12px; border-bottom: 1px solid var(--color-divider); }
    .form-control-sm { padding: 6px 10px; font-size: 12.5px; }

    .file-list { flex: 1; overflow-y: auto; padding: 6px 0; }
    .file-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      cursor: pointer;
      font-size: 13px;
      color: var(--color-navy-midnight);
      border-left: 3px solid transparent;
      transition: background 0.1s;
    }
    .file-item:hover { background-color: #F1F5F9; }
    .file-item.selected {
      background-color: var(--color-teal-surface);
      color: var(--color-teal-primary);
      border-left-color: var(--color-teal-primary);
      font-weight: 600;
    }
    .file-icon { font-size: 14px; }
    .file-path { text-overflow: ellipsis; overflow: hidden; white-space: nowrap; font-family: var(--font-family-mono); font-size: 12px; }

    .code-header { background: #FFFFFF; }
    .file-title-group { display: flex; align-items: center; gap: 8px; }
    .file-name { font-weight: 600; font-size: 14px; color: var(--color-navy-midnight); }
    .file-lang-pill { font-size: 11px; text-transform: uppercase; background: #F1F5F9; padding: 2px 6px; border-radius: 4px; font-weight: 600; color: var(--color-text-secondary); }
    .file-size { font-size: 12px; color: var(--color-text-muted); font-family: var(--font-family-mono); }

    .code-viewport { flex: 1; overflow: auto; background: #0F172A; padding: 16px; }
    .code-content { color: #E2E8F0; font-family: var(--font-family-mono); font-size: 12.5px; line-height: 1.6; margin: 0; }

    .empty-preview { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--color-text-muted); gap: 10px; font-size: 13px; }
    .preview-icon { font-size: 36px; }

    .panel-meta { padding: 16px; gap: 16px; overflow-y: auto; }
    .meta-section { display: flex; flex-direction: column; gap: 4px; }
    .meta-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-text-secondary); }
    .meta-val { font-size: 13px; color: var(--color-navy-midnight); }
    .code-path { font-family: var(--font-family-mono); font-size: 11.5px; word-break: break-all; }
    .ref-box { background: var(--color-bg-main); border: 1px solid var(--color-border); padding: 8px 10px; border-radius: var(--radius-sm); }
    .ref-code { font-weight: 700; color: var(--color-teal-primary); font-size: 12px; display: block; }
    .ref-desc { font-size: 12px; color: var(--color-text-secondary); }
    .empty-hint { font-size: 12px; color: var(--color-text-muted); }

    @media (max-width: 1100px) {
      .three-part-layout { grid-template-columns: 240px 1fr; }
      .panel-meta { display: none; }
    }
    @media (max-width: 768px) {
      .three-part-layout { grid-template-columns: 1fr; }
      .panel-tree { max-height: 200px; }
    }
  `]
})
export class ProjectFilesComponent implements OnInit {
  files: ProjectFile[] = [];
  selectedFile: ProjectFile | null = null;
  searchTerm = '';

  constructor(private api: ApiService, private projectState: ProjectStateService) {}

  ngOnInit() {
    this.projectState.activeProject$.subscribe(p => {
      if (p) this.loadFiles(p.id);
    });
  }

  loadFiles(projectId: string) {
    this.api.getProjectFiles(projectId).subscribe({
      next: (files) => {
        this.files = files;
        if (files.length > 0) {
          this.selectedFile = files[0];
        }
      }
    });
  }

  get filteredFiles(): ProjectFile[] {
    if (!this.searchTerm.trim()) return this.files;
    return this.files.filter(f => f.relativePath.toLowerCase().includes(this.searchTerm.toLowerCase()));
  }

  selectFile(file: ProjectFile) {
    this.selectedFile = file;
  }

  getFileIcon(ext: string): string {
    switch (ext) {
      case '.cs': return '🔷';
      case '.ts': case '.js': return '📜';
      case '.json': return '⚙️';
      case '.html': return '🌐';
      case '.css': case '.scss': return '🎨';
      case '.md': return '📝';
      default: return '📄';
    }
  }
}
