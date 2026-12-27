import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AUTHENTICATION } from '@core/services/api/authentication/authentication.interface';
import { map, take } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const authentication = inject(AUTHENTICATION);
  const router = inject(Router);

  return authentication.getCurrentSession().pipe(
    take(1),
    map((hasSession) => hasSession || router.createUrlTree(['/login']))
  );
};
