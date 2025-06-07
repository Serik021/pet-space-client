import { Injectable, inject } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '@environment';
import { Pet } from '@tabs/pet/models/pet';
import { PetDTO, PetPayload } from '@tabs/pet/models/pet.model';
import { PetType } from '@tabs/pet/models/pet-type';
import { PetTypes } from '@tabs/pet/models/pet-types.enum';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';
import { PetApiService } from '@tabs/pet/services/pet/pet-api.service';

@Injectable()
export class PetService {
  private petApiService = inject(PetApiService);

  // Cache namespaces
  public static readonly TYPES_CACHE = 'pet-types';
  public static readonly BREEDS_CACHE = 'pet-breeds';
  public static readonly GENDERS_CACHE = 'pet-genders';
  public static readonly COLORS_CACHE = 'pet-colors';
  public static readonly PROFILE_CACHE = 'pet-profile';
  public static readonly PROFILES_CACHE = 'pet-profiles';

  private imageUpdateSubject = new Subject<void>();
  public imageUpdate$ = this.imageUpdateSubject.asObservable();

  @HttpCache.cache<Pet>(PetService.PROFILE_CACHE, (profileId: string) => `${environment.pet.petProfile}:${profileId}`)
  public getPetProfile(profileId: string): Observable<Pet> {
    return this.petApiService.getPetProfile(profileId);
  }

  @HttpCache.cache<Pet[]>(PetService.PROFILES_CACHE, () => environment.pet.myPets)
  public getPetProfiles(): Observable<Pet[]> {
    return this.petApiService.getPetProfiles();
  }

  public createPetProfile(petPayload: PetPayload, profileImage?: FormData): Observable<Pet> {
    return this.petApiService.createPetProfile(petPayload, profileImage);
  }

  public updatePetProfile(petPayload: PetDTO): Observable<Pet> {
    return this.petApiService.updatePetProfile(petPayload).pipe(tap(pet => PetCacheHandler.updatePetProfileCache(pet)));
  }

  public replaceProfileImage(petProfileId: string, formData: FormData): Observable<string> {
    return this.petApiService.replaceProfileImage(petProfileId, formData).pipe(
      tap((imageId: string) => {
        // TODO: Remove else statement when backend is ready
        if (imageId) {
          PetCacheHandler.updateCacheAfterImageReplace(petProfileId, imageId);
          this.imageUpdateSubject.next();
        } else {
          PetCacheHandler.clearPetProfileListCacheWithImages();
          PetCacheHandler.clearPetProfileCache(petProfileId);
        }
      })
    );
  }

  public deletePetProfile(petProfileId: string): Observable<void> {
    return this.petApiService
      .deletePetProfile(petProfileId)
      .pipe(tap(() => PetCacheHandler.clearPetProfileCacheInList(petProfileId)));
  }

  @HttpCache.cache<PetType[]>(PetService.TYPES_CACHE, () => environment.pet.petTypes)
  public getPetTypes(): Observable<PetType[]> {
    return this.petApiService.getPetTypes();
  }

  @HttpCache.cache<string[]>(PetService.BREEDS_CACHE, (petType: PetTypes) => environment.pet.petBreeds(petType))
  public getBreeds(petType: PetTypes): Observable<string[]> {
    return this.petApiService.getBreeds(petType);
  }

  @HttpCache.cache<string[]>(PetService.GENDERS_CACHE, (petType: PetTypes) => environment.pet.petGenders(petType))
  public getGenders(petType: PetTypes): Observable<string[]> {
    return this.petApiService.getGenders(petType);
  }

  @HttpCache.cache<string[]>(PetService.COLORS_CACHE, (petType: PetTypes) => environment.pet.petColors(petType))
  public getColors(petType: PetTypes): Observable<string[]> {
    return this.petApiService.getColors(petType);
  }
}
