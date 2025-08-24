import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth/auth-state.service';
import { AppRoles } from '../models/enum';

export const securityStaffGuard: CanActivateFn = () => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (authState.isInRole(AppRoles.SecurityGuard)) {
    return true;
  }

  router.navigate(['/unauthorized']);
  return false;
};
