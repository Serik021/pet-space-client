import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function passwordMatchValidator(): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const passwordControl = formGroup.get('password');
    const confirmPasswordControl = formGroup.get('confirmPassword');

    if (confirmPasswordControl?.errors && !confirmPasswordControl?.errors?.['notMatch']) {
      return null;
    }

    if (passwordControl?.value !== confirmPasswordControl?.value) {
      confirmPasswordControl?.setErrors({ notMatch: true }, { emitEvent: true });
    } else {
      confirmPasswordControl?.setErrors(null);
    }

    return null;
  };
}
