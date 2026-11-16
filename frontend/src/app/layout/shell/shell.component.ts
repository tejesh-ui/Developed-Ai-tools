import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService, AuthUser } from '../../core/services/auth.service';
import { ProjectStateService } from '../../core/services/project-state.service';
import { Project } from '../../core/models/models';

@Component({
  selector: 'va-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss']
})
export class ShellComponent implements OnInit {
  projects: Project[] = [];
  selectedProjectId: string = '';
  activeProject: Project | null = null;
  currentUser: AuthUser;
  mobileMenuOpen = false;
  notificationsCount = 2;

  constructor(
    private api: ApiService,
    public auth: AuthService,
    public projectState: ProjectStateService
  ) {
    this.currentUser = this.auth.getCurrentUser();
  }

  ngOnInit() {
    this.auth.currentUser$.subscribe(u => this.currentUser = u);
    this.loadProjects();
  }

  loadProjects() {
    this.api.getProjects().subscribe({
      next: (projs) => {
        this.projects = projs;
        if (projs.length > 0) {
          const savedId = localStorage.getItem('verifyai_active_project_id');
          const matched = projs.find(p => p.id === savedId) || projs[0];
          this.activeProject = matched;
          this.selectedProjectId = matched.id;
          this.projectState.setActiveProject(matched);
        }
      },
      error: (err) => console.error('Failed to load projects', err)
    });
  }

  onProjectChange(projectId: string) {
    const proj = this.projects.find(p => p.id === projectId) || null;
    this.activeProject = proj;
    this.selectedProjectId = projectId;
    this.projectState.setActiveProject(proj);
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  onRoleChange(role: any) {
    this.auth.switchRole(role);
  }
}
