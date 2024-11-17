import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { defaultCountry } from '@shared/components/phone-input/country-list';

export function phoneNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.parent) {
      return null;
    }

    const siblingControl = control.parent.get('countryCode');

    if (!siblingControl || !siblingControl.value) {
      return null;
    }

    const phoneRegex = PhoneNumberRegExp[siblingControl.value] ?? PhoneNumberRegExp[defaultCountry.countryCode];
    const isValid = phoneRegex.test(control.value);

    return isValid ? null : { invalidPhoneNumber: true };
  };
}

const PhoneNumberRegExp: Record<string, RegExp> = {
  ['+1']: /^\+1\s\(\d{3}\)\s\d{3}-\d{4}$/,
  ['+380']: /^\+380\s\(\d{2}\)\s\d{3}-\d{2}-\d{2}$/,
};
