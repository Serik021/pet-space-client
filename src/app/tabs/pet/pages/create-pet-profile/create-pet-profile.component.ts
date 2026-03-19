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
import { MetricConverter } from '@shared/helpers/metric-converter';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetType } from '@tabs/pet/models/pet/pet-type';
import { PetTypeMapper } from '@tabs/pet/models/pet/pet-types';
import { PetPayload } from '@tabs/pet/models/pet/pet.model';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { MeasurementUnit } from '@shared/enums/measurements-unit.enum';
import { PetCacheHandler } from '@tabs/pet/services/pet/pet-cache.handler';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { RequestState } from '@shared/enums/request-state';
import { HttpCache } from '@core/cache/http-cache.decorator';
import { parseAsUTC } from '@shared/components/date-of-birth/date-of-birth.component';
import { PetProfileFormComponent } from '@tabs/pet/components/pet-profile-form/pet-profile-form.component';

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
    PetProfileFormComponent,
  ],
})
export class CreatePetProfileComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private petService = inject(PetService);
  private measurementUnitService = inject(MeasurementUnitService);

  private subscription = new Subscription();
  private preventLeave = true;

  public stepper = viewChild(StepperComponent);
  public petInformationForm!: FormGroup<PetInformationControls>;
  public currentMetricSystem = this.measurementUnitService.measurementUnit();
  public petTypes$!: Observable<PetType[]>;
  public readonly petTypesMapper = PetTypeMapper;
  public selectedPetType?: PetType;
  public readonly RequestState = RequestState;
  public requestState = signal(RequestState.Loading);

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

  public hasUnsavedChanges(): boolean {
    return this.preventLeave ? this.petInformationForm.dirty : this.preventLeave;
  }

  public selectPetType(petType: PetType): void {
    this.selectedPetType = petType;
  }

  public goToProfileCreation(): void {
    const petType = this.selectedPetType?.typeEnum;

    if (this.petInformationForm.value.petType !== petType) {
      this.petInformationForm.reset({ petType });
    }

    this.stepper()?.nextStep();
  }

  public handlePetTypesRefresh(event: CustomEvent): void {
    this.selectedPetType = undefined;
    HttpCache.clear(PetService.TYPES_CACHE);
    this.getPetTypes(() => void (event.target as HTMLIonRefresherElement).complete());
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
