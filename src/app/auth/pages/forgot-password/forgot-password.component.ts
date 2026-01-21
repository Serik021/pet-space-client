import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, viewChild, signal } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { IonContent, LoadingController, NavController } from '@ionic/angular/standalone';
import { finalize, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';
import { VALIDATION_MESSAGES } from '@auth/shared/validation-messages';
import { FormUtils } from '@shared/form/form-utils';
import { AuthService } from '@core/services/auth/auth.service';
import { EMAIL_TO_VERIFY_KEY } from '@core/services/storage/storage-keys';
import { StorageService } from '@core/services/storage/storage.service';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { ServerErrorType } from '@shared/enums/server-error.enum';
import {
  ForgotPasswordControlsFirstStep,
  ForgotPasswordControlsSecondStep,
  ForgotPasswordControlsThirdStep,
} from '@auth/pages/forgot-password/forgot-password.controls';
import { BackButtonComponent } from '@shared/ui-components/back-button/back-button.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { OtpInputComponent } from '@shared/ui-components/otp-input/otp-input.component';
import { StepComponent } from '@shared/ui-components/stepper/step/step.component';
import { StepperComponent } from '@shared/ui-components/stepper/stepper.component';
import { TimerComponent } from '@shared/ui-components/timer/timer.component';
import { TogglePasswordComponent } from '@shared/ui-components/toggle-password/toggle-password.component';
import { registerOtpConfig } from '@auth/pages/forgot-password/otp-input.config';
import { ValidationCodePayload } from '@auth/shared/validation-code.model';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { DialogService } from '@core/services/dialog.service';
import { passwordMatchValidator } from '@shared/form/validators';
import { ResetPasswordPayload } from '@auth/models/auth.model';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    InputComponent,
    ValidationErrorDirective,
    SvgIconComponent,
    BackButtonComponent,
    ButtonComponent,
    InputComponent,
    OtpInputComponent,
    StepComponent,
    StepperComponent,
    TimerComponent,
    TogglePasswordComponent,
  ],
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
  private navController = inject(NavController);
  private loadingController = inject(LoadingController);
  private authService = inject(AuthService);
  private storageService = inject(StorageService);
  private dialogService = inject(DialogService);

  private stepper = viewChild(StepperComponent);
  private otpInput = viewChild(OtpInputComponent);

  public forgotPasswordControlsFirstStep!: FormGroup<ForgotPasswordControlsFirstStep>;
  public forgotPasswordControlsSecondStep!: FormGroup<ForgotPasswordControlsSecondStep>;
  public forgotPasswordControlsThirdStep!: FormGroup<ForgotPasswordControlsThirdStep>;
  public readonly validationMessages = VALIDATION_MESSAGES;
  public config = registerOtpConfig;
  public timerInProgress = signal(false);
  private subscription = new Subscription();

  public ngOnInit(): void {
    this.buildForm();
    this.subscribeOnOtpInputValueChange();
  }

  private buildForm(): void {
    this.forgotPasswordControlsFirstStep = FormUtils.buildForm(ForgotPasswordControlsFirstStep);
    this.forgotPasswordControlsSecondStep = FormUtils.buildForm(ForgotPasswordControlsSecondStep);
    this.forgotPasswordControlsThirdStep = FormUtils.buildForm(ForgotPasswordControlsThirdStep, {
      validators: passwordMatchValidator(),
    });
  }

  private subscribeOnOtpInputValueChange(): void {
    this.subscription.add(
      this.forgotPasswordControlsSecondStep.controls.validationCode.valueChanges
        .pipe(filter(value => value?.length === this.config.length))
        .subscribe(() => this.submitCode())
    );
  }

  public async send(): Promise<void> {
    FormUtils.validateForm(this.forgotPasswordControlsFirstStep);

    if (!this.forgotPasswordControlsFirstStep.valid) {
      return;
    }

    const email = this.forgotPasswordControlsFirstStep.controls.email.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.subscription.add(
      this.authService
        .forgotPassword(email)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => this.stepper()?.nextStep(),
          error: (error: HttpErrorResponse) => {
            if (error.error.errorCode === ServerErrorType.EmailNotConfirmed) {
              this.storageService.set(EMAIL_TO_VERIFY_KEY, email);
              this.navController.navigateRoot(['/', 'auth', 'register'], {
                animated: true,
                animationDirection: 'forward',
                state: { step: 3 },
              });
              return;
            }

            if (error.status === 400) {
              this.forgotPasswordControlsFirstStep.controls.email.setErrors({ doesNotExist: true });
            }
          },
        })
    );
  }

  public async submitCode(): Promise<void> {
    const code = this.forgotPasswordControlsSecondStep.controls.validationCode.value;

    if (code?.length !== this.config.length) {
      this.forgotPasswordControlsSecondStep.controls.validationCode.setErrors({ required: true });
      FormUtils.validateForm(this.forgotPasswordControlsSecondStep);
      return;
    }

    const loading = await this.loadingController.create();
    await loading.present();

    const validationCodePayload: ValidationCodePayload = {
      email: this.forgotPasswordControlsFirstStep.controls.email.value,
      code,
    };

    this.subscription.add(
      this.authService
        .verifyEmail(validationCodePayload, VerificationType.ForgotPassword)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => this.stepper()?.nextStep(),
          error: (error: HttpErrorResponse) => {
            if (error.error.errorCode === 1) {
              this.forgotPasswordControlsSecondStep.controls.validationCode.markAsTouched();
              this.forgotPasswordControlsSecondStep.controls.validationCode.setErrors({ pattern: true });
              this.otpInput()?.runChangeDetection();
            }
          },
        })
    );
  }

  public async resendCode(): Promise<void> {
    const email = this.forgotPasswordControlsFirstStep.controls.email.value;

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .resendVerificationCode(email, VerificationType.ForgotPassword)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => {
            void this.dialogService.success([{ key: 'resend_code_message' }]);
            this.setTimerState(true);
          },
        })
    );
  }

  public async saveNewPassword(): Promise<void> {
    FormUtils.validateForm(this.forgotPasswordControlsThirdStep);

    if (!this.forgotPasswordControlsThirdStep.valid) {
      return;
    }

    const resetPasswordPayload: ResetPasswordPayload = {
      email: this.forgotPasswordControlsFirstStep.value.email!,
      resetCode: this.forgotPasswordControlsSecondStep.value.validationCode!,
      newPassword: this.forgotPasswordControlsThirdStep.controls.password.value,
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .resetPassword(resetPasswordPayload)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => {
            void this.navController.navigateForward(['/', 'auth', 'update-password-success']);
          },
        })
    );
  }

  public setTimerState(state: boolean): void {
    this.timerInProgress.set(state);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
