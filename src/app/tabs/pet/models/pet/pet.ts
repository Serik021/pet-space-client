import { IsDateString, IsEnum, IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';
import { PetDTO, PetGender } from '@tabs/pet/models/pet/pet.model';

export class Pet {
  @IsString()
  public id: string;

  @IsString()
  @IsOptional()
  public imageId?: string;

  @IsString()
  public ownerId: string;

  @IsString()
  public name: string;

  @IsDateString()
  @IsOptional()
  public dateOfBirth?: string;

  @IsDateString()
  @IsOptional()
  public dateOfAdoption?: string;

  @IsEnum(PetTypes)
  public petType: PetTypes;

  @IsIn(['Male', 'Female', 'Unknown'])
  public gender: PetGender;

  @IsString()
  public breed: string;

  @IsString()
  @IsOptional()
  public color?: string;

  @IsNumber()
  @IsOptional()
  public weightInKg?: number;

  constructor(petDTO: PetDTO) {
    this.id = petDTO.id;
    this.ownerId = petDTO.ownerId;
    this.imageId = petDTO?.imageId;
    this.name = petDTO.name;
    this.dateOfBirth = petDTO?.dateOfBirth;
    this.dateOfAdoption = petDTO?.dateOfAdoption;
    this.petType = petDTO.petType;
    this.gender = petDTO.gender;
    this.breed = petDTO.breed;
    this.color = petDTO?.color;
    this.weightInKg = petDTO?.weightInKg;
  }
}
