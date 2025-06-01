import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonBackButton,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronBackOutline, closeCircle } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { NgOtpInputComponent, NgOtpInputModule } from 'ng-otp-input';
import { TranslateModule } from '@ngx-translate/core';
import { Config } from 'ng-otp-input/lib/models/config';
import { otpInputConfig } from '@shared/configs/otp-input.config';
import { collapse } from '@shared/animations';
import { ValidationCodePayload } from '@auth/pages/validation-code/validation-code.model';
import { FORGOT_PASSWORD_EMAIL_KEY, FORGOT_PASSWORD_VERIFICATION_CODE_KEY } from '@core/services/storage/storage-keys';
import { StorageService } from '@core/services/storage/storage.service';
import { AuthService } from '@core/services/auth/auth.service';
import { ModalService } from '@core/services/modal.service';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-forgot-password-verification',
  templateUrl: './forgot-password-verification.component.html',
  styleUrls: ['./forgot-password-verification.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [collapse],
  imports: [
    IonContent,
    IonBackButton,
    IonButton,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonIcon,
    NgOtpInputModule,
    TranslateModule,
    SvgIconComponent,
  ],
})
export class ForgotPasswordVerificationComponent implements OnInit, ViewDidEnter, OnDestroy {
  public config: Config = otpInputConfig;
  public validationCodeControl = new FormControl('');
  public message = signal('');
  private ngOtpInput = viewChild.required(NgOtpInputComponent);
  private subscription = new Subscription();

  constructor(
    private navController: NavController,
    private loadingController: LoadingController,
    private storageService: StorageService,
    private authService: AuthService,
    private modalService: ModalService
  ) {
    addIcons({ closeCircle, chevronBackOutline });
  }

  public ngOnInit(): void {
    this.submitCodeOnFirstEmit();
  }

  private submitCodeOnFirstEmit(): void {
    this.subscription.add(
      this.validationCodeControl.valueChanges
        .pipe(
          filter(value => value?.length === this.config.length),
          take(1)
        )
        .subscribe(() => this.submitCode())
    );
  }

  public async ionViewDidEnter(): Promise<void> {
    this.ngOtpInput().focusTo(this.ngOtpInput().getBoxId(0));
  }

  public async submitCode(): Promise<void> {
    const code = this.validationCodeControl.value;

    if (code?.length !== this.config.length) {
      this.message.set('forgot_password_verification_code_error_message');
      return;
    }

    const loading = await this.loadingController.create();
    await loading.present();

    const validationCodePayload: ValidationCodePayload = {
      email: await this.storageService.get(FORGOT_PASSWORD_EMAIL_KEY),
      code,
    };

    this.subscription.add(
      this.authService
        .verifyEmail(validationCodePayload, VerificationType.ForgotPassword)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: async () => {
            void this.storageService.set(FORGOT_PASSWORD_VERIFICATION_CODE_KEY, code);
            void this.navController.navigateForward(['/', 'auth', 'new-password']);
          },
          error: (error: HttpErrorResponse) => {
            if (error.status === 400) {
              this.message.set('forgot_password_validation_code_not_valid');
            }
          },
        })
    );
  }

  public async resendCode(): Promise<void> {
    const email: string = await this.storageService.get(FORGOT_PASSWORD_EMAIL_KEY);

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .resendVerificationCode(email, VerificationType.ForgotPassword)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => void this.modalService.success([{ key: 'forgot_password_verification_resend_code_message' }]),
        })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
