import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';
import { map, Observable } from 'rxjs';
import { UserService } from '@tabs/account/services/user/user.service';

export const CreateProfileGuard: CanActivateFn = (
  _: ActivatedRouteSnapshot,
  __: RouterStateSnapshot
): Observable<UrlTree | boolean> => {
  const userService = inject(UserService);
  const navController = inject(NavController);

  return userService.user$.pipe(
    map(user => {
      if (!user?.firstName) {
        return true;
      }

      void navController.navigateRoot('/tabs/account');
      return true;
    })
  );
};
