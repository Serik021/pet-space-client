import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { KeyValuePipe } from '@angular/common';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendarClearOutline, chevronBackOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { InputComponent } from '@shared/components/input/input.component';
import { CalendarComponent } from '@shared/components/calendar/calendar.component';
import { TranslatePipe } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { CreateMedicalEventControls } from '@tabs/pet/pages/pet-profile/create-medical-event/create-medical-event-controls';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/pet-profile/create-medical-event/create-medical-event-validation-messages';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { TextareaComponent } from '@shared/components/textarea/textarea.component';
import { Utils } from '@shared/helpers/utils';
import { MedicalEventService } from '@tabs/pet/services/medical-event/medical-event.service';
import { IonSelectValidationDirective } from '@shared/directives/select-validation.diretive';
import { MedicalEventTypeMap } from '@tabs/pet/models/medical-event/medical-event-type';
import { MedicalEventPayload } from '@tabs/pet/models/medical-event/medical-event.model';

@Component({
  selector: 'app-create-medical-event',
  templateUrl: './create-medical-event.component.html',
  styleUrls: ['./create-medical-event.component.scss'],
  imports: [
    CalendarComponent,
    FormsModule,
    InputComponent,
    IonBackButton,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    TranslatePipe,
    ReactiveFormsModule,
    ValidationErrorDirective,
    TextareaComponent,
    IonSelect,
    IonSelectOption,
    IonSelectValidationDirective,
    KeyValuePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateMedicalEventComponent implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly loadingController = inject(LoadingController);
  private readonly medicalEventService = inject(MedicalEventService);
  private readonly navController = inject(NavController);

  public createMedicalEventForm!: FormGroup<CreateMedicalEventControls>;
  public petProfileId!: string;
  public minDate = Utils.convertToZonedTime(new Date().toISOString());
  public readonly validationMessages = VALIDATION_MESSAGES;
  public readonly medicalEventTypes = MedicalEventTypeMap;

  constructor() {
    addIcons({ chevronBackOutline, calendarClearOutline });
  }

  public ngOnInit(): void {
    this.petProfileId = this.activatedRoute.snapshot.params.id;
    this.buildForm();
  }

  private buildForm(): void {
    this.createMedicalEventForm = FormUtils.buildForm(CreateMedicalEventControls);
  }

  public async createMedicalEvent(): Promise<void> {
    FormUtils.validateForm(this.createMedicalEventForm);

    if (!this.createMedicalEventForm.valid) {
      return;
    }

    const payload: MedicalEventPayload = {
      petId: this.petProfileId,
      ...this.createMedicalEventForm.getRawValue(),
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.medicalEventService
      .createMedicalEvent(payload, new FormData())
      .pipe(finalize(() => loading.dismiss()))
      .subscribe({
        next: () => {
          this.navController.navigateBack(['..'], { relativeTo: this.activatedRoute });
        },
      });
  }
}
