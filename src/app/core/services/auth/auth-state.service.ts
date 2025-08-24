import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthState } from './auth-state.types';
import { LocalStorageParams } from '../../models/enum';
import { AppRoles } from '../../models/enum';
const TOKEN_KEY = LocalStorageParams.AccessTokenLocalStorageName;

@Injectable({ providedIn: 'root' })
export class AuthStateService {

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  readonly user = computed<AuthState | null>(() => {
    const t = this.token();
    if (!t) return null;

    const payload = this.parseJwt(t);
    if (!payload) return null;

    return {
        staffId: payload['StaffId'],
        staffName: payload['StaffName'],
        staffNo: payload['StaffNo'],
        role: payload['role']
    };
  });
  

  isInRole(role: AppRoles) {
    return computed(() => this.user()?.role === role);
  }

  readonly isOperator = this.isInRole(AppRoles.Operator);
  readonly isSecurityGuard = this.isInRole(AppRoles.SecurityGuard);
  readonly isAuthenticated = computed(() => !!this.user());

  constructor(private router: Router) {}

  public setToken(token: string | null) {
    if (token)
        localStorage.setItem(TOKEN_KEY, token);
    else       
        localStorage.removeItem(TOKEN_KEY);
    this.token.set(token);
  }

  public getToken(): string | null {
    return this.token()
  }

  logout() {
    this.setToken(null);
    this.router.navigateByUrl('/login');
  }

 private parseJwt(token: string): any | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(base64));
    } catch {
      return null;
    }
  }
}
