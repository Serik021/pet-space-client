import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AsyncPipe, DatePipe } from '@angular/common';
import { IonBackButton, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addCircleOutline, calendarClearOutline, chevronBackOutline } from 'ionicons/icons';
import { Observable } from 'rxjs';
import { MedicalEvent } from '@tabs/pet/models/medical-event/medical-event';
import { MedicalEventService } from '@tabs/pet/services/medical-event/medical-event.service';
import { MedicalEventTypeMap } from '@tabs/pet/models/medical-event/medical-event-type';
import { ClinkDateTimeRangeComponent } from '@tabs/pet/pages/pet-profile/components/clink-date-time-range/clink-date-time-range.component';
import { format } from 'date-fns-tz';
import { addDays } from 'date-fns';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-medical-events',
  templateUrl: './medical-events.component.html',
  styleUrls: ['./medical-events.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonBackButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    AsyncPipe,
    DatePipe,
    IonIcon,
    ClinkDateTimeRangeComponent,
    RouterLink,
    TranslatePipe,
    SvgIconComponent,
  ],
})
export class MedicalEventsComponent implements OnInit {
  private activatedRoute = inject(ActivatedRoute);
  private medicalEventService = inject(MedicalEventService);

  public petProfileId!: string;
  public events$!: Observable<MedicalEvent[]>;
  public MedicalEventTypeMap = MedicalEventTypeMap;

  public today = new Date();
  public weekAfter = addDays(this.today, 13);
  public start: string = format(this.today, 'yyyy-MM-dd');
  public end = format(this.weekAfter, 'yyyy-MM-dd');

  constructor() {
    addIcons({ chevronBackOutline, calendarClearOutline, addCircleOutline });
  }

  public ngOnInit(): void {
    this.petProfileId = this.activatedRoute.snapshot.params.id;
    this.events$ = this.medicalEventService.getMedicalEventList(this.petProfileId, this.start, this.end);
  }

  public onStartDateChange(startDate: string): void {
    this.start = startDate;
    this.events$ = this.medicalEventService.getMedicalEventList(this.petProfileId, this.start, this.end);
  }

  public onEndDateChange(endDate: string): void {
    this.end = endDate;
    this.events$ = this.medicalEventService.getMedicalEventList(this.petProfileId, this.start, this.end);
  }
}
