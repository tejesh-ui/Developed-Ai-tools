import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Project } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ProjectStateService {
  private activeProjectSubject = new BehaviorSubject<Project | null>(null);
  activeProject$ = this.activeProjectSubject.asObservable();

  setActiveProject(project: Project | null) {
    this.activeProjectSubject.next(project);
    if (project) {
      localStorage.setItem('verifyai_active_project_id', project.id);
    } else {
      localStorage.removeItem('verifyai_active_project_id');
    }
  }

  getActiveProject(): Project | null {
    return this.activeProjectSubject.value;
  }
}
