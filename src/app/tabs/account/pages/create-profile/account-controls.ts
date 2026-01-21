import { FormControl, FormGroup, Validators } from '@angular/forms';

export interface PhotoControls {
  profileImage: FormControl<string | undefined>;
}

export interface ContactInformationControls {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  dateOfBirth: FormControl<string>;
  address: FormGroup<AddressControls>;
}

interface AddressControls {
  country: FormControl<string | undefined>;
  countryId: FormControl<string | undefined>;
  city: FormControl<string | undefined>;
  cityId: FormControl<string | undefined>;
  cityFullName: FormControl<string | undefined>;
}

export const PhotoControls = {
  profileImage: [],
};

export const ContactInformationControls = {
  firstName: [null, [Validators.required, Validators.minLength(2)]],
  lastName: [null, [Validators.required, Validators.minLength(2)]],
  dateOfBirth: [null, [Validators.required]],
  address: {
    country: [null, [Validators.required]],
    countryId: [],
    city: [null, [Validators.required]],
    cityId: [],
    cityFullName: [],
  },
};
