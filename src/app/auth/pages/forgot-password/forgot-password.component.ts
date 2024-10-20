import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { finalize } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/forgot-password-form';
import { emailPattern } from '@shared/helpers/regexp';
import { FormUtils } from '@shared/form/form-utils';
import { AuthService } from '@auth/services/auth.service';
import { EMAIL_TO_VERIFY_KEY, FORGOT_PASSWORD_EMAIL_KEY } from '@auth/services/storage/storage-keys';
import { StorageService } from '@auth/services/storage/storage.service';
import { LoggerService } from '@core/logger/logger.service';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { ServerErrorType } from '@shared/enums/server-error.enum';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    IonBackButton,
    IonButton,
    TranslateModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    FormsModule,
    ReactiveFormsModule,
    InputComponent,
    ValidationErrorDirective,
  ],
})
export class ForgotPasswordComponent implements OnInit {
  public forgotPasswordForm!: FormGroup;
  protected readonly validationMessages = VALIDATION_MESSAGES;

  constructor(
    private fb: FormBuilder,
    private navController: NavController,
    private loadingController: LoadingController,
    private authService: AuthService,
    private storageService: StorageService,
    private loggerService: LoggerService
  ) {}

  public ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.forgotPasswordForm = this.fb.group({
      email: [null, [Validators.required, Validators.pattern(emailPattern)]],
    });
  }

  public async send(): Promise<void> {
    FormUtils.validateForm(this.forgotPasswordForm);

    if (!this.forgotPasswordForm.valid) {
      return;
    }

    const email = this.forgotPasswordForm.controls.email.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.authService
      .forgotPassword(email)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: () => {
          this.storageService.set(FORGOT_PASSWORD_EMAIL_KEY, email);
          void this.navController.navigateForward(['/', 'auth', 'forgot-password-verification']);
        },
        error: (error: HttpErrorResponse) => {
          this.loggerService.httpFatal('Forgot password error: ', error);

          if (error.error.errorCode === ServerErrorType.EmailNotConfirmed) {
            this.storageService.set(EMAIL_TO_VERIFY_KEY, email);
            this.navController.navigateForward(['/', 'auth', 'validation-code']);
            return;
          }

          if (error.status === 400) {
            this.forgotPasswordForm.controls.email.setErrors({ doesNotExist: true });
          }
        },
      });
  }
}
