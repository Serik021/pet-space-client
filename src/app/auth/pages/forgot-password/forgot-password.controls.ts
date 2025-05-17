import { Validators } from '@angular/forms';
import { emailPattern } from '@shared/helpers/regexp';

export const ForgotPasswordControls = {
  email: [null, [Validators.required, Validators.pattern(emailPattern)]],
};
