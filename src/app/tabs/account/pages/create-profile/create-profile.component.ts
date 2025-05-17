import { ChangeDetectionStrategy, Component, OnInit, viewChild } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, LoadingController, NavController } from '@ionic/angular/standalone';
import { finalize } from 'rxjs';
import { filter, take } from 'rxjs/operators';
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
import { User } from '@tabs/account/models/user';
import { UserService } from '@core/services/user/user.service';
import { LoggerService } from '@core/logger/logger.service';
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
export class CreateProfileComponent implements OnInit {
  public stepper = viewChild(StepperComponent);
  public photoForm!: FormGroup;
  public contactInformationForm!: FormGroup;
  public locationForm!: FormGroup;

  constructor(
    private router: Router,
    private loadingController: LoadingController,
    private userService: UserService,
    private navController: NavController,
    private logger: LoggerService
  ) {}

  public ngOnInit(): void {
    this.buildForm();
    this.getProfilePhoto();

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
    this.userService
      .getProfileImage()
      .pipe(filter(Boolean), take(1))
      .subscribe({
        next: (profileImage: string) => {
          this.photoForm.patchValue({
            profileImage,
          });
        },
        error: error => this.logger.httpFatal('GET profile image error: ', error),
      });
  }

  public async createProfile(formGroup: FormGroup): Promise<void> {
    FormUtils.validateForm(formGroup);

    if (!formGroup.valid) {
      return;
    }

    const userPayload = new User({
      ...this.contactInformationForm.getRawValue(),
      ...this.locationForm.value,
    });

    const loading = await this.loadingController.create();
    await loading.present();

    this.userService
      .updateUserProfile(userPayload)
      .pipe(finalize(() => loading.dismiss()))
      .subscribe({
        next: () => {
          this.navController.navigateRoot('/tabs/pet');
        },
      });
  }

  public async submitPhoto(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.userService
      .uploadProfileImage(image.formData)
      .pipe(
        take(1),
        finalize(() => loading.dismiss())
      )
      .subscribe({
        next: () => this.photoForm.patchValue({ profileImage: image.sourceUrl }),
        error: error => this.logger.httpFatal('Upload profile image error: ', error),
      });
  }
}
