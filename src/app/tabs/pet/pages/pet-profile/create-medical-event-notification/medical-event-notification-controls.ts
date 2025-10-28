import { FormControl, Validators } from '@angular/forms';

export interface MedicalEventNotificationControls {
  name: FormControl<string>;
  description: FormControl<string>;
  notificationDate: FormControl<string>;
}

export const MedicalEventNotificationControls = {
  name: [null, [Validators.required, Validators.minLength(2)]],
  description: [null, [Validators.required, Validators.minLength(2)]],
  notificationDate: [null, [Validators.required]],
};
