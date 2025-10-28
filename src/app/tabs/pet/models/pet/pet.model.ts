import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';

export interface PetPayload {
  name: string;
  dateOfBirth?: string;
  dateOfAdoption?: string;
  petType: PetTypes;
  gender: PetGender;
  breed: string;
  color?: string;
  weightInKg?: number;
}

export interface PetDTO extends PetPayload {
  id: string;
  imageId?: string;
  ownerId: string;
}

export interface PetTypeDTO {
  description: string;
  typeEnum: PetTypes;
}

export type PetGender = 'Male' | 'Female' | 'Unknown';
