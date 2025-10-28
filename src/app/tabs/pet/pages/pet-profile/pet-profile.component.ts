import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonRouterLink,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
  SegmentCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';
import { finalize, Observable, Subscription } from 'rxjs';
import { filter, tap } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { PhotoComponent } from '@shared/components/photo/photo.component';
import { FormUtils } from '@shared/form/form-utils';
import { PetAccountControls } from '@tabs/pet/pages/create-pet-profile/pet-account-controls';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { Image } from '@shared/directives/upload-image.directive';
import { PetMaxWeightMapper, PetTypeMapper } from '@tabs/pet/models/pet/pet-types.enum';
import { DateCardComponent } from '@tabs/pet/pages/create-pet-profile/components/date-card/date-card.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { RequestState } from '@shared/enums/request-state';
import { SvgIconComponent } from 'angular-svg-icon';
import { IonSelectValidationDirective } from '@shared/directives/select-validation.diretive';
import { VALIDATION_MESSAGES } from '@tabs/pet/pages/create-pet-profile/pet-create-profile-form';
import { RangeComponent } from '@tabs/pet/pages/create-pet-profile/components/range/range.component';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';
import { PetDTO, PetPayload } from '@tabs/pet/models/pet/pet.model';
import { InputComponent } from '@shared/components/input/input.component';
import { ImageService } from '@core/services/images/image.service';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { WeightPipe } from '@shared/pipes/weight.pipe';
import { MetricConverter } from '@shared/helpers/metric-converter';
import { Utils } from '@shared/helpers/utils';
import { ConfirmationDirective } from '@shared/directives/confirmation.directive';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';

