import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendarClearOutline, chevronBackOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/pet-profile/create-medical-event-notification/medical-event-notification-validation-messages';
import { FormUtils } from '@shared/form/form-utils';
import { MedicalEventNotificationControls } from '@tabs/pet/pages/pet-profile/create-medical-event-notification/medical-event-notification-controls';
import { MedicalEventService } from '@tabs/pet/services/medical-event/medical-event.service';
import { TextareaComponent } from '@shared/components/textarea/textarea.component';
import { CalendarComponent } from '@shared/components/calendar/calendar.component';
import { TranslatePipe } from '@ngx-translate/core';
import { Utils } from '@shared/helpers/utils';

@Component({
  selector: 'app-create-medical-event-notification',
  templateUrl: './create-medical-event-notification.component.html',
  styleUrls: ['./create-medical-event-notification.component.scss'],
  imports: [
    IonBackButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    FormsModule,
    InputComponent,
    ReactiveFormsModule,
    ValidationErrorDirective,
    TextareaComponent,
    IonButton,
    CalendarComponent,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateMedicalEventNotificationComponent implements OnInit {
  private activatedRoute = inject(ActivatedRoute);
  private medicalEventService = inject(MedicalEventService);
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);

  public petProfileId!: string;
  public eventId!: string;
  public medicalEventNotificationForm!: FormGroup<MedicalEventNotificationControls>;
  public minDate = Utils.convertToZonedTime(new Date().toISOString());
  public readonly validationMessages = VALIDATION_MESSAGES;

  constructor() {
    addIcons({ chevronBackOutline, calendarClearOutline });
  }

  public ngOnInit(): void {
    this.petProfileId = this.activatedRoute.snapshot.params.id;
    this.eventId = this.activatedRoute.snapshot.params.eventId;
    this.buildForm();
  }

  private buildForm(): void {
    this.medicalEventNotificationForm = FormUtils.buildForm(MedicalEventNotificationControls);
  }

  public async createNotificationEvent(): Promise<void> {
    FormUtils.validateForm(this.medicalEventNotificationForm);

    if (!this.medicalEventNotificationForm.valid) {
      return;
    }

    const payload = this.medicalEventNotificationForm.getRawValue();
    const loading = await this.loadingController.create();

    await loading.present();

    this.medicalEventService
      .createMedicalEventNotification(this.eventId, payload)
      .pipe(finalize(() => loading.dismiss()))
      .subscribe({
        next: () => {
          this.navController.navigateBack(['../..'], { relativeTo: this.activatedRoute });
        },
      });
  }
}
