import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@telecom-portal/auth';

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const authenticated = await auth.loadUser();

  if (authenticated) {
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
