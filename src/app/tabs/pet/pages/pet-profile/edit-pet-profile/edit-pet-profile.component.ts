import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { IonContent, IonRouterLink, LoadingController, NavController } from '@ionic/angular/standalone';
import { finalize, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SvgIconComponent } from 'angular-svg-icon';
import { format } from 'date-fns';
import { TranslatePipe } from '@ngx-translate/core';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { FormUtils } from '@shared/form/form-utils';
import { PetInformationControls } from '@tabs/pet/pages/create-pet-profile/pet-account-controls';
import { PetProfileFormComponent } from '@tabs/pet/components/pet-profile-form/pet-profile-form.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { ImageService } from '@core/services/images/image.service';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';
import { PetDTO, PetPayload } from '@tabs/pet/models/pet/pet.model';
import { parseAsUTC } from '@shared/components/date-of-birth/date-of-birth.component';
import { Image } from '@shared/directives/upload-image.directive';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';

@Component({
  selector: 'app-edit-pet-profile',
  templateUrl: './edit-pet-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HeaderComponent,
    IonRouterLink,
    RouterLink,
    SvgIconComponent,
    TranslatePipe,
    IonContent,
    PetProfileFormComponent,
    ButtonComponent,
  ],
})
export class EditPetProfileComponent implements OnInit, CanComponentDeactivate, OnDestroy {
  private activatedRoute = inject(ActivatedRoute);
  private petService = inject(PetService);
  private imageService = inject(ImageService);
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);

  private subscription = new Subscription();
  private formStateBeforeEdit?: PetPayload;
  private performUnsavedChangesCheck = true;

  public petProfileId!: string;
  public petInformationForm!: FormGroup<PetInformationControls>;

  public ngOnInit(): void {
    this.petProfileId = this.activatedRoute.snapshot.params.id;

    this.buildForm();
    this.getPetProfile();
  }

  private buildForm(): void {
    this.petInformationForm = FormUtils.buildForm(PetInformationControls);
  }

  private currentFormState(): PetDTO {
    const {
      profileImage: _profileIMage,
      profileImageFormData: _profileImageFormData,
      ...formState
    } = this.petInformationForm.getRawValue();

    // if (this.currentMetricSystem !== this.measurementUnitService.measurementUnit()) {
    //   return {
    //     ...formState,
    //     weightInKg:
    //       this.currentMetricSystem === MeasurementUnit.Lb
    //         ? MetricConverter.LbToKg(formState.weightInKg)
    //         : formState.weightInKg,
    //   } as PetDTO;
    // }

    return formState as PetDTO;
  }

  private getPetProfile(): void {
    this.subscription.add(
      this.petService.getPetProfile(this.petProfileId).subscribe({
        next: petProfile => {
          this.getProfileImage(petProfile.imageId);
          this.petInformationForm.patchValue({
            ...petProfile,
            dateOfBirth: petProfile.dateOfBirth ? format(petProfile.dateOfBirth, DATE_INPUT_FORMAT) : undefined,
          });
          this.formStateBeforeEdit = this.currentFormState();
        },
      })
    );
  }

  private getProfileImage(imageId?: string): void {
    if (!imageId) {
      return;
    }

    this.subscription.add(
      this.imageService
        .getImageById(imageId)
        .pipe(filter(Boolean))
        .subscribe({
          next: (profileImage: string) => this.petInformationForm.patchValue({ profileImage }),
        })
    );
  }

  public async updateProfileImage(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .replaceProfileImage(this.petProfileId, image.formData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => this.petInformationForm.patchValue({ profileImage: image.sourceUrl }),
        })
    );
  }

  public async updateProfile(): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.petService
        .updatePetProfile({
          ...this.currentFormState(),
          id: this.petProfileId,
          dateOfBirth: this.petInformationForm.value.dateOfBirth
            ? parseAsUTC(this.petInformationForm.value.dateOfBirth)
            : undefined,
          // weightInKg:
          //   this.currentMetricSystem === MeasurementUnit.Lb
          //     ? MetricConverter.LbToKg(this.currentFormState().weightInKg ?? 0)
          //     : this.currentFormState().weightInKg,
        })
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.performUnsavedChangesCheck = false;
            this.navController.navigateBack(['/', 'pet', 'pet-profile', this.petProfileId]);
          },
        })
    );
  }

  public hasUnsavedChanges(): boolean {
    if (!this.performUnsavedChangesCheck) {
      return false;
    }

    return JSON.stringify(this.formStateBeforeEdit) !== JSON.stringify(this.currentFormState());
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
