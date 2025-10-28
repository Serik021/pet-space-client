export enum MedicalEventType {
  Other,
  VetVisit,
  Vaccination,
  ParasiteTreatment,
  HealthCheck,
}

export const MedicalEventTypeMap = new Map<MedicalEventType, string>([
  [MedicalEventType.Other, 'medical_event_type_other'],
  [MedicalEventType.VetVisit, 'medical_event_type_vet_visit'],
  [MedicalEventType.Vaccination, 'medical_event_type_vaccination'],
  [MedicalEventType.ParasiteTreatment, 'medical_event_type_parasite_treatment'],
  [MedicalEventType.HealthCheck, 'medical_event_type_health_check'],
]);
