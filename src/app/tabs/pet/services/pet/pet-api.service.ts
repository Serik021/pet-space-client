import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '@environment';
import { Pet } from '@tabs/pet/models/pet/pet';
import { PetMapper } from '@tabs/pet/services/pet/pet.mapper';
import { PetDTO, PetPayload, PetTypeDTO } from '@tabs/pet/models/pet/pet.model';
import { PetType } from '@tabs/pet/models/pet/pet-type';
import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';
import { ApiService } from '@core/services/api.service';
import { buildQueryParams } from '@shared/helpers/query-params';
import { LoggerService } from '@core/logger/logger.service';

@Injectable()
export class PetApiService {
  private apiService = inject(ApiService);
  private petMapper = inject(PetMapper);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[PET API]';

  public getPetProfile(profileId: string): Observable<Pet> {
    return this.apiService.get<PetDTO>(environment.pet.petProfile, { params: { id: profileId } }).pipe(
      map(pet => this.petMapper.mapResponse(pet)),
      catchError(error => this.handleError('Get pet profile', error))
    );
  }

  public getPetProfiles(): Observable<Pet[]> {
    return this.apiService.get<PetDTO[]>(environment.pet.myPets).pipe(
      map(pets => this.petMapper.mapResponseList(pets)),
      catchError(error => this.handleError('Get pet profile list', error))
    );
  }

  public createPetProfile(petPayload: PetPayload, profileImage?: FormData): Observable<Pet> {
    return this.apiService
      .post<PetDTO>(environment.pet.petProfile, profileImage, { params: buildQueryParams(petPayload) })
      .pipe(
        map(pet => this.petMapper.mapResponse(pet)),
        catchError(error => this.handleError('Create pet profile', error))
      );
  }

  public updatePetProfile(petPayload: PetDTO): Observable<Pet> {
    return this.apiService.put<PetDTO>(environment.pet.petProfile, petPayload).pipe(
      map(pet => this.petMapper.mapResponse(pet)),
      catchError(error => this.handleError('Update pet profile', error))
    );
  }

  public replaceProfileImage(petProfileId: string, formData: FormData): Observable<string> {
    return this.apiService
      .put<string>(environment.pet.replaceImage(petProfileId), formData, { responseType: 'text' })
      .pipe(catchError(error => this.handleError('Replace pet profile image', error)));
  }

  public deletePetProfile(petProfileId: string): Observable<void> {
    return this.apiService
      .delete<void>(environment.pet.petProfile, { params: { id: petProfileId } })
      .pipe(catchError(error => this.handleError('Delete pet profile', error)));
  }

  public getPetTypes(): Observable<PetType[]> {
    return this.apiService.get<PetTypeDTO[]>(environment.pet.petTypes).pipe(
      map(petTypes => this.petMapper.mapPetTypesResponse(petTypes)),
      catchError(error => this.handleError('Get pet types', error))
    );
  }

  public getBreeds(petType: PetTypes): Observable<string[]> {
    return this.apiService
      .get<string[]>(environment.pet.petBreeds(petType))
      .pipe(catchError(error => this.handleError('Get pet breeds', error)));
  }

  public getGenders(petType: PetTypes): Observable<string[]> {
    return this.apiService
      .get<string[]>(environment.pet.petGenders(petType))
      .pipe(catchError(error => this.handleError('Get pet genders', error)));
  }

  public getColors(petType: PetTypes): Observable<string[]> {
    return this.apiService
      .get<string[]>(environment.pet.petColors(petType))
      .pipe(catchError(error => this.handleError('Get pet colors', error)));
  }

  private handleError(message: string, error: Error): Observable<never> {
    this.logger.error(`${PetApiService.NAMESPACE} ${message}: `, error);
    return throwError(() => error);
  }
}
