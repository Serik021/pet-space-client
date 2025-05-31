import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline, chevronBackOutline, createOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { UserService } from '@core/services/user/user.service';
import { VALIDATION_MESSAGES } from '@tabs/account/validation-messages/account-information-form';
import { AccountControls } from '@tabs/account/pages/create-profile/account-controls';
import { LocationComponent } from '@tabs/account/pages/shared/location/location.component';
import { ContactInformationComponent } from '@tabs/account/pages/shared/contact-information/contact-information.component';
import { User } from '@tabs/account/models/user';
import { LoggerService } from '@core/logger/logger.service';
import { PhotoComponent } from '@shared/components/photo/photo.component';
import { Image } from '@shared/directives/upload-image.directive';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss', './profile-styles.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonBackButton,
    IonHeader,
    IonTitle,
    IonToolbar,
    TranslateModule,
    IonContent,
    IonIcon,
    FormsModule,
    ReactiveFormsModule,
    LocationComponent,
    ContactInformationComponent,
    PhotoComponent,
  ],
})
export class ProfileComponent implements OnInit {
  public editMode = signal(false);
  public accountInformationForm!: FormGroup;
  public isLoading = signal(true);
  public stateBeforeEdit!: string;
  public validationMessages = VALIDATION_MESSAGES;

  constructor(
    private userService: UserService,
    private loadingController: LoadingController,
    private logger: LoggerService
  ) {
    addIcons({ createOutline, checkmarkOutline, chevronBackOutline });
  }

  public ngOnInit(): void {
    this.buildForm();
    this.getProfilePhoto();
    this.getUserProfile();
  }

  private buildForm(): void {
    this.accountInformationForm = FormUtils.buildForm(AccountControls);
  }

  private getProfilePhoto(): void {
    this.userService
      .getProfileImage()
      .pipe(filter(Boolean), take(1))
      .subscribe({
        next: (profileImage: string) => {
          this.accountInformationForm.patchValue({
            profileImage,
          });
        },
        error: error => this.logger.httpFatal('Get profile image error: ', error),
      });
  }

  private getUserProfile(): void {
    this.userService
      .getUserProfile()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (user: User) => this.accountInformationForm.patchValue(user),
        error: error => this.logger.httpFatal('Get user profile error: ', error),
      });
  }

  public async updateUserProfile(): Promise<void> {
    if (JSON.stringify(this.accountInformationForm.value) === this.stateBeforeEdit) {
      this.editMode.set(false);
      return;
    }

    FormUtils.validateForm(this.accountInformationForm);

    if (!this.accountInformationForm.valid) {
      return;
    }

    const payload = new User(this.accountInformationForm.value);
    const loading = await this.loadingController.create();

    await loading.present();

    this.userService
      .updateUserProfile(payload)
      .pipe(finalize(() => loading.dismiss()))
      .subscribe({
        next: () => this.editMode.set(false),
        error: error => this.logger.httpFatal('Update user profile error: ', error),
      });
  }

  public enableEditMode(): void {
    this.editMode.set(true);
    this.stateBeforeEdit = JSON.stringify(this.accountInformationForm.value);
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
        next: () => this.accountInformationForm.patchValue({ profileImage: image.sourceUrl }),
        error: error => this.logger.httpFatal('Upload profile image error: ', error),
      });
  }
}
