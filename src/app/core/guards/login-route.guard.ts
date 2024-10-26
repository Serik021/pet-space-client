import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '@auth/services/auth/auth.service';

export const LoginGuard: CanActivateFn = (
  _: ActivatedRouteSnapshot,
  __: RouterStateSnapshot
): Observable<UrlTree | boolean> => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const url = '/tabs/account';

  return authService.isLoggedIn$.pipe(map(isLoggedIn => !isLoggedIn || router.parseUrl(url)));
};
