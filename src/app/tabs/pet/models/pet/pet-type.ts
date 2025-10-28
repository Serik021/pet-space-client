import { IsEnum, IsString } from 'class-validator';
import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';
import { PetTypeDTO } from '@tabs/pet/models/pet/pet.model';

export class PetType {
  @IsString()
  public description: string;

  @IsEnum(PetTypes)
  public typeEnum: PetTypes;

  constructor(petTypeDTO: PetTypeDTO) {
    this.description = petTypeDTO.description;
    this.typeEnum = petTypeDTO.typeEnum;
  }
}
