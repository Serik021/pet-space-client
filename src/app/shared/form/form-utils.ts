import { FormArray, FormGroup } from '@angular/forms';

export class FormUtils {
  public static validateForm(form: FormGroup): void {
    form.markAllAsTouched();
    form.patchValue(form.value);
  }

  public static clearFormErrors(formGroup: FormGroup | FormArray): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control instanceof FormGroup || control instanceof FormArray
        ? FormUtils.clearFormErrors(control)
        : control?.setErrors(null);
    });
  }
}
