import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@telecom-portal/auth';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const authenticated = await auth.loadUser();

  if (authenticated) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
