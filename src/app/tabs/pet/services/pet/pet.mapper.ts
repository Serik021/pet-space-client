import { Injectable, inject } from '@angular/core';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';
import { PetDTO, PetTypeDTO } from '@tabs/pet/models/pet/pet.model';
import { Pet } from '@tabs/pet/models/pet/pet';
import { PetType } from '@tabs/pet/models/pet/pet-type';
import { LoggerService } from '@core/logger/logger.service';

@Injectable({ providedIn: 'root' })
export class PetMapper {
  private logger = inject(LoggerService);

  public static readonly NAMESPACE = '[PET MAPPER]';

  public mapResponse(petDTO: PetDTO): Pet {
    if (!petDTO) {
      throw new TypeError('Not valid pet response type');
    }

    const pet = new Pet(petDTO);
    const errors = validateSync(pet);

    if (errors.length) {
      throw new TypeError(mapErrorListToString(errors));
    }

    return pet;
  }

  public mapResponseList(petDTOs: PetDTO[]): Pet[] {
    if (!petDTOs || !Array.isArray(petDTOs)) {
      new TypeError('Not valid pet list response type');
    }

    const validPets: Pet[] = [];

    petDTOs.forEach((petDTO: PetDTO) => {
      try {
        const pet = new Pet(petDTO);
        const errors = validateSync(pet);

        if (errors.length) {
          throw new TypeError('Pet Validation Error: ' + mapErrorListToString(errors));
        }

        validPets.push(pet);
      } catch (error) {
        this.logger.error(`${PetMapper.NAMESPACE}: ${error}`);
      }
    });

    return validPets;
  }

  public mapPetTypesResponse(petTypesDTO: PetTypeDTO[]): PetType[] {
    if (!petTypesDTO || !Array.isArray(petTypesDTO)) {
      new TypeError('Not valid PetTypes response type');
    }

    const validPetTypes: PetType[] = [];

    petTypesDTO.forEach((petTypeDTO: PetTypeDTO) => {
      try {
        const petType = new PetType(petTypeDTO);
        const errors = validateSync(petType);

        if (errors.length) {
          throw new TypeError('PetTypes Validation Error: ' + mapErrorListToString(errors));
        }

        validPetTypes.push(petType);
      } catch (error) {
        this.logger.error(`${PetMapper.NAMESPACE}: ${error}`);
      }
    });

    return validPetTypes;
  }
}
