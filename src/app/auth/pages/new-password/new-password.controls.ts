import { FormControl, Validators } from '@angular/forms';
import { passwordPattern } from '@shared/helpers/regexp';

export interface NewPasswordControls {
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
}

export const NewPasswordControls = {
  password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
  confirmPassword: [null, [Validators.required]],
};
