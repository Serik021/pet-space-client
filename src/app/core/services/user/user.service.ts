import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, tap } from 'rxjs/operators';
import { environment } from '@environment';
import { User } from '@tabs/account/models/user';
import { AuthService } from '@core/services/auth/auth.service';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { UserApiService } from '@core/services/user/user-api.service';

@Injectable()
export class UserService {
  private user = new BehaviorSubject<User | null>(null);
  public user$ = this.user.asObservable();
  private static readonly USER_CACHE = 'user';

  constructor(
    private userApiService: UserApiService,
    private authService: AuthService
  ) {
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
        HttpCache.setCache(UserService.USER_CACHE, environment.userProfile.userProfile, user);
        this.user.next(user);
      })
    );
  }

  public getProfileImage(): Observable<string> {
    return this.userApiService.getProfileImage();
  }

  public uploadProfileImage(formData: FormData): Observable<void> {
    return this.userApiService.uploadProfileImage(formData);
  }
}
