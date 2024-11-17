import { Validators } from '@angular/forms';
import { emailPattern } from '@shared/helpers/regexp';

export const LoginControls = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
  password: [null, [Validators.required]],
};
