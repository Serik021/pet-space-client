import { environment } from '@environment';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { Pet } from '@tabs/pet/models/pet/pet';
import { updateInstanceById } from '@shared/helpers/update-instance-by-id';
import { ImageService } from '@core/services/images/image.service';
import { PetService } from '@tabs/pet/services/pet/pet.service';

export class PetCacheHandler {
  /**
   * Clears a specific pet profile from the single profile cache, and it's image
   * @param petProfileId - The ID of the pet profile to clear from cache
   */
  public static clearPetProfileCache(petProfileId: string): void {
    const profileCache = HttpCache.getCache<Pet>(
      PetService.PROFILE_CACHE,
      `${environment.pet.petProfile}:${petProfileId}`
    );

    if (profileCache) {
      HttpCache.clear(PetService.PROFILE_CACHE, `${environment.pet.petProfile}:${petProfileId}`);

      if (profileCache.value?.imageId) {
        HttpCache.clear(ImageService.IMAGES_CACHE, profileCache.value.imageId);
      }
    }
  }

  /**
   * Removes a specific pet profile from the profile list cache, and it's image
   * @param petProfileId - The ID of the pet profile to remove from the list
   */
  public static clearPetProfileCacheInList(petProfileId: string): void {
    const profilesCache = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    if (profilesCache) {
      const petProfiles = profilesCache.value.filter(pet => pet.id !== petProfileId);
      const petProfile = profilesCache.value.find(pet => pet.id === petProfileId);

      if (petProfile?.imageId) {
        HttpCache.clear(ImageService.IMAGES_CACHE, petProfile.imageId);
      }

      HttpCache.setCache(PetService.PROFILES_CACHE, environment.pet.myPets, petProfiles);
    }
  }

  /**
   * Clears all pet profiles from the cache and their associated images
   * First removes all cached images for the profiles, then clears the profile list cache
   */
  public static clearPetProfileListCacheWithImages(): void {
    const profileList = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    profileList?.value
      .map(profile => profile.imageId)
      .filter((imageId): imageId is string => imageId !== null && imageId !== undefined)
      .forEach(imageId => PetCacheHandler.clearImageFromCache(imageId));

    HttpCache.clear(PetService.PROFILES_CACHE);
  }

  /**
   * Removes a specific image from the images cache
   * @param imageId - The ID of the image to clear from cache
   */
  private static clearImageFromCache(imageId: string): void {
    const imageUrl = environment.images.imageById(imageId);
    const imagesCache = HttpCache.getNamespaceCache(ImageService.IMAGES_CACHE);

    if (imagesCache) {
      HttpCache.clear(ImageService.IMAGES_CACHE, imageUrl);
    }
  }

  /**
   * Updates the pet profile in both single profile and profiles list cache
   * @param pet - The pet profile to update in cache
   */
  public static updatePetProfileCache(pet: Pet): void {
    HttpCache.setCache(PetService.PROFILE_CACHE, `${environment.pet.petProfile}:${pet.id}`, pet);

    const profilesCache = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    if (profilesCache) {
      const petProfiles = updateInstanceById(profilesCache.value, pet.id, pet);
      HttpCache.setCache(PetService.PROFILES_CACHE, environment.pet.myPets, petProfiles);
    }
  }

  /**
   * Updates both single profile and profiles list caches after an image replacement
   * @param petProfileId - The ID of the pet profile whose image was replaced
   * @param newImageId - The ID of the new image
   */
  public static updateCacheAfterImageReplace(petProfileId: string, newImageId: string): void {
    this.updateProfileImageCache(petProfileId, newImageId);
    this.updateProfilesListImageCache(petProfileId, newImageId);
  }

  /**
   * Updates the image ID in the single profile cache
   * Clears the old image from cache if it exists
   * @param petProfileId - The ID of the pet profile to update
   * @param newImageId - The ID of the new image
   */
  private static updateProfileImageCache(petProfileId: string, newImageId: string): void {
    const profileCacheKey = `${environment.pet.petProfile}:${petProfileId}`;
    const profileCache = HttpCache.getCache<Pet>(PetService.PROFILE_CACHE, profileCacheKey);

    if (!profileCache) {
      return;
    }

    if (profileCache.value.imageId) {
      this.clearImageFromCache(profileCache.value.imageId);
    }

    const updatedProfile = { ...profileCache.value, imageId: newImageId };
    HttpCache.setCache(PetService.PROFILE_CACHE, profileCacheKey, updatedProfile);
  }

  /**
   * Updates the image ID for a specific pet in the profiles list cache
   * @param petProfileId - The ID of the pet profile to update
   * @param newImageId - The ID of the new image
   */
  private static updateProfilesListImageCache(petProfileId: string, newImageId: string): void {
    const profilesCache = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    if (!profilesCache) {
      return;
    }

    const updatedProfiles = updateInstanceById(profilesCache.value, petProfileId, { imageId: newImageId });
    HttpCache.setCache(PetService.PROFILES_CACHE, environment.pet.myPets, updatedProfiles);
  }
}
