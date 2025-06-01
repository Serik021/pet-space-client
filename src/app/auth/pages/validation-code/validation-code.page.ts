import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonContent,
  IonIcon,
  LoadingController,
  NavController,
  ViewDidEnter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline, closeCircle, closeCircleOutline } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { NgOtpInputComponent, NgOtpInputModule } from 'ng-otp-input';
import { Config } from 'ng-otp-input/lib/models/config';
import { collapse } from '@shared/animations';
import { Utils } from '@shared/helpers/utils';
import { EMAIL_TO_VERIFY_KEY } from '@core/services/storage/storage-keys';
import { StorageService } from '@core/services/storage/storage.service';
import { ModalService } from '@core/services/modal.service';
import { ValidationCodePayload } from '@auth/pages/validation-code/validation-code.model';
import { AuthService } from '@core/services/auth/auth.service';
import { VerificationType } from '@shared/enums/verification-type.enum';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-validation-code',
  templateUrl: './validation-code.page.html',
  styleUrls: ['./validation-code.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [collapse],
  imports: [IonContent, CommonModule, TranslateModule, IonButton, NgOtpInputModule, IonIcon, SvgIconComponent],
})
export class ValidationCodePage implements OnInit, ViewDidEnter, OnDestroy {
  private ngOtpInput = viewChild.required(NgOtpInputComponent);
  private subscription = new Subscription();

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
    private authService: AuthService
  ) {
    addIcons({ closeCircleOutline, closeCircle, checkmarkOutline });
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
      this.message.set('validation_code_error_message');
      return;
    }

    const loading = await this.loadingController.create();
    await loading.present();

    const validationCodePayload: ValidationCodePayload = {
      email: await this.storageService.get(EMAIL_TO_VERIFY_KEY),
      code,
    };

    this.subscription.add(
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
            if (error.status === 400) {
              this.message.set('validation_code_not_valid');
            }
          },
        })
    );
  }

  public async resendCode(): Promise<void> {
    const email: string = await this.storageService.get(EMAIL_TO_VERIFY_KEY);

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .resendVerificationCode(email, VerificationType.Registration)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => void this.modalService.success([{ key: 'resend_code_message' }]),
        })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
