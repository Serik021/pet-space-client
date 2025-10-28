import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, viewChild, inject } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import {
  IonButton,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  LoadingController,
  NavController,
  SegmentCustomEvent,
} from '@ionic/angular/standalone';
import { SelectCustomEvent } from '@ionic/angular';
import { finalize, Observable, Subscription } from 'rxjs';
import { StepperComponent } from '@shared/components/stepper/stepper.component';
import { StepComponent } from '@shared/components/stepper/step/step.component';
import { TranslateModule } from '@ngx-translate/core';
import { PhotoComponent } from '@shared/components/photo/photo.component';
import { FormUtils } from '@shared/form/form-utils';
import {
  PetDatesControls,
  PetInformationControls,
  PetPhotoNameControls,
  PetWeightControls,
} from '@tabs/pet/pages/create-pet-profile/pet-account-controls';
import { Image } from '@shared/directives/upload-image.directive';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/create-pet-profile/pet-create-profile-form';
import { DateCardComponent } from '@tabs/pet/pages/create-pet-profile/components/date-card/date-card.component';
import { RangeComponent } from '@tabs/pet/pages/create-pet-profile/components/range/range.component';
import { MetricConverter } from '@shared/helpers/metric-converter';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetType } from '@tabs/pet/models/pet/pet-type';
import { PetMaxWeightMapper, PetTypeMapper, PetTypes } from '@tabs/pet/models/pet/pet-types.enum';
import { Utils } from '@shared/helpers/utils';
import { PetPayload } from '@tabs/pet/models/pet/pet.model';
import { IonSelectValidationDirective } from '@shared/directives/select-validation.diretive';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';

@Component({
  selector: 'app-create-profile',
  templateUrl: './create-pet-profile.component.html',
  styleUrls: ['./create-pet-profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StepperComponent,
    StepComponent,
    TranslateModule,
    PhotoComponent,
    IonButton,
    ReactiveFormsModule,
    InputComponent,
    ValidationErrorDirective,
    IonSelectValidationDirective,
    DateCardComponent,
    FormsModule,
    RangeComponent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonSelect,
    IonSelectOption,
    AsyncPipe,
    IonSkeletonText,
  ],
})
export class CreatePetProfileComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private petService = inject(PetService);
  private measurementUnitService = inject(MeasurementUnitService);

  public stepper = viewChild(StepperComponent);
  public petInformationForm!: FormGroup<PetInformationControls>;
  public petPhotoNameForm!: FormGroup<PetPhotoNameControls>;
  public petDatesForm!: FormGroup<PetDatesControls>;
  public petWeightForm!: FormGroup<PetWeightControls>;
  public validationMessages = VALIDATION_MESSAGES;
  public MetricSystem = MeasurementUnit;
  public currentMetricSystem = this.measurementUnitService.measurementUnit();
  public Utils = Utils;
  public petTypes$!: Observable<PetType[]>;
  public breeds$!: Observable<string[]>;
  public genders$!: Observable<string[]>;
  public colors$!: Observable<string[]>;
  public readonly petTypesMapper = PetTypeMapper;
  public readonly petMaxWeightMapper = PetMaxWeightMapper;
  private subscription = new Subscription();
  private preventLeave = true;

  public ngOnInit(): void {
    this.buildForm();
    this.petTypes$ = this.petService.getPetTypes();
  }

  private buildForm(): void {
    this.petInformationForm = FormUtils.buildForm(PetInformationControls);
    this.petPhotoNameForm = FormUtils.buildForm(PetPhotoNameControls);
    this.petDatesForm = FormUtils.buildForm(PetDatesControls);
    this.petWeightForm = FormUtils.buildForm(PetWeightControls);
  }

  public nextStep(formGroup: FormGroup): void {
    FormUtils.validateForm(formGroup);

    if (!formGroup.valid) {
      return;
    }

    this.stepper()?.nextStep();
  }

  public async createPetProfile(): Promise<void> {
    const petPayload: PetPayload = {
      ...this.petInformationForm.getRawValue(),
      name: this.petPhotoNameForm.getRawValue().name,
      ...this.petDatesForm.getRawValue(),
      ...this.petWeightForm.getRawValue(),
    };

    if (this.currentMetricSystem === MeasurementUnit.Lb && petPayload.weightInKg) {
      petPayload.weightInKg = MetricConverter.LbToKg(petPayload.weightInKg);
    }

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .createPetProfile(petPayload, this.petPhotoNameForm.value.profileImageFormData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.preventLeave = false;
            PetCacheHandler.clearPetProfileListCacheWithImages();
            this.navController.navigateRoot('/tabs/pet');
          },
        })
    );
  }

  public petImageChange(image: Image): void {
    this.petPhotoNameForm.patchValue({ profileImage: image.sourceUrl, profileImageFormData: image.formData });
  }

  public changeMetricSystem(event: SegmentCustomEvent): void {
    this.currentMetricSystem = event.detail.value as MeasurementUnit;
  }

  public onPetTypeChange(petTypeEvent: SelectCustomEvent<PetTypes>): void {
    const petType = petTypeEvent.detail.value;
    this.petInformationForm.patchValue({ petType });
    this.breeds$ = this.petService.getBreeds(petType);
    this.genders$ = this.petService.getGenders(petType);
    this.colors$ = this.petService.getColors(petType);
  }

  public hasUnsavedChanges(): boolean {
    return this.preventLeave ? this.petInformationForm.dirty : this.preventLeave;
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
