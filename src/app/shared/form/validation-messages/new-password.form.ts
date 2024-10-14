import { ValidationErrors } from '@angular/forms';

export const VALIDATION_MESSAGES: ValidationErrors = {
  password: {
    required: 'new_password_form_password_required',
    pattern: 'new_password_form_password_pattern',
  },
  confirmPassword: {
    required: 'new_password_form_confirm_password_required',
    notMatch: 'new_password_form_passwords_do_not_match',
  },
};
