import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { AuthService } from '@core/services/auth/auth.service';

export const AuthGuard: CanActivateFn = (
  _: ActivatedRouteSnapshot,
  __: RouterStateSnapshot
): Observable<UrlTree | boolean> => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return authService.isLoggedIn$.pipe(map(isLoggedIn => isLoggedIn || router.parseUrl('/auth/login')));
};
