import { Validators } from '@angular/forms';

export const PetPhotoNameControls = {
  profileImage: [],
  profileImageFormData: [],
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
  adoptionDay: [null],
};

export const PetWeightControls = {
  weightInKg: [0],
};
