import { environment } from '@environment';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { Pet } from '@tabs/pet/models/pet';
import { updateInstanceById } from '@shared/helpers/update-instance-by-id';
import { ImageService } from '@core/services/images/image.service';
import { PetService } from '@tabs/pet/services/pet/pet.service';

export class PetCacheHandler {
  public static updatePetProfileCache(pet: Pet): void {
    HttpCache.setCache(PetService.PROFILE_CACHE, `${environment.pet.petProfile}:${pet.id}`, pet);

    const profilesCache = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    if (profilesCache) {
      const petProfiles = updateInstanceById(profilesCache.value, pet.id, pet);
      HttpCache.setCache(PetService.PROFILES_CACHE, environment.pet.myPets, petProfiles);
    }
  }

  public static clearPetProfileCache(petProfileId: string): void {
    const profilesCache = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    if (profilesCache) {
      const petProfiles = profilesCache.value.filter(pet => pet.id !== petProfileId);
      HttpCache.setCache(PetService.PROFILES_CACHE, environment.pet.myPets, petProfiles);
    }
  }

  public static updateCacheAfterImageReplace(petProfileId: string, newImageId: string): void {
    this.updateProfileImageCache(petProfileId, newImageId);
    this.updateProfilesListImageCache(petProfileId, newImageId);
  }

  private static updateProfileImageCache(petProfileId: string, newImageId: string): void {
    const profileCacheKey = `${environment.pet.petProfile}:${petProfileId}`;
    const profileCache = HttpCache.getCache<Pet>(PetService.PROFILE_CACHE, profileCacheKey);

    if (!profileCache) {
      return;
    }

    if (profileCache.value.imageId) {
      this.clearOldImageFromCache(profileCache.value.imageId);
    }

    const updatedProfile = { ...profileCache.value, imageId: newImageId };
    HttpCache.setCache(PetService.PROFILE_CACHE, profileCacheKey, updatedProfile);
  }

  private static updateProfilesListImageCache(petProfileId: string, newImageId: string): void {
    const profilesCache = HttpCache.getCache<Pet[]>(PetService.PROFILES_CACHE, environment.pet.myPets);

    if (!profilesCache) {
      return;
    }

    const updatedProfiles = updateInstanceById(profilesCache.value, petProfileId, { imageId: newImageId });
    HttpCache.setCache(PetService.PROFILES_CACHE, environment.pet.myPets, updatedProfiles);
  }

  private static clearOldImageFromCache(imageId: string): void {
    const imageUrl = environment.images.imageById(imageId);
    const imagesCache = HttpCache.getNamespaceCache(ImageService.IMAGES_CACHE);

    if (imagesCache) {
      HttpCache.clear(ImageService.IMAGES_CACHE, imageUrl);
    }
  }
}
