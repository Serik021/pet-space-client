import { FormControl, Validators } from '@angular/forms';
import { emailPattern } from '@shared/helpers/regexp';

export interface LoginControls {
  email: FormControl<string>;
  password: FormControl<string>;
}

export const LoginControls = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
  password: [null, [Validators.required]],
};
