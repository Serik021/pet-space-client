import { FormControl, Validators } from '@angular/forms';
import { emailPattern, passwordPattern } from '@shared/helpers/regexp';

export interface ForgotPasswordControlsFirstStep {
  email: FormControl<string>;
}

export interface ForgotPasswordControlsSecondStep {
  validationCode: FormControl<string>;
}

export interface ForgotPasswordControlsThirdStep {
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
}

export const ForgotPasswordControlsFirstStep = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
};

export const ForgotPasswordControlsSecondStep = {
  validationCode: [null, [Validators.required, Validators.pattern(/^\d{6}$/)]],
};

export const ForgotPasswordControlsThirdStep = {
  password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
  confirmPassword: [null, [Validators.required]],
};
