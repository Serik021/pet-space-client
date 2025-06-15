import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { VALIDATION_MESSAGES } from '@auth/pages/forgot-password/forgot-password-form';
import { FormUtils } from '@shared/form/form-utils';
import { AuthService } from '@core/services/auth/auth.service';
import { EMAIL_TO_VERIFY_KEY, FORGOT_PASSWORD_EMAIL_KEY } from '@core/services/storage/storage-keys';
import { StorageService } from '@core/services/storage/storage.service';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { ServerErrorType } from '@shared/enums/server-error.enum';
import { ForgotPasswordControls } from '@auth/pages/forgot-password/forgot-password.controls';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonContent,
    IonBackButton,
    IonButton,
    TranslateModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    FormsModule,
    ReactiveFormsModule,
    InputComponent,
    ValidationErrorDirective,
    SvgIconComponent,
  ],
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
  private navController = inject(NavController);
  private loadingController = inject(LoadingController);
  private authService = inject(AuthService);
  private storageService = inject(StorageService);

  public forgotPasswordForm!: FormGroup<ForgotPasswordControls>;
  public readonly validationMessages = VALIDATION_MESSAGES;
  private subscription = new Subscription();

  constructor() {
    addIcons({ chevronBackOutline });
  }

  public ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.forgotPasswordForm = FormUtils.buildForm(ForgotPasswordControls);
  }

  public async send(): Promise<void> {
    FormUtils.validateForm(this.forgotPasswordForm);

    if (!this.forgotPasswordForm.valid) {
      return;
    }

    const email = this.forgotPasswordForm.controls.email.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.subscription.add(
      this.authService
        .forgotPassword(email)
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe({
          next: () => {
            this.storageService.set(FORGOT_PASSWORD_EMAIL_KEY, email);
            void this.navController.navigateForward(['/', 'auth', 'forgot-password-verification']);
          },
          error: (error: HttpErrorResponse) => {
            if (error.error.errorCode === ServerErrorType.EmailNotConfirmed) {
              this.storageService.set(EMAIL_TO_VERIFY_KEY, email);
              this.navController.navigateForward(['/', 'auth', 'validation-code']);
              return;
            }

            if (error.status === 400) {
              this.forgotPasswordForm.controls.email.setErrors({ doesNotExist: true });
            }
          },
        })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
