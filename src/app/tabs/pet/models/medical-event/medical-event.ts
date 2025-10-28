import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { MedicalEventType } from '@tabs/pet/models/medical-event/medical-event-type';
import { MedicalEventDTO } from '@tabs/pet/models/medical-event/medical-event.model';

export class MedicalEvent {
  @IsString()
  public id: string;

  @IsString()
  public petId: string;

  @IsString()
  public name: string;

  @IsDateString()
  public eventDate: string;

  @IsEnum(MedicalEventType)
  public medicalEventType: MedicalEventType;

  @IsString()
  @IsOptional()
  public description?: string;

  constructor(medicalEventDTO: MedicalEventDTO) {
    this.id = medicalEventDTO.id;
    this.petId = medicalEventDTO.petId;
    this.name = medicalEventDTO.name;
    this.eventDate = medicalEventDTO.eventDate;
    this.medicalEventType = medicalEventDTO.medicalEventType;
    this.description = medicalEventDTO.description;
  }
}
