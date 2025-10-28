import { MedicalEventType } from '@tabs/pet/models/medical-event/medical-event-type';

export interface MedicalEventPayload {
  petId: string;
  name: string;
  eventDate: string;
  medicalEventType: MedicalEventType;
  description?: string;
}

export interface MedicalEventDTO extends MedicalEventPayload {
  id: string;
}
