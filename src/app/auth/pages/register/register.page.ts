import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { finalize } from 'rxjs';
import { AuthService } from '@auth/services/auth.service';
import { RegisterPayload } from '@auth/models/auth.model';
import { LoggerService } from '@core/logger/logger.service';
import { TranslateModule } from '@ngx-translate/core';
import { emailPattern, passwordPattern } from '@shared/helpers/regexp';
import { ValidationErrorComponent } from '@shared/form/validation-error/validation-error.component';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/register-form';
import { passwordMatchValidator } from '@shared/form/validators';
import { StorageService } from '@auth/services/storage/storage.service';
import { EMAIL_TO_VERIFY_KEY } from '@auth/services/storage/storage-keys';
import { TranslationMessage } from '@shared/modals/modal.configs';
import { ModalService } from '@auth/services/modal.service';
import { TogglePasswordComponent } from '@shared/components/toggle-password/toggle-password.component';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonButton,
    IonText,
    TranslateModule,
    IonCheckbox,
    ValidationErrorComponent,
    TogglePasswordComponent,
    InputComponent,
    ValidationErrorDirective,
  ],
})
export class RegisterPage implements OnInit {
  public registerForm!: FormGroup;
  public readonly validationMessages = VALIDATION_MESSAGES;

  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private fb: FormBuilder,
    private loggerService: LoggerService,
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
    this.registerForm = this.fb.group(
      {
        email: [null, [Validators.required, Validators.pattern(emailPattern)]],
        password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
        confirmPassword: [null, [Validators.required]],
        termsAndConditions: [false, [Validators.requiredTrue]],
      },
      { validators: passwordMatchValidator() }
    );
  }

  public async createAccount(): Promise<void> {
    FormUtils.validateForm(this.registerForm);

    if (!this.registerForm.valid) {
      return;
    }

    const payload: RegisterPayload = this.registerForm.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.authService
      .register(payload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: () => {
          this.storageService.set(EMAIL_TO_VERIFY_KEY, payload.email);
          this.navController.navigateForward(['/', 'auth', 'validation-code']);
        },
        error: (error: HttpErrorResponse) => {
          this.loggerService.httpFatal('Registration error: ', error);

          if (error.status === 400) {
            const message: string = error.error?.metadata?.message;
            const translatedMessage: TranslationMessage = message
              ? { key: message, isNotTranslationKey: true }
              : { key: 'something_went_wrong' };

            this.modalService.error([translatedMessage], 1500);
          }
        },
      });
  }

  public back(): void {
    void this.navController.navigateBack(['/', 'auth', 'login']);
  }
}
