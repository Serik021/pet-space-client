import { inject, InjectionToken } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export interface CustomValidationErrors {
  required: () => string;
  minlength: (args: { requiredLength: number }) => string;
  pattern: () => string;
  authError: () => string;
  notMatch: () => string;
  invalidPhoneNumber: () => string;
  min: (args: { min: number }) => string;
  max: (args: { max: number }) => string;
}

const defaultErrors = (translate: TranslateService): CustomValidationErrors => ({
  required: () => translate.instant('form_field_required'),
  pattern: () => translate.instant('form_field_invalid'),
  minlength: ({ requiredLength }) => translate.instant('form_field_min_length', { requiredLength }),
  authError: () => translate.instant('auth_error'),
  notMatch: () => translate.instant('passwords_not_match'),
  invalidPhoneNumber: () => translate.instant('invalid_phone_number'),
  min: ({ min }) => translate.instant('form_field_min', { min }),
  max: ({ max }) => translate.instant('form_field_max', { max }),
});

export const FORM_ERRORS = new InjectionToken<CustomValidationErrors>('FORM_ERRORS', {
  providedIn: 'root',
  factory: () => defaultErrors(inject(TranslateService)),
});
