import { FormControl, Validators } from '@angular/forms';
import { emailPattern, passwordPattern } from '@shared/helpers/regexp';

export interface RegisterControls {
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  termsAndConditions: FormControl<boolean>;
}

export const RegisterControls = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
  password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
  confirmPassword: [null, [Validators.required]],
  termsAndConditions: [false, [Validators.requiredTrue]],
};
