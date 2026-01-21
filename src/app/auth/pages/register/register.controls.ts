import { FormControl, Validators } from '@angular/forms';
import { emailPattern, passwordPattern } from '@shared/helpers/regexp';

export interface RegisterControlsFirstStep {
  email: FormControl<string>;
}

export interface RegisterControlsSecondStep {
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
}

export interface RegisterControlsThirdStep {
  validationCode: FormControl<string>;
}

export const RegisterControlsFirstStep = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
};

export const RegisterControlsSecondStep = {
  password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
  confirmPassword: [null, [Validators.required]],
};

export const RegisterControlsThirdStep = {
  validationCode: [null, [Validators.required, Validators.pattern(/^\d{6}$/)]],
};
