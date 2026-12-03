import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'Developer' | 'Reviewer' | 'Admin' | 'Owner';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<AuthUser>({
    id: 'usr-dev-1',
    username: 'alex.chen',
    email: 'alex.chen@verifyai.internal',
    role: 'Developer'
  });

  currentUser$ = this.currentUserSubject.asObservable();

  getCurrentUser(): AuthUser {
    return this.currentUserSubject.value;
  }

  isOwner(): boolean {
    return this.currentUserSubject.value.role === 'Owner';
  }

  isAdminOrOwner(): boolean {
    const role = this.currentUserSubject.value.role;
    return role === 'Admin' || role === 'Owner';
  }

  switchRole(role: 'Developer' | 'Reviewer' | 'Admin' | 'Owner') {
    const current = this.currentUserSubject.value;
    this.currentUserSubject.next({
      ...current,
      role
    });
  }
}
