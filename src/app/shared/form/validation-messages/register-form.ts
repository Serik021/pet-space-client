import { ValidationErrors } from '@angular/forms';

export const VALIDATION_MESSAGES: ValidationErrors = {
  email: {
    required: 'register_form_email_required',
    pattern: 'register_form_email_invalid',
  },
  password: { required: 'register_form_password_required', pattern: 'register_form_password_pattern' },
  confirmPassword: {
    required: 'register_form_confirm_password_required',
    notMatch: 'register_form_passwords_do_not_match',
  },
  termsAndConditions: { required: 'register_form_terms_and_conditions_required' },
};
