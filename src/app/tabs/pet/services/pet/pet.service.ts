import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environment';
import { Pet } from '@tabs/pet/models/pet';
import { PetMapper } from '@tabs/pet/services/pet/pet.mapper';
import { PetDTO, PetPayload, PetTypeDTO } from '@tabs/pet/models/pet.model';
import { PetType } from '@tabs/pet/models/pet-type';
import { PetTypes } from '@tabs/pet/models/pet-types.enum';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { ApiService } from '@core/services/api.service';
import { buildQueryParams } from '@shared/helpers/query-params';

@Injectable()
export class PetService {
  // Cache namespaces
  public static readonly TYPES_CACHE = 'pet-types';
  public static readonly BREEDS_CACHE = 'pet-breeds';
  public static readonly GENDERS_CACHE = 'pet-genders';
  public static readonly COLORS_CACHE = 'pet-colors';
  public static readonly PROFILE_IMAGE = 'pet-profile-image';
  public static readonly PROFILES_CACHE = 'pet-profiles';

  constructor(
    private apiService: ApiService,
    private petMapper: PetMapper
  ) {}

  public getPetProfile(profileId: string): Observable<Pet> {
    return this.apiService
      .get<PetDTO>(environment.pet.petProfile, { params: { id: profileId } })
      .pipe(map(pet => this.petMapper.mapResponse(pet)));
  }

  @HttpCache.cache<Pet[]>(PetService.PROFILES_CACHE, () => environment.pet.myPets)
  public getPetProfiles(): Observable<Pet[]> {
    return this.apiService
      .get<PetDTO[]>(environment.pet.myPets)
      .pipe(map(pets => this.petMapper.mapResponseList(pets)));
  }

  @HttpCache.cache<string>(PetService.PROFILE_IMAGE, (imageId: string) => environment.images.imageById(imageId))
  public getProfileImage(imageId: string): Observable<string> {
    return this.apiService
      .getArrayBuffer(environment.images.imageById(imageId))
      .pipe(map(image => URL.createObjectURL(new Blob([image]))));
  }

  public createPetProfile(petPayload: PetPayload, profileImage?: FormData): Observable<Pet> {
    return this.apiService
      .post<PetDTO>(environment.pet.petProfile, profileImage, { params: buildQueryParams(petPayload) })
      .pipe(map(pet => this.petMapper.mapResponse(pet)));
  }

  @HttpCache.cache<PetType[]>(PetService.TYPES_CACHE, () => environment.pet.petTypes)
  public getPetTypes(): Observable<PetType[]> {
    return this.apiService
      .get<PetTypeDTO[]>(environment.pet.petTypes)
      .pipe(map(petTypes => this.petMapper.mapPetTypesResponse(petTypes)));
  }

  @HttpCache.cache<string[]>(PetService.BREEDS_CACHE, (petType: PetTypes) => environment.pet.petBreeds(petType))
  public getBreeds(petType: PetTypes): Observable<string[]> {
    return this.apiService.get<string[]>(environment.pet.petBreeds(petType));
  }

  @HttpCache.cache<string[]>(PetService.GENDERS_CACHE, (petType: PetTypes) => environment.pet.petGenders(petType))
  public getGenders(petType: PetTypes): Observable<string[]> {
    return this.apiService.get<string[]>(environment.pet.petGenders(petType));
  }

  @HttpCache.cache<string[]>(PetService.COLORS_CACHE, (petType: PetTypes) => environment.pet.petColors(petType))
  public getColors(petType: PetTypes): Observable<string[]> {
    return this.apiService.get<string[]>(environment.pet.petColors(petType));
  }
}
