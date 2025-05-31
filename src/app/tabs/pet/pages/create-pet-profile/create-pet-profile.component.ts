import { ChangeDetectionStrategy, Component, OnInit, viewChild } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
import { finalize, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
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
import { LoggerService } from '@core/logger/logger.service';
import { Image } from '@shared/directives/upload-image.directive';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/create-pet-profile/pet-create-profile-form';
import { DateCardComponent } from '@tabs/pet/pages/create-pet-profile/components/date-card/date-card.component';
import { RangeComponent } from '@tabs/pet/pages/create-pet-profile/components/range/range.component';
import { MetricConverter } from '@shared/helpers/metric-converter';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetType } from '@tabs/pet/models/pet-type';
import { PetMaxWeightMapper, PetTypeMapper, PetTypes } from '@tabs/pet/models/pet-types.enum';
import { Utils } from '@shared/helpers/utils';
import { PetPayload } from '@tabs/pet/models/pet.model';
import { IonSelectValidationDirective } from '@shared/directives/select-validation.diretive';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';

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
export class CreatePetProfileComponent implements OnInit {
  public stepper = viewChild(StepperComponent);
  public petInformationForm!: FormGroup;
  public petPhotoNameForm!: FormGroup;
  public petDatesForm!: FormGroup;
  public petWeightForm!: FormGroup;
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

  constructor(
    private router: Router,
    private loadingController: LoadingController,
    private navController: NavController,
    private logger: LoggerService,
    private petService: PetService,
    private measurementUnitService: MeasurementUnitService
  ) {}

  public ngOnInit(): void {
    this.buildForm();
    this.petTypes$ = this.getPetTypes();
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
      ...this.petInformationForm.value,
      name: this.petPhotoNameForm.value.name,
      ...this.petDatesForm.value,
      ...this.petWeightForm.value,
    };

    if (this.currentMetricSystem === MeasurementUnit.Lb && petPayload.weightInKg) {
      petPayload.weightInKg = MetricConverter.LbToKg(petPayload.weightInKg);
    }

    const loading = await this.loadingController.create();
    await loading.present();

    this.petService
      .createPetProfile(petPayload, this.petPhotoNameForm.value.profileImageFormData)
      .pipe(finalize(() => loading.dismiss()))
      .subscribe({
        next: () => {
          HttpCache.clear(PetService.PROFILES_CACHE);
          this.navController.navigateRoot('/tabs/pet');
        },
      });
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
    this.breeds$ = this.getBreeds(petType);
    this.genders$ = this.getGenders(petType);
    this.colors$ = this.getColors(petType);
  }

  public getPetTypes(): Observable<PetType[]> {
    return this.petService.getPetTypes().pipe(
      catchError(error => {
        this.logger.error(`Get pet types error: `, error);
        return throwError(() => error);
      })
    );
  }

  public getBreeds(petType: PetTypes): Observable<string[]> {
    return this.petService.getBreeds(petType).pipe(
      catchError(error => {
        this.logger.error(`Get pet breeds error: `, error);
        return throwError(() => error);
      })
    );
  }

  public getGenders(petType: PetTypes): Observable<string[]> {
    return this.petService.getGenders(petType).pipe(
      catchError(error => {
        this.logger.error(`Get pet genders error: `, error);
        return throwError(() => error);
      })
    );
  }

  public getColors(petType: PetTypes): Observable<string[]> {
    return this.petService.getColors(petType).pipe(
      catchError(error => {
        this.logger.error(`Get pet colors error: `, error);
        return throwError(() => error);
      })
    );
  }
}
