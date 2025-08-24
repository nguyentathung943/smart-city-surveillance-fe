import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth/auth-state.service';
import { AppRoles } from '../models/enum';

export const opsGuard: CanActivateFn = () => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (authState.isInRole(AppRoles.Operator)) {
    return true;
  }

  router.navigate(['/unauthorized']);
  return false;
};