@Component({
  selector: 'app-pet-profile',
  templateUrl: './pet-profile.component.html',
  styleUrls: ['./pet-profile.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    TranslateModule,
    IonBackButton,
    PhotoComponent,
    ReactiveFormsModule,
    DateCardComponent,
    ValidationErrorDirective,
    NgTemplateOutlet,
    IonSkeletonText,
    SvgIconComponent,
    IonSelect,
    IonSelectOption,
    IonSelectValidationDirective,
    AsyncPipe,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    RangeComponent,
    InputComponent,
    IonButton,
    WeightPipe,
    ConfirmationDirective,
    IonRefresher,
    IonRefresherContent,
    IonRouterLink,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PetProfileComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private route = inject(ActivatedRoute);
  private petService = inject(PetService);
  private imageService = inject(ImageService);
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private measurementUnitService = inject(MeasurementUnitService);

  public petAccountInformationForm!: FormGroup<PetAccountControls>;
  public editMode = signal(false);
  public isImageLoading = signal(false);
  public requestState = signal(RequestState.Loading);
  public readonly RequestState = RequestState;
  public readonly petTypesMapper = PetTypeMapper;
  public breeds$!: Observable<string[]>;
  public genders$!: Observable<string[]>;
  public colors$!: Observable<string[]>;
  public readonly validationMessages = VALIDATION_MESSAGES;
  public readonly petMaxWeightMapper = PetMaxWeightMapper;
  public readonly MetricSystem = MeasurementUnit;
  public currentMetricSystem = this.measurementUnitService.measurementUnit();
  public selectedMeasurementUnit = this.measurementUnitService.selectedMeasurementUnitTitle;
  public measurementUnit = this.measurementUnitService.measurementUnit;
  private formStateBeforeEdit?: PetPayload;
  private subscription = new Subscription();

  constructor() {
    addIcons({ chevronBackOutline });
  }

  public ngOnInit(): void {
    this.buildForm();
    this.getPetProfile(this.route.snapshot.params.id);
  }

  private buildForm(): void {
    this.petAccountInformationForm = FormUtils.buildForm(PetAccountControls);
    this.setControlsState([this.dateOfBirthControl(), this.dateOfAdoptionControl()]);
  }

  private dateOfBirthControl(): AbstractControl | null {
    return this.petAccountInformationForm.get('dateOfBirth');
  }

  private dateOfAdoptionControl(): AbstractControl | null {
    return this.petAccountInformationForm.get('dateOfAdoption');
  }

  private getProfilePhoto(imageId?: string): void {
    if (!imageId) {
      return;
    }

    this.isImageLoading.set(true);

    this.subscription.add(
      this.imageService
        .getImageById(imageId)
        .pipe(
          filter(Boolean),
          finalize(() => this.isImageLoading.set(false))
        )
        .subscribe({
          next: (profileImage: string) => {
            this.petAccountInformationForm.patchValue({
              profileImage,
            });
          },
        })
    );
  }

  private getPetProfile(profileId: string, cb?: () => void): void {
    this.requestState.set(RequestState.Loading);

    this.subscription.add(
      this.petService
        .getPetProfile(profileId)
        .pipe(
          tap(pet => {
            this.requestState.set(RequestState.Success);
            this.getProfilePhoto(pet.imageId);
          }),
          finalize(() => cb?.())
        )
        .subscribe({
          next: pet => {
            this.petAccountInformationForm.patchValue(pet);
            this.breeds$ = this.petService.getBreeds(pet.petType);
            this.genders$ = this.petService.getGenders(pet.petType);
            this.colors$ = this.petService.getColors(pet.petType);
          },
          error: () => this.requestState.set(RequestState.Error),
        })
    );
  }

  public async submitPhoto(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .replaceProfileImage(this.petAccountInformationForm.getRawValue().id, image.formData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => this.petAccountInformationForm.patchValue({ profileImage: image.sourceUrl }),
        })
    );
  }

  private setControlsState(controls: (AbstractControl | null)[]): void {
    for (const control of controls) {
      this.editMode() ? control?.enable() : control?.disable();
    }
  }

  private currentFormState(): PetDTO {
    const {
      profileImage: _profileIMage,
      profileImageFormData: _profileImageFormData,
      ...formState
    } = this.petAccountInformationForm.getRawValue();

    if (this.currentMetricSystem !== this.measurementUnitService.measurementUnit()) {
      return {
        ...formState,
        weightInKg:
          this.currentMetricSystem === MeasurementUnit.Lb
            ? MetricConverter.LbToKg(formState.weightInKg)
            : formState.weightInKg,
      } as PetDTO;
    }

    return formState as PetDTO;
  }

  public async toggleEditMode(): Promise<void> {
    this.editMode.update(editMode => !editMode);
    this.setControlsState([this.dateOfBirthControl(), this.dateOfAdoptionControl()]);

    if (this.editMode()) {
      this.currentMetricSystem = this.measurementUnitService.measurementUnit();
    }

    await Utils.delay(0);
    this.formStateBeforeEdit = this.editMode() ? this.currentFormState() : undefined;
  }

  public async updateProfile(): Promise<void> {
    if (JSON.stringify(this.formStateBeforeEdit) === JSON.stringify(this.currentFormState())) {
      void this.toggleEditMode();
      return;
    }

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .updatePetProfile({
          ...this.currentFormState(),
          weightInKg:
            this.currentMetricSystem === MeasurementUnit.Lb
              ? MetricConverter.LbToKg(this.currentFormState().weightInKg ?? 0)
              : this.currentFormState().weightInKg,
        })
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => this.toggleEditMode(),
        })
    );
  }

  public async deleteProfile(): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .deletePetProfile(this.petAccountInformationForm.getRawValue().id)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => void this.navController.navigateBack(['/', 'tabs', 'pet']),
        })
    );
  }

  public changeMetricSystem(event: SegmentCustomEvent): void {
    this.currentMetricSystem = event.detail.value as MeasurementUnit;
  }

  public hasUnsavedChanges(): boolean {
    return this.editMode() && JSON.stringify(this.formStateBeforeEdit) !== JSON.stringify(this.currentFormState());
  }

  public handleRefresh(event: CustomEvent): void {
    const profileId = this.petAccountInformationForm.getRawValue().id;
    PetCacheHandler.clearPetProfileCache(profileId);
    this.getPetProfile(profileId, () => void (event.target as HTMLIonRefresherElement).complete());
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
