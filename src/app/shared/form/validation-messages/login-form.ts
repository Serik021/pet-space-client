import { ValidationErrors } from '@angular/forms';

export const VALIDATION_MESSAGES: ValidationErrors = {
  email: {
    required: 'login_form_email_required',
    pattern: 'login_form_email_invalid',
  },
  password: { required: 'login_form_password_required', authError: 'login_form_email_or_password_incorrect' },
};
