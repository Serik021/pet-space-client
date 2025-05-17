import { Validators } from '@angular/forms';
import { emailPattern, passwordPattern } from '@shared/helpers/regexp';

export const RegisterControls = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
  password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
  confirmPassword: [null, [Validators.required]],
  termsAndConditions: [false, [Validators.requiredTrue]],
};
