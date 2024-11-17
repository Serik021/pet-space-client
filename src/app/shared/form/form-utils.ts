import { AbstractControl, AbstractControlOptions, FormArray, FormControl, FormGroup } from '@angular/forms';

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

  public static buildForm<T>(controls: T, options?: AbstractControlOptions | null): FormGroup {
    const formGroup: { [key: string]: AbstractControl } = {};

    for (const key in controls) {
      if (controls[key] instanceof Array) {
        const [value, validators] = controls[key];

        formGroup[key] = new FormControl(value, validators);
      } else if (controls[key] instanceof Object) {
        formGroup[key] = this.buildForm(controls[key]);
      }
    }

    return new FormGroup(formGroup, options);
  }
}
