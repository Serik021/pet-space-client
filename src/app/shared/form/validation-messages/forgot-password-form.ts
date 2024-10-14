import { ValidationErrors } from '@angular/forms';

export const VALIDATION_MESSAGES: ValidationErrors = {
  email: {
    required: 'forgot_password_form_email_required',
    pattern: 'forgot_password_form_email_invalid',
    doesNotExist: 'forgot_password_form_email_does_not_exist',
  },
};
