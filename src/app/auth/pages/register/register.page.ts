import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, viewChild, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { IonContent, LoadingController, NavController } from '@ionic/angular/standalone';
import { finalize, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';
import { AuthService } from '@core/services/auth/auth.service';
import { RegisterPayload } from '@auth/models/auth.model';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@auth/shared/validation-messages';
import { passwordMatchValidator } from '@shared/form/validators';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { DialogService } from '@core/services/dialog.service';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import {
  RegisterControlsFirstStep,
  RegisterControlsSecondStep,
  RegisterControlsThirdStep,
} from '@auth/pages/register/register.controls';
import { BackButtonComponent } from '@shared/ui-components/back-button/back-button.component';
import { StepComponent } from '@shared/ui-components/stepper/step/step.component';
import { StepperComponent } from '@shared/ui-components/stepper/stepper.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { OtpInputComponent } from '@shared/ui-components/otp-input/otp-input.component';
import { TogglePasswordComponent } from '@shared/ui-components/toggle-password/toggle-password.component';
import { registerOtpConfig } from '@auth/pages/register/otp-input.config';
import { ValidationCodePayload } from '@auth/shared/validation-code.model';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { TimerComponent } from '@shared/ui-components/timer/timer.component';
import { Utils } from '@shared/helpers/utils';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonContent,
    TranslateModule,
    ValidationErrorDirective,
    BackButtonComponent,
    StepComponent,
    StepperComponent,
    ButtonComponent,
    InputComponent,
    SvgIconComponent,
    TogglePasswordComponent,
    OtpInputComponent,
    TimerComponent,
  ],
})
export class RegisterPage implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private storageService = inject(StorageService);
  private dialogService = inject(DialogService);
  private router = inject(Router);

  private stepper = viewChild(StepperComponent);
  private otpInput = viewChild(OtpInputComponent);

  public firstStepRegisterForm!: FormGroup<RegisterControlsFirstStep>;
  public secondStepRegisterForm!: FormGroup<RegisterControlsSecondStep>;
  public thirdStepRegisterForm!: FormGroup<RegisterControlsThirdStep>;

  public readonly validationMessages = VALIDATION_MESSAGES;
  public config = registerOtpConfig;
  public timerInProgress = signal(false);
  public unfinishedRegistration = false;
  private subscription = new Subscription();

  public async ngOnInit(): Promise<void> {
    this.buildForm();
    this.subscribeOnOtpInputValueChange();

    // Handle unfinished registration
    const nav = this.router.getCurrentNavigation();
    const step: number | undefined = nav?.extras?.state?.step;
    this.unfinishedRegistration = !!step;

    const email = await this.storageService.get<string>(StorageKeys.EmailToVerify);

    if (step) {
      if (email) {
        this.firstStepRegisterForm.patchValue({ email });
      }

      this.stepper()?.goToStep(step);
    }
  }

  private buildForm(): void {
    this.firstStepRegisterForm = FormUtils.buildForm(RegisterControlsFirstStep);
    this.secondStepRegisterForm = FormUtils.buildForm(RegisterControlsSecondStep, {
      validators: passwordMatchValidator(),
    });
    this.thirdStepRegisterForm = FormUtils.buildForm(RegisterControlsThirdStep);
  }

  private subscribeOnOtpInputValueChange(): void {
    this.subscription.add(
      this.thirdStepRegisterForm.controls.validationCode.valueChanges
        .pipe(filter(value => value?.length === this.config.length))
        .subscribe(() => this.submitCode())
    );
  }

  public async createAccount(): Promise<void> {
    FormUtils.validateForm(this.secondStepRegisterForm);

    if (!this.secondStepRegisterForm.valid) {
      return;
    }

    const payload: RegisterPayload = {
      ...this.firstStepRegisterForm.getRawValue(),
      ...this.secondStepRegisterForm.getRawValue(),
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .register(payload)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => {
            void this.storageService.set(StorageKeys.EmailToVerify, payload.email);
            this.stepper()?.nextStep();
          },
          error: async (error: HttpErrorResponse) => {
            if (error.status === 400) {
              this.stepper()?.prevStep();
              await Utils.delay(0);
              this.firstStepRegisterForm.controls.email.setErrors({ alreadyExist: true });
            }
          },
        })
    );
  }

  public goToStep2(): void {
    FormUtils.validateForm(this.firstStepRegisterForm);

    if (!this.firstStepRegisterForm.valid) {
      return;
    }

    this.stepper()?.nextStep();
  }

  public async submitCode(): Promise<void> {
    const code = this.thirdStepRegisterForm.controls.validationCode.value;

    if (code?.length !== this.config.length) {
      this.thirdStepRegisterForm.controls.validationCode.setErrors({ required: true });
      FormUtils.validateForm(this.thirdStepRegisterForm);
      return;
    }

    const loading = await this.loadingController.create();
    await loading.present();

    const validationCodePayload: ValidationCodePayload = {
      email: await this.storageService.get(StorageKeys.EmailToVerify),
      code,
    };

    this.subscription.add(
      this.authService
        .verifyEmail(validationCodePayload, VerificationType.Registration)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: async () => {
            void this.storageService.remove(StorageKeys.EmailToVerify);
            void this.navController.navigateRoot(['/', 'auth', 'register', 'success'], {
              animated: true,
              animationDirection: 'forward',
            });
          },
          error: (error: HttpErrorResponse) => {
            if (error.error.errorCode === 1) {
              this.thirdStepRegisterForm.controls.validationCode.markAsTouched();
              this.thirdStepRegisterForm.controls.validationCode.setErrors({ pattern: true });
              this.otpInput()?.runChangeDetection();
            }
          },
        })
    );
  }

  public async resendCode(): Promise<void> {
    const email: string = await this.storageService.get(StorageKeys.EmailToVerify);

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .resendVerificationCode(email, VerificationType.Registration)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => {
            void this.dialogService.success([{ key: 'resend_code_message' }]);
            this.setTimerState(true);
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
