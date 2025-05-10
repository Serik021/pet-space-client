import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@environment';
import { Pet } from '@tabs/pet/models/pet';
import { PetMapper } from '@tabs/pet/services/pet/pet.mapper';
import { PetDTO, PetPayload, PetTypeDTO } from '@tabs/pet/models/pet.model';
import { PetType } from '@tabs/pet/models/pet-type';
import { PetTypes } from '@tabs/pet/models/pet-types.enum';
import { buildQueryParams } from '@shared/helpers/query-params';
import { HttpCache } from '@core/cache/http-cache.decorator';

@Injectable()
export class PetService {
  // Cache namespaces
  private static readonly TYPES_CACHE = 'pet-types';
  private static readonly BREEDS_CACHE = 'pet-breeds';
  private static readonly GENDERS_CACHE = 'pet-genders';
  private static readonly COLORS_CACHE = 'pet-colors';
  private static readonly PROFILES_CACHE = 'pet-profiles';

  constructor(
    private http: HttpClient,
    private petMapper: PetMapper
  ) {}

  @HttpCache.cache<Pet[]>(PetService.PROFILES_CACHE, () => environment.pet.myPets)
  public getPetProfiles(): Observable<Pet[]> {
    return this.http.get<PetDTO[]>(environment.pet.myPets).pipe(map(pets => this.petMapper.mapResponseList(pets)));
  }

  public createPetProfile(petPayload: PetPayload, profileImage?: FormData): Observable<Pet> {
    const params = buildQueryParams(petPayload);

    return this.http
      .post<PetDTO>(environment.pet.petProfile, profileImage, { params })
      .pipe(map(pet => this.petMapper.mapResponse(pet)));
  }

  @HttpCache.cache<PetType[]>(PetService.TYPES_CACHE, () => environment.pet.petTypes)
  public getPetTypes(): Observable<PetType[]> {
    return this.http
      .get<PetTypeDTO[]>(environment.pet.petTypes)
      .pipe(map(petTypes => this.petMapper.mapPetTypesResponse(petTypes)));
  }

  @HttpCache.cache<string[]>(PetService.BREEDS_CACHE, (petType: PetTypes) => environment.pet.petBreeds(petType))
  public getBreeds(petType: PetTypes): Observable<string[]> {
    return this.http.get<string[]>(environment.pet.petBreeds(petType));
  }

  @HttpCache.cache<string[]>(PetService.GENDERS_CACHE, (petType: PetTypes) => environment.pet.petGenders(petType))
  public getGenders(petType: PetTypes): Observable<string[]> {
    return this.http.get<string[]>(environment.pet.petGenders(petType));
  }

  @HttpCache.cache<string[]>(PetService.COLORS_CACHE, (petType: PetTypes) => environment.pet.petColors(petType))
  public getColors(petType: PetTypes): Observable<string[]> {
    return this.http.get<string[]>(environment.pet.petColors(petType));
  }
}
