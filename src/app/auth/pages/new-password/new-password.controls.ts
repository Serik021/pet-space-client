import { Validators } from '@angular/forms';
import { passwordPattern } from '@shared/helpers/regexp';

export const NewPasswordControls = {
  password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
  confirmPassword: [null, [Validators.required]],
};
