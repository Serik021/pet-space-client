import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal, inject } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonRouterLink,
  LoadingController,
} from '@ionic/angular/standalone';
import { finalize, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { UserService } from '@core/services/user/user.service';
import { VALIDATION_MESSAGES } from '@tabs/account/validation-messages/account-information-form';
import { Image } from '@shared/directives/upload-image.directive';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';
import { UserCacheHandler } from '@core/services/user/user-cache.handler';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { ProfileFormComponent } from '@tabs/account/pages/shared/profile-form/profile-form.component';
import { AccountControls, PhotoControls } from '@tabs/account/pages/create-profile/account-controls';
import { FormUtils } from '@shared/form/form-utils';
import { User } from '@tabs/account/models/user';
import { format } from 'date-fns';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';
import { PhotoComponent } from '@shared/ui-components/photo/photo.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { parseAsUTC } from '@shared/components/date-of-birth/date-of-birth.component';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslateModule,
    IonContent,
    FormsModule,
    ReactiveFormsModule,
    IonRefresher,
    IonRefresherContent,
    HeaderComponent,
    SvgIconComponent,
    RouterLink,
    IonRouterLink,
    ProfileFormComponent,
    PhotoComponent,
    ButtonComponent,
  ],
})
export class ProfileComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private userService = inject(UserService);
  private loadingController = inject(LoadingController);

  private subscription = new Subscription();

  public accountPhotoForm!: FormGroup<PhotoControls>;
  public accountInformationForm!: FormGroup<AccountControls>;
  public isLoading = signal(true);
  public isImageLoading = signal(true);
  public formStateBeforeEdit!: string;
  public validationMessages = VALIDATION_MESSAGES;

  public ngOnInit(): void {
    this.buildForm();
    this.getProfilePhoto();
    this.getUserProfile();
  }

  private buildForm(): void {
    this.accountPhotoForm = FormUtils.buildForm(PhotoControls);
    this.accountInformationForm = FormUtils.buildForm(AccountControls);
    this.accountInformationForm.disable();
  }

  private getProfilePhoto(): void {
    this.isImageLoading.set(true);

    this.subscription.add(
      this.userService
        .getProfileImage()
        .pipe(
          filter(Boolean),
          finalize(() => this.isImageLoading.set(false))
        )
        .subscribe({
          next: (profileImage: string) => {
            this.accountPhotoForm.patchValue({
              profileImage,
            });
          },
        })
    );
  }

  private getUserProfile(cb?: () => void): void {
    this.subscription.add(
      this.userService
        .getUserProfile()
        .pipe(
          finalize(() => {
            this.isLoading.set(false);
            cb?.();
          })
        )
        .subscribe({
          next: (user: User) => {
            this.accountInformationForm.enable();
            this.accountInformationForm.patchValue({
              ...user,
              dateOfBirth: user.dateOfBirth && format(user.dateOfBirth, DATE_INPUT_FORMAT),
            });

            this.storeFormSnapshot();
          },
        })
    );
  }

  public async updateUserProfile(): Promise<void> {
    if (this.formStateBeforeEdit === this.currentFormState()) {
      return;
    }

    FormUtils.validateForm(this.accountInformationForm);

    if (!this.accountInformationForm.valid) {
      return;
    }

    const payload = this.accountInformationForm.getRawValue();
    const loading = await this.loadingController.create();

    await loading.present();

    this.subscription.add(
      this.userService
        .updateUserProfile({
          ...payload,
          dateOfBirth: payload.dateOfBirth ? parseAsUTC(payload.dateOfBirth) : undefined,
        })
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.storeFormSnapshot();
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
          next: () => this.accountPhotoForm.patchValue({ profileImage: image.sourceUrl }),
        })
    );
  }

  private currentFormState(): string {
    return JSON.stringify(this.accountInformationForm.value);
  }

  private storeFormSnapshot(): void {
    this.formStateBeforeEdit = this.currentFormState();
  }

  public hasUnsavedChanges(): boolean {
    return this.formStateBeforeEdit !== this.currentFormState();
  }

  public handleRefresh(event: CustomEvent): void {
    this.isLoading.set(true);
    UserCacheHandler.clearUserProfileCache();

    this.getProfilePhoto();
    this.getUserProfile(() => void (event.target as HTMLIonRefresherElement).complete());
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
