import { FormControl, FormGroup, Validators } from '@angular/forms';
import { emailPattern } from '@shared/helpers/regexp';
import { phoneNumberValidator } from '@shared/form/validators/phone-number';
import { defaultCountry } from '@shared/components/phone-input/country-list';

export interface PhotoControls {
  profileImage: FormControl<string | undefined>;
}

export interface ContactInformationControls {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
  phoneNumber: FormControl<string>;
  countryCode: FormControl<string | undefined>;
  deteOfBirth: FormControl<string>;
}

interface AddressControls {
  country: FormControl<string | undefined>;
  countryId: FormControl<string | undefined>;
  city: FormControl<string | undefined>;
  cityId: FormControl<string | undefined>;
  cityFullName: FormControl<string | undefined>;
}

export interface LocationControls {
  address: FormGroup<AddressControls>;
}

export type AccountControls = PhotoControls & ContactInformationControls & LocationControls;

export const PhotoControls = {
  profileImage: [],
};

export const ContactInformationControls = {
  firstName: [null, [Validators.required, Validators.minLength(2)]],
  lastName: [null, [Validators.required, Validators.minLength(2)]],
  email: [{ value: null, disabled: true }, [Validators.required, Validators.pattern(emailPattern)]],
  phoneNumber: [null, [Validators.required, phoneNumberValidator()]],
  countryCode: [defaultCountry.countryCode],
  dateOfBirth: [null, [Validators.required]],
};

export const LocationControls = {
  address: {
    country: [null, [Validators.required]],
    countryId: [],
    city: [null, [Validators.required]],
    cityId: [],
    cityFullName: [],
  },
};

export const AccountControls = {
  ...PhotoControls,
  ...ContactInformationControls,
  ...LocationControls,
};
