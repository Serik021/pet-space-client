import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { User } from '@tabs/account/models/user';
import { AuthService } from '@core/services/auth/auth.service';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { UserApiService } from '@core/services/user/user-api.service';
import { UserCacheHandler } from '@core/services/user/user-cache.handler';

@Injectable({ providedIn: 'root' })
export class UserService {
  private userApiService = inject(UserApiService);
  private authService = inject(AuthService);

  private user = new BehaviorSubject<User | null>(null);
  public user$ = this.user.asObservable();
  public static readonly USER_CACHE = 'user';
  public static readonly USER_IMAGE_CACHE = 'user-image';

  constructor() {
    this.authService.isLoggedIn$
      .pipe(filter(isLoggedIn => !isLoggedIn))
      .subscribe({ next: () => this.user.next(null) });
  }

  @HttpCache.cache(UserService.USER_CACHE, () => environment.userProfile.userProfile)
  public getUserProfile(): Observable<User> {
    return this.userApiService.getUserProfile().pipe(tap(user => this.user.next(user)));
  }

  public updateUserProfile(payload: Partial<User>): Observable<User> {
    return this.userApiService.updateUserProfile(payload).pipe(
      tap(user => {
        UserCacheHandler.updateUserProfileCache(user);
        this.user.next(user);
      })
    );
  }

  @HttpCache.cache(UserService.USER_IMAGE_CACHE, () => environment.images.userProfile)
  public getProfileImage(): Observable<string> {
    return this.userApiService.getProfileImage();
  }

  public uploadProfileImage(formData: FormData): Observable<string> {
    return this.userApiService
      .uploadProfileImage(formData)
      .pipe(tap(imageId => UserCacheHandler.updateUserProfileImageCache(imageId)));
  }
}
