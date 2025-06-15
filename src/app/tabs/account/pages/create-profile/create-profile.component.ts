import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, viewChild, inject, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, LoadingController, NavController } from '@ionic/angular/standalone';
import { finalize, iif, of, Subscription, switchMap } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StepperComponent } from '@shared/components/stepper/stepper.component';
import { StepComponent } from '@shared/components/stepper/step/step.component';
import { TranslateModule } from '@ngx-translate/core';
import { PhotoComponent } from '@shared/components/photo/photo.component';
import { ContactInformationComponent } from '@tabs/account/pages/shared/contact-information/contact-information.component';
import { FormUtils } from '@shared/form/form-utils';
import {
  ContactInformationControls,
  LocationControls,
  PhotoControls,
} from '@tabs/account/pages/create-profile/account-controls';
import { LocationComponent } from '@tabs/account/pages/shared/location/location.component';
import { UserService } from '@core/services/user/user.service';
import { Image } from '@shared/directives/upload-image.directive';

@Component({
  selector: 'app-create-profile',
  templateUrl: './create-profile.component.html',
  styleUrls: ['./create-profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StepperComponent,
    StepComponent,
    TranslateModule,
    PhotoComponent,
    ContactInformationComponent,
    LocationComponent,
    IonButton,
    ReactiveFormsModule,
  ],
})
export class CreateProfileComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private loadingController = inject(LoadingController);
  private userService = inject(UserService);
  private navController = inject(NavController);

  public stepper = viewChild(StepperComponent);
  public photoForm!: FormGroup<PhotoControls>;
  public contactInformationForm!: FormGroup<ContactInformationControls>;
  public locationForm!: FormGroup<LocationControls>;
  public imageLoading = signal(true);
  private subscription = new Subscription();

  public ngOnInit(): void {
    this.buildForm();
    this.fetchProfileImageIfExist();

    const navigation = this.router.getCurrentNavigation();
    this.contactInformationForm.patchValue({ email: navigation?.extras?.state?.email });
  }

  private buildForm(): void {
    this.photoForm = FormUtils.buildForm(PhotoControls);
    this.contactInformationForm = FormUtils.buildForm(ContactInformationControls);
    this.locationForm = FormUtils.buildForm(LocationControls);
  }

  public nextStep(formGroup: FormGroup): void {
    FormUtils.validateForm(formGroup);

    if (!formGroup.valid) {
      return;
    }

    this.stepper()?.nextStep();
  }

  private getProfilePhoto(): void {
    this.subscription.add(
      this.userService
        .getProfileImage()
        .pipe(
          filter(Boolean),
          finalize(() => this.imageLoading.set(false))
        )
        .subscribe({
          next: (profileImage: string) => {
            this.photoForm.patchValue({
              profileImage,
            });
          },
        })
    );
  }

  private fetchProfileImageIfExist(): void {
    this.subscription.add(
      this.userService.user$
        .pipe(switchMap(user => iif(() => !!user, of(user), this.userService.getUserProfile())))
        .subscribe({
          next: user => {
            user?.imageId ? this.getProfilePhoto() : this.imageLoading.set(false);
          },
        })
    );
  }

  public async createProfile(formGroup: FormGroup): Promise<void> {
    FormUtils.validateForm(formGroup);

    if (!formGroup.valid) {
      return;
    }

    const userPayload = {
      ...this.contactInformationForm.getRawValue(),
      ...this.locationForm.value,
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.userService
        .updateUserProfile(userPayload)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.navController.navigateRoot('/tabs/pet');
          },
        })
    );
  }

  public async submitPhoto(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.userService
        .uploadProfileImage(image.formData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => this.photoForm.patchValue({ profileImage: image.sourceUrl }),
        })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
