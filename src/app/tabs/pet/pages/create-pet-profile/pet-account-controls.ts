import { FormControl, Validators } from '@angular/forms';
import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';
import { PetGender } from '@tabs/pet/models/pet/pet.model';

export interface PetPhotoNameControls {
  profileImage: FormControl<string | undefined>;
  profileImageFormData: FormControl<FormData | undefined>;
  imageId: FormControl<string | undefined>;
  name: FormControl<string>;
}

export interface PetInformationControls {
  petType: FormControl<PetTypes>;
  breed: FormControl<string>;
  gender: FormControl<PetGender>;
  color: FormControl<string | undefined>;
}

export interface PetDatesControls {
  dateOfBirth: FormControl<string | undefined>;
  dateOfAdoption: FormControl<string | undefined>;
}

export interface PetWeightControls {
  weightInKg: FormControl<number>;
}

export type PetAccountControls = { id: FormControl<string> } & PetPhotoNameControls &
  PetInformationControls &
  PetDatesControls &
  PetWeightControls;

export const PetPhotoNameControls = {
  profileImage: [],
  profileImageFormData: [],
  imageId: [],
  name: [null, Validators.required],
};

export const PetInformationControls = {
  petType: [null, Validators.required],
  breed: [null, Validators.required],
  gender: [null, Validators.required],
  color: [null],
};

export const PetDatesControls = {
  dateOfBirth: [null],
  dateOfAdoption: [null],
};

export const PetWeightControls = {
  weightInKg: [0],
};

export const PetAccountControls = {
  id: [null, Validators.required],
  ...PetPhotoNameControls,
  ...PetInformationControls,
  ...PetDatesControls,
  ...PetWeightControls,
};
