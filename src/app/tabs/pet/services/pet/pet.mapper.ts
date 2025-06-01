import { Injectable } from '@angular/core';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';
import { PetDTO, PetTypeDTO } from '@tabs/pet/models/pet.model';
import { Pet } from '@tabs/pet/models/pet';
import { PetType } from '@tabs/pet/models/pet-type';
import { LoggerService } from '@core/logger/logger.service';

@Injectable()
export class PetMapper {
  public static readonly NAMESPACE = '[PET MAPPER]';

  constructor(private logger: LoggerService) {}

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
    try {
      if (!petDTOs || !Array.isArray(petDTOs)) {
        new TypeError('Not valid pet list response type');
      }

      const validPets: Pet[] = [];

      petDTOs.forEach((petDTO: PetDTO) => {
        const pet = new Pet(petDTO);
        const errors = validateSync(pet);

        if (errors.length) {
          throw new TypeError('Pet Validation Error: ' + mapErrorListToString(errors));
        }

        validPets.push(pet);
      });

      return validPets;
    } catch (error) {
      this.logger.error(`${PetMapper.NAMESPACE}: ${error}`);
      return [];
    }
  }

  public mapPetTypesResponse(petTypesDTO: PetTypeDTO[]): PetType[] {
    try {
      if (!petTypesDTO || !Array.isArray(petTypesDTO)) {
        new TypeError('Not valid PetTypes response type');
      }

      const validPetTypes: PetType[] = [];

      petTypesDTO.forEach((petTypeDTO: PetTypeDTO) => {
        const petType = new PetType(petTypeDTO);
        const errors = validateSync(petType);

        if (errors.length) {
          throw new TypeError('PetTypes Validation Error: ' + mapErrorListToString(errors));
        }

        validPetTypes.push(petType);
      });

      return validPetTypes;
    } catch (error) {
      this.logger.error(`${PetMapper.NAMESPACE}: ${error}`);
      return [];
    }
  }
}
