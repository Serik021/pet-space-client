import { Validators } from '@angular/forms';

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
