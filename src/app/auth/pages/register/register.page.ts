import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonText,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { AuthService } from '@core/services/auth/auth.service';
import { RegisterPayload } from '@auth/models/auth.model';
import { TranslateModule } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@auth/pages/register/register-form';
import { passwordMatchValidator } from '@shared/form/validators';
import { StorageService } from '@core/services/storage/storage.service';
import { EMAIL_TO_VERIFY_KEY } from '@core/services/storage/storage-keys';
import { TranslationMessage } from '@shared/modals/modal.configs';
import { ModalService } from '@core/services/modal.service';
import { TogglePasswordComponent } from '@shared/components/toggle-password/toggle-password.component';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { RegisterControls } from '@auth/pages/register/register.controls';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonButton,
    IonText,
    TranslateModule,
    IonCheckbox,
    TogglePasswordComponent,
    InputComponent,
    ValidationErrorDirective,
  ],
})
export class RegisterPage implements OnInit, OnDestroy {
  public registerForm!: FormGroup;
  public readonly validationMessages = VALIDATION_MESSAGES;
  private subscription = new Subscription();

  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private navController: NavController,
    private storageService: StorageService,
    private modalService: ModalService
  ) {
    addIcons({ checkmarkOutline });
  }

  public ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.registerForm = FormUtils.buildForm(RegisterControls, { validators: passwordMatchValidator() });
  }

  public async createAccount(): Promise<void> {
    FormUtils.validateForm(this.registerForm);

    if (!this.registerForm.valid) {
      return;
    }

    const payload: RegisterPayload = this.registerForm.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.subscription.add(
      this.authService
        .register(payload)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => {
            this.storageService.set(EMAIL_TO_VERIFY_KEY, payload.email);
            this.navController.navigateForward(['/', 'auth', 'validation-code']);
          },
          error: (error: HttpErrorResponse) => {
            if (error.status === 400) {
              const message: string = error.error?.metadata?.message;
              const translatedMessage: TranslationMessage = message
                ? { key: message, isNotTranslationKey: true }
                : { key: 'something_went_wrong' };

              this.modalService.error([translatedMessage], 1500);
            }
          },
        })
    );
  }

  public back(): void {
    void this.navController.navigateBack(['/', 'auth', 'login']);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
