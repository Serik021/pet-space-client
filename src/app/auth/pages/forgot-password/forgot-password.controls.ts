import { FormControl, Validators } from '@angular/forms';
import { emailPattern } from '@shared/helpers/regexp';

export interface ForgotPasswordControls {
  email: FormControl<string>;
}

export const ForgotPasswordControls = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
};
