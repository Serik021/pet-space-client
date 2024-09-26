import { FormGroup } from '@angular/forms';

export class FormUtils {
  public static validateForm(form: FormGroup): void {
    form.markAllAsTouched();
    form.patchValue(form.value);
  }
}
