import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiService } from '@core/services/api.service';
import { environment } from '@environment';
import { MedicalEvent } from '@tabs/pet/models/medical-event/medical-event';
import { MedicalEventDTO, MedicalEventPayload } from '@tabs/pet/models/medical-event/medical-event.model';
import { MedicalEventMapper } from '@tabs/pet/services/medical-event/medical-event.mapper';
import { LoggerService } from '@core/logger/logger.service';
import { MedicalEventNotification } from '@tabs/pet/models/medical-event/medical-event-notification';
import { MedicalEventNotificationDTO } from '@tabs/pet/models/medical-event/medical-event-notification.model';

@Injectable({ providedIn: 'root' })
export class MedicalEventApiService {
  private apiService = inject(ApiService);
  private medicalEventMapper = inject(MedicalEventMapper);
  private logger = inject(LoggerService);

  private static readonly NAMESPACE = '[MEDICAL EVENT API]';

  public getMedicalEventById(eventId: string): Observable<MedicalEvent> {
    return this.apiService.get<MedicalEventDTO>(environment.medicalEvent.eventById, { params: { id: eventId } }).pipe(
      map(medicalEvent => this.medicalEventMapper.mapResponse(medicalEvent)),
      catchError(error => this.handleError('Get medical event by id', error))
    );
  }

  public getMedicalEventList(petId: string, fromDate: string, toDate: string): Observable<MedicalEvent[]> {
    return this.apiService
      .get<MedicalEventDTO[]>(environment.medicalEvent.eventList, { params: { petId, fromDate, toDate } })
      .pipe(
        map(medicalEventList => this.medicalEventMapper.mapResponseList(medicalEventList)),
        catchError(error => this.handleError('Get medical event list', error))
      );
  }

  public createMedicalEvent(
    medicalEventPayload: MedicalEventPayload,
    medicalEventImage: FormData
  ): Observable<MedicalEvent> {
    return this.apiService
      .post<MedicalEventDTO>(environment.medicalEvent.createEvent(medicalEventPayload.petId), medicalEventImage, {
        params: { ...medicalEventPayload },
      })
      .pipe(
        map(medicalEvent => this.medicalEventMapper.mapResponse(medicalEvent)),
        catchError(error => this.handleError('Create medical event', error))
      );
  }

  public updateMedicalEvent(medicalEventDTO: MedicalEventDTO): Observable<MedicalEvent> {
    return this.apiService
      .put<MedicalEventDTO>(environment.medicalEvent.updateEvent(medicalEventDTO.id), medicalEventDTO)
      .pipe(
        map(medicalEvent => this.medicalEventMapper.mapResponse(medicalEvent)),
        catchError(error => this.handleError('Update medical event', error))
      );
  }

  public deleteMedicalEvent(eventId: string): Observable<void> {
    return this.apiService
      .delete<void>(environment.medicalEvent.deleteEvent(eventId))
      .pipe(catchError(error => this.handleError('Delete medical event', error)));
  }

  public createNotification(
    eventId: string,
    medicalEventNotificationDTO: MedicalEventNotificationDTO
  ): Observable<MedicalEventNotification> {
    return this.apiService
      .post<MedicalEventNotificationDTO>(environment.medicalEvent.notification(eventId), medicalEventNotificationDTO)
      .pipe(
        map(medicalEventNotification => this.medicalEventMapper.mapNotificationResponse(medicalEventNotification)),
        catchError(error => this.handleError('Create medical event notification', error))
      );
  }

  public deleteMedicalEventNotification(eventId: string, notificationId: string): Observable<void> {
    return this.apiService
      .delete<void>(environment.medicalEvent.notificationById(eventId, notificationId))
      .pipe(catchError(error => this.handleError('Delete medical event notification', error)));
  }

  private handleError(message: string, error: Error): Observable<never> {
    this.logger.error(`${MedicalEventApiService.NAMESPACE} ${message}: `, error);
    return throwError(() => error);
  }
}
