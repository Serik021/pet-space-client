import { FormControl, Validators } from '@angular/forms';
import { MedicalEventType } from '@tabs/pet/models/medical-event/medical-event-type';

export interface CreateMedicalEventControls {
  name: FormControl<string>;
  eventDate: FormControl<string>;
  medicalEventType: FormControl<MedicalEventType>;
  description: FormControl<string>;
}

export const CreateMedicalEventControls = {
  name: [null, [Validators.required, Validators.minLength(2)]],
  eventDate: [null, [Validators.required]],
  medicalEventType: [null, [Validators.required]],
  description: [null, [Validators.minLength(2)]],
};
