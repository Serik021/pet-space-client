export const VALIDATION_MESSAGES = {
  email: {
    required: 'email_required',
    pattern: 'email_pattern',
    doesNotExist: 'email_does_not_exist',
    alreadyExist: 'email_already_exists',
  },
  password: { required: 'password_required', pattern: 'password_pattern', authError: 'auth_error' },
  confirmPassword: {
    required: 'confirm_password_required',
    notMatch: 'passwords_do_not_match',
  },
  validationCode: {
    required: 'validation_code_error_message',
    pattern: 'validation_code_not_valid',
  },
};
