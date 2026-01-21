import { inject, Injectable } from '@angular/core';
import { MedicalEventDTO } from '@tabs/pet/models/medical-event/medical-event.model';
import { MedicalEvent } from '@tabs/pet/models/medical-event/medical-event';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';
import { LoggerService } from '@core/logger/logger.service';
import { MedicalEventNotificationDTO } from '@tabs/pet/models/medical-event/medical-event-notification.model';
import { MedicalEventNotification } from '@tabs/pet/models/medical-event/medical-event-notification';

@Injectable({ providedIn: 'root' })
export class MedicalEventMapper {
  private logger = inject(LoggerService);

  public static readonly NAMESPACE = '[MEDICAL EVENT MAPPER]';

  public mapResponse(medicalEventDTO: MedicalEventDTO): MedicalEvent {
    if (!medicalEventDTO) {
      throw new TypeError('Not valid medical event response type');
    }

    const medicalEvent = new MedicalEvent(medicalEventDTO);
    const errors = validateSync(medicalEvent);

    if (errors.length) {
      throw new TypeError(mapErrorListToString(errors));
    }

    return medicalEvent;
  }

  public mapResponseList(medicalEventDTOs: MedicalEventDTO[]): MedicalEvent[] {
    if (!medicalEventDTOs || !Array.isArray(medicalEventDTOs)) {
      new TypeError('Not valid medical event list response type');
    }

    const validMedicalEvents: MedicalEvent[] = [];

    medicalEventDTOs.forEach((medicalEventDTO: MedicalEventDTO) => {
      try {
        const medicalEvent = new MedicalEvent(medicalEventDTO);
        const errors = validateSync(medicalEvent);

        if (errors.length) {
          throw new TypeError('Medical Event Validation Error: ' + mapErrorListToString(errors));
        }

        validMedicalEvents.push(medicalEvent);
      } catch (error) {
        this.logger.error(`${MedicalEventMapper.NAMESPACE}: ${error}`);
      }
    });

    return validMedicalEvents;
  }

  public mapNotificationResponse(medicalEventNotificationDTO: MedicalEventNotificationDTO): MedicalEventNotification {
    if (!medicalEventNotificationDTO) {
      throw new TypeError('Not valid medical notification event response type');
    }

    const medicalEventNotification = new MedicalEventNotification(medicalEventNotificationDTO);
    const errors = validateSync(medicalEventNotification);

    if (errors.length) {
      throw new TypeError(mapErrorListToString(errors));
    }

    return medicalEventNotification;
  }
}
