import { ChangeDetectionStrategy, Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonText,
  LoadingController,
  NavController,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline, closeCircle, closeCircleOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { NgOtpInputComponent, NgOtpInputModule } from 'ng-otp-input';
import { Config } from 'ng-otp-input/lib/models/config';
import { collapse } from '@shared/animations';
import { Utils } from '@core/helpers/utils';
import { EMAIL_TO_VERIFY_KEY } from '@auth/services/storage/storage-keys';
import { StorageService } from '@auth/services/storage/storage.service';
import { ModalService } from '@auth/services/modal.service';
import { ValidationCodePayload } from '@auth/pages/validation-code/validation-code.model';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { VerificationType } from '@shared/enums/verification-type.enum';

@Component({
  selector: 'app-validation-code',
  templateUrl: './validation-code.page.html',
  styleUrls: ['./validation-code.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [collapse],
  imports: [IonContent, CommonModule, IonText, TranslateModule, IonButton, NgOtpInputModule, IonIcon],
})
export class ValidationCodePage implements OnInit, ViewDidEnter {
  @ViewChild(NgOtpInputComponent, { static: false }) private ngOtpInput!: NgOtpInputComponent;

  public readonly routeAnimationDuration = 200;
  public validationCodeControl = new FormControl('');
  public message = signal('');
  public config: Config = {
    length: 6,
    allowNumbersOnly: true,
    placeholder: '_',
  };

  constructor(
    private loadingController: LoadingController,
    private navController: NavController,
    private storageService: StorageService,
    private modalService: ModalService,
    private authService: AuthService,
    private loggerService: LoggerService
  ) {
    addIcons({ closeCircleOutline, closeCircle, checkmarkOutline });
  }

  public ngOnInit(): void {
    this.validationCodeControl.valueChanges
      .pipe(
        filter(value => value?.length === this.config.length),
        take(1)
      )
      .subscribe(() => this.submitCode());
  }

  public async ionViewDidEnter(): Promise<void> {
    this.ngOtpInput.focusTo(this.ngOtpInput.getBoxId(0));
  }

  public async submitCode(): Promise<void> {
    const code = this.validationCodeControl.value;

    if (code?.length !== this.config.length) {
      this.message.set('validation_code_error_message');
      return;
    }

    const loading = await this.loadingController.create();
    await loading.present();

    const validationCodePayload: ValidationCodePayload = {
      email: await this.storageService.get(EMAIL_TO_VERIFY_KEY),
      code,
    };

    this.authService
      .verifyEmail(validationCodePayload, VerificationType.Registration)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: async () => {
          void this.storageService.remove(EMAIL_TO_VERIFY_KEY);
          void this.navController.navigateBack(['/', 'auth', 'login']);
          await Utils.delay(this.routeAnimationDuration);
          void this.modalService.success([
            { key: 'validation_code_modal_text_1' },
            { key: 'validation_code_modal_text_2' },
          ]);
        },
        error: (error: HttpErrorResponse) => {
          this.loggerService.httpFatal('Verification code error: ', error);

          if (error.status === 400) {
            this.message.set('validation_code_not_valid');
          }
        },
      });
  }

  public async resendCode(): Promise<void> {
    const email: string = await this.storageService.get(EMAIL_TO_VERIFY_KEY);

    const loading = await this.loadingController.create();
    await loading.present();

    this.authService
      .resendVerificationCode(email, VerificationType.Registration)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: () => void this.modalService.success([{ key: 'resend_code_message' }]),
        error: (error: HttpErrorResponse) => this.loggerService.httpFatal('Resend verification code error: ', error),
      });
  }
}
