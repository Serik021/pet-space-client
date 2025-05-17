export const VALIDATION_MESSAGES = {
  firstName: {
    required: 'account_information_form_first_name_required',
    minlength: 'account_information_form_first_name_min_length',
  },
  lastName: {
    required: 'account_information_form_last_name_required',
    minlength: 'account_information_form_last_name_min_length',
  },
  email: {
    required: 'account_information_form_email_required',
    pattern: 'account_information_form_email_invalid',
  },
  phoneNumber: {
    required: 'account_information_form_phone_number_required',
    invalidPhoneNumber: 'account_information_form_phone_number_invalid',
  },
  dateOfBirth: {
    required: 'account_information_form_date_of_birth_required',
  },
  country: {
    required: 'account_information_form_country_required',
  },
  city: {
    required: 'account_information_form_city_required',
  },
};
