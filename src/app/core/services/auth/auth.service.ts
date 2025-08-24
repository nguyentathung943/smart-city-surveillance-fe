import { inject, Injectable } from '@angular/core';
import CSCBaseService from '../base/base.service';
import { firstValueFrom } from 'rxjs';
import { AuthRequest, AuthResponse } from './auth.types';
import { AuthStateService } from './auth-state.service';

@Injectable({ providedIn: 'root' })
export class AuthService extends CSCBaseService {
  private authStateService = inject(AuthStateService)

  constructor() {
    super('api/auth');
  }

  async login(staffNumber: string): Promise<void> {
    try {
      const payload: AuthRequest = { staffNumber };
      const res = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.baseUrl}/Login`, payload)
      );

      if (res?.accessToken) {
        this.authStateService.setToken(res.accessToken)
      } else {
        throw new Error('Invalid credentials or response.');
      }
    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }
}
