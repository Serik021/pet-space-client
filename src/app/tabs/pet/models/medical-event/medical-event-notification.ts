import { IsDateString, IsString } from 'class-validator';
import { MedicalEventNotificationDTO } from '@tabs/pet/models/medical-event/medical-event-notification.model';

export class MedicalEventNotification {
  @IsString()
  public name: string;

  @IsString()
  public description: string;

  @IsDateString()
  public notificationDate: string;

  constructor(medicalEventNotificationDTO: MedicalEventNotificationDTO) {
    this.name = medicalEventNotificationDTO.name;
    this.description = medicalEventNotificationDTO.description;
    this.notificationDate = medicalEventNotificationDTO.notificationDate;
  }
}
