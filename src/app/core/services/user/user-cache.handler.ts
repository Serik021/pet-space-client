import { HttpCache } from '@core/cache/http-cache.decorator';
import { environment } from '@environment';
import { UserService } from '@core/services/user/user.service';
import { User } from '@tabs/account/models/user';

export class UserCacheHandler {
  /**
   * Clears the current user's profile data from cache
   * Used when user data needs to be refreshed or invalidated
   */
  public static clearUserProfileCache(): void {
    HttpCache.clear(UserService.USER_CACHE, environment.userProfile.userProfile);
    UserCacheHandler.clearUserProfileImageCache();
  }

  /**
   * Clears the user's profile image from cache
   * Used when the profile image has been updated or needs to be refreshed
   */
  public static clearUserProfileImageCache(): void {
    HttpCache.clear(UserService.USER_IMAGE_CACHE, environment.images.userProfile);
  }

  /**
   * Updates the cached user profile with new data
   * @param user - The updated user profile data to store in cache
   */
  public static updateUserProfileCache(user: User): void {
    HttpCache.setCache(UserService.USER_CACHE, environment.userProfile.userProfile, user);
  }

  /**
   * Updates the cached user profile with new image
   * @param imageId - The ID of the new image
   */
  public static updateUserProfileImageCache(imageId: string): void {
    const userCache = HttpCache.getCache<User>(UserService.USER_CACHE, environment.userProfile.userProfile);

    if (userCache?.value.imageId) {
      UserCacheHandler.clearUserProfileImageCache();
    }

    if (userCache) {
      const updatedUser = Object.assign(userCache.value, { imageId });
      HttpCache.setCache(UserService.USER_CACHE, environment.userProfile.userProfile, updatedUser);
    }
  }
}
