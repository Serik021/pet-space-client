import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MedicalEventApiService } from '@tabs/pet/services/medical-event/medical-event-api.service';
import { MedicalEvent } from '@tabs/pet/models/medical-event/medical-event';
import { MedicalEventDTO, MedicalEventPayload } from '@tabs/pet/models/medical-event/medical-event.model';
import { MedicalEventNotification } from '@tabs/pet/models/medical-event/medical-event-notification';
import { MedicalEventNotificationDTO } from '@tabs/pet/models/medical-event/medical-event-notification.model';

@Injectable({ providedIn: 'root' })
export class MedicalEventService {
  private mediaEventApiService = inject(MedicalEventApiService);

  public getMedicalEventById(eventId: string): Observable<MedicalEvent> {
    return this.mediaEventApiService.getMedicalEventById(eventId);
  }

  public getMedicalEventList(petId: string, fromDate: string, toDate: string): Observable<MedicalEvent[]> {
    return this.mediaEventApiService.getMedicalEventList(petId, fromDate, toDate);
  }

  public createMedicalEvent(
    medicalEventPayload: MedicalEventPayload,
    medicalEventImage: FormData
  ): Observable<MedicalEvent> {
    return this.mediaEventApiService.createMedicalEvent(medicalEventPayload, medicalEventImage);
  }

  public updateMedicalEvent(medicalEventDTO: MedicalEventDTO): Observable<MedicalEvent> {
    return this.mediaEventApiService.updateMedicalEvent(medicalEventDTO);
  }

  public deleteMedicalEvent(eventId: string): Observable<void> {
    return this.mediaEventApiService.deleteMedicalEvent(eventId);
  }

  public createMedicalEventNotification(
    eventId: string,
    medicalEventNotificationDTO: MedicalEventNotificationDTO
  ): Observable<MedicalEventNotification> {
    return this.mediaEventApiService.createNotification(eventId, medicalEventNotificationDTO);
  }

  public deleteMedicalEventNotification(eventId: string, notificationId: string): Observable<void> {
    return this.mediaEventApiService.deleteMedicalEventNotification(eventId, notificationId);
  }
}
