import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import {AuthStateService} from '../core/services/auth/auth-state.service';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStateService);
  const token = auth.getToken() || localStorage.getItem('access_token');
  if (!token) return next(req);

  const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authReq);
};
