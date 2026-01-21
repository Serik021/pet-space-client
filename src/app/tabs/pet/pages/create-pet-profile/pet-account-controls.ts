import { FormControl, Validators } from '@angular/forms';
import { PetTypes } from '@tabs/pet/models/pet/pet-types';
import { PetGender } from '@tabs/pet/models/pet/pet.model';

export interface PetInformationControls {
  profileImage: FormControl<string | undefined>;
  profileImageFormData: FormControl<FormData | undefined>;
  imageId: FormControl<string | undefined>;
  name: FormControl<string>;
  petType: FormControl<PetTypes>;
  breed: FormControl<string>;
  gender: FormControl<PetGender>;
  dateOfBirth: FormControl<string | undefined>;
  weightInKg: FormControl<number>;
}

export type PetAccountControls = { id: FormControl<string> } & PetInformationControls;

export const PetInformationControls = {
  profileImage: [],
  profileImageFormData: [],
  imageId: [],
  name: [null, Validators.required],
  petType: [null, Validators.required],
  breed: [null, Validators.required],
  gender: [null, Validators.required],
  dateOfBirth: [null],
  weightInKg: [null],
};
