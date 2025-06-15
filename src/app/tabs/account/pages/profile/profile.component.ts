import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal, inject } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline, chevronBackOutline, createOutline } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { UserService } from '@core/services/user/user.service';
import { VALIDATION_MESSAGES } from '@tabs/account/validation-messages/account-information-form';
import { AccountControls } from '@tabs/account/pages/create-profile/account-controls';
import { LocationComponent } from '@tabs/account/pages/shared/location/location.component';
import { ContactInformationComponent } from '@tabs/account/pages/shared/contact-information/contact-information.component';
import { User } from '@tabs/account/models/user';
import { PhotoComponent } from '@shared/components/photo/photo.component';
import { Image } from '@shared/directives/upload-image.directive';
import { CanComponentDeactivate } from '@core/guards/safe-leave.guard';
import { UserCacheHandler } from '@core/services/user/user-cache.handler';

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
    IonRefresher,
    IonRefresherContent,
  ],
})
export class ProfileComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private userService = inject(UserService);
  private loadingController = inject(LoadingController);

  public editMode = signal(false);
  public accountInformationForm!: FormGroup<AccountControls>;
  public isLoading = signal(true);
  public isImageLoading = signal(true);
  public formStateBeforeEdit!: string;
  public validationMessages = VALIDATION_MESSAGES;
  private subscription = new Subscription();

  constructor() {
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
            this.accountInformationForm.patchValue({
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
            this.accountInformationForm.patchValue(user);
            this.storeFormSnapshot();
          },
        })
    );
  }

  public async updateUserProfile(): Promise<void> {
    if (this.formStateBeforeEdit === this.currentFormState()) {
      this.editMode.set(false);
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
        .updateUserProfile(payload)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => {
            this.editMode.set(false);
            this.storeFormSnapshot();
          },
        })
    );
  }

  public enableEditMode(): void {
    this.editMode.set(true);
    this.storeFormSnapshot();
  }

  public async submitPhoto(image: Image): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.userService
        .uploadProfileImage(image.formData)
        .pipe(finalize(() => loading.dismiss()))
        .subscribe({
          next: () => this.accountInformationForm.patchValue({ profileImage: image.sourceUrl }),
        })
    );
  }

  private currentFormState(): string {
    const { profileImage: _, ...formState } = this.accountInformationForm.value;
    return JSON.stringify(formState);
  }

  private storeFormSnapshot(): void {
    this.formStateBeforeEdit = this.currentFormState();
  }

  public hasUnsavedChanges(): boolean {
    return this.editMode() && this.formStateBeforeEdit !== this.currentFormState();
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
