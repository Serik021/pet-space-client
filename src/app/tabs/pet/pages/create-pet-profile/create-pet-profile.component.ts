import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonRouterLink,
  IonSkeletonText,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { EMPTY, finalize, Observable, Subscription } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { StepperComponent } from '@shared/ui-components/stepper/stepper.component';
import { StepComponent } from '@shared/ui-components/stepper/step/step.component';
import { TranslateModule } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { PetInformationControls } from '@tabs/pet/pages/create-pet-profile/pet-account-controls';
import { Image } from '@shared/directives/upload-image.directive';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/create-pet-profile/pet-create-profile-form';
import { MetricConverter } from '@shared/helpers/metric-converter';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetType } from '@tabs/pet/models/pet/pet-type';
import { PetTypeMapper, PetTypes, PetWeightMapper } from '@tabs/pet/models/pet/pet-types';
import { PetGender, PetPayload } from '@tabs/pet/models/pet/pet.model';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { RequestState } from '@shared/enums/request-state';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { DateOfBirthComponent, parseAsUTC } from '@shared/components/date-of-birth/date-of-birth.component';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';
import { format } from 'date-fns';
import { ModalService } from '@core/services/modal.service';
import { BreedComponent } from '@tabs/pet/pages/create-pet-profile/components/breed/breed.component';
import { GenderComponent } from '@tabs/pet/pages/create-pet-profile/components/gender/gender.component';
import { PhotoComponent } from '@shared/ui-components/photo/photo.component';
import { WeightPickerComponent } from '@tabs/pet/pages/create-pet-profile/components/weight-picker/weight-picker.component';

@Component({
  selector: 'app-create-profile',
  templateUrl: './create-pet-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StepperComponent,
    StepComponent,
    TranslateModule,
    ReactiveFormsModule,
    FormsModule,
    AsyncPipe,
    IonSkeletonText,
    IonContent,
    ButtonComponent,
    HeaderComponent,
    IonRefresher,
    IonRefresherContent,
    IonRouterLink,
    RouterLink,
    SvgIconComponent,
    NgClass,
    InputComponent,
    ValidationErrorDirective,
    PhotoComponent,
  ],
})
export class CreatePetProfileComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private petService = inject(PetService);
  private measurementUnitService = inject(MeasurementUnitService);
  private modalService = inject(ModalService);

  public stepper = viewChild(StepperComponent);
  public petInformationForm!: FormGroup<PetInformationControls>;
  public validationMessages = VALIDATION_MESSAGES;
  public currentMetricSystem = this.measurementUnitService.measurementUnit();
  public petTypes$!: Observable<PetType[]>;
  public breeds$!: Observable<string[]>;
  public genders$!: Observable<string[]>;
  public readonly petTypesMapper = PetTypeMapper;
  public selectedPetType: PetType | undefined = undefined;
  public readonly RequestState = RequestState;
  public requestState = signal(RequestState.Loading);
  private subscription = new Subscription();
  private preventLeave = true;

  public ngOnInit(): void {
    this.buildForm();
    this.getPetTypes();
  }

  private buildForm(): void {
    this.petInformationForm = FormUtils.buildForm(PetInformationControls);
  }

  private getPetTypes(cb?: () => void): void {
    this.requestState.set(RequestState.Loading);
    this.petTypes$ = this.petService.getPetTypes().pipe(
      tap(() => this.requestState.set(RequestState.Success)),
      catchError(() => {
        this.requestState.set(RequestState.Error);
        return EMPTY;
      }),
      finalize(() => cb?.())
    );
  }

  public async createPetProfile(): Promise<void> {
    FormUtils.validateForm(this.petInformationForm);

    if (!this.petInformationForm.valid) {
      return;
    }

    const petPayload: PetPayload = {
      ...this.petInformationForm.getRawValue(),
      dateOfBirth: this.petInformationForm.value.dateOfBirth
        ? parseAsUTC(this.petInformationForm.value.dateOfBirth)
        : undefined,
    };

    if (this.currentMetricSystem === MeasurementUnit.Lb && petPayload.weightInKg) {
      petPayload.weightInKg = MetricConverter.LbToKg(petPayload.weightInKg);
    }

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .createPetProfile(petPayload, this.petInformationForm.value.profileImageFormData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.preventLeave = false;
            PetCacheHandler.clearPetProfileListCacheWithImages();
            this.navController.navigateRoot('/pet/create-profile/success', {
              animated: true,
              animationDirection: 'forward',
            });
          },
        })
    );
  }

  public petImageChange(image: Image): void {
    this.petInformationForm.patchValue({ profileImage: image.sourceUrl, profileImageFormData: image.formData });
  }

  public handlePetTypeChange(): void {
    if (!this.selectedPetType || this.petInformationForm.value.petType === this.selectedPetType.typeEnum) {
      return;
    }

    const petType = this.selectedPetType?.typeEnum;
    this.petInformationForm.patchValue({ petType });
    this.petInformationForm.reset({ petType });
    this.breeds$ = this.petService.getBreeds(petType);
    this.genders$ = this.petService.getGenders(petType);
  }

  public hasUnsavedChanges(): boolean {
    return this.preventLeave ? this.petInformationForm.dirty : this.preventLeave;
  }

  public selectPetType(petType: PetType): void {
    this.selectedPetType = petType;
  }

  public goToProfileCreation(): void {
    this.handlePetTypeChange();
    this.stepper()?.nextStep();
  }

  public handlePetTypesRefresh(event: CustomEvent): void {
    this.selectedPetType = undefined;
    HttpCache.clear(PetService.TYPES_CACHE);
    this.getPetTypes(() => void (event.target as HTMLIonRefresherElement).complete());
  }

  public async openDateOfBirthSelector(): Promise<void> {
    const dateOfBirth = await this.modalService.openAndWait<DateOfBirthComponent, Date>({
      id: 'date-of-birth-modal',
      component: DateOfBirthComponent,
      componentProps: {
        initialDate: this.petInformationForm.value.dateOfBirth,
      },
    });

    if (dateOfBirth instanceof Date) {
      this.petInformationForm.patchValue({
        dateOfBirth: format(dateOfBirth, DATE_INPUT_FORMAT),
      });
    }
  }

  public async openBreedSelector(): Promise<void> {
    const breed = await this.modalService.openAndWait<BreedComponent, string>({
      component: BreedComponent,
      componentProps: {
        initialBreed: this.petInformationForm.value.breed,
        breeds$: this.breeds$,
      },
    });

    if (breed) {
      this.petInformationForm.patchValue({
        breed,
      });
    }
  }

  public async openGenderSelector(): Promise<void> {
    const gender = await this.modalService.openAndWait<GenderComponent, PetGender>({
      id: 'gender-selector-modal',
      component: GenderComponent,
      componentProps: {
        initialGender: this.petInformationForm.value.gender,
        genders$: this.genders$,
      },
    });

    if (gender) {
      this.petInformationForm.patchValue({
        gender,
      });
    }
  }

  public async openWeightPicker(): Promise<void> {
    const petWeightConfig = PetWeightMapper.get(<PetTypes>this.selectedPetType?.typeEnum);

    const weight = await this.modalService.openAndWait<WeightPickerComponent, number>({
      id: 'weight-picker-modal',
      component: WeightPickerComponent,
      componentProps: {
        initialWeight: this.petInformationForm.value.weightInKg ?? 0,
        minWeight: 0,
        maxWeight: petWeightConfig?.maxWeight,
        step: petWeightConfig?.step,
      },
    });

    if (weight || weight === 0) {
      this.petInformationForm.patchValue({
        weightInKg: weight,
      });
    }
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
