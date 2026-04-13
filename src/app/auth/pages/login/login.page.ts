import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AbstractControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { SlicePipe, UpperCasePipe } from '@angular/common';
import { IonContent, LoadingController, NavController, ViewDidLeave } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoApple, logoGoogle } from 'ionicons/icons';
import { finalize, Subscription, switchMap } from 'rxjs';
import { AuthService } from '@core/services/auth/auth.service';
import { LoginPayload } from '@auth/models/auth.model';
import { TranslateModule } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@auth/shared/validation-messages';
import { ServerErrorType } from '@shared/enums/server-error.enum';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { StorageService } from '@core/services/storage/storage.service';
import { LoginControls } from '@auth/pages/login/login.controls';
import { UserService } from '@core/services/user/user.service';
import { User } from '@tabs/account/models/user';
import { PushNotificationService } from '@core/services/push-notification/push-notification.service';
import { SvgIconComponent } from 'angular-svg-icon';
import { ThemeService } from '@core/services/theme.service';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { TogglePasswordComponent } from '@shared/ui-components/toggle-password/toggle-password.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { I18nService } from '@core/i18n/i18n.service';
import { LoggerService } from '@core/logger/logger.service';
import { AlertService } from '@core/services/alert-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    IonContent,
    RouterLink,
    ReactiveFormsModule,
    TranslateModule,
    TogglePasswordComponent,
    InputComponent,
    ValidationErrorDirective,
    SvgIconComponent,
    ButtonComponent,
    UpperCasePipe,
    SlicePipe,
  ],
})
export class LoginPage implements ViewDidLeave, OnInit, OnDestroy {
  private authService = inject(AuthService);
  private loadingController = inject(LoadingController);
  private navController = inject(NavController);
  private storageService = inject(StorageService);
  private userService = inject(UserService);
  private pushNotificationService = inject(PushNotificationService);
  private themeService = inject(ThemeService);
  private i18nService = inject(I18nService);
  private logger = inject(LoggerService);
  private alertService = inject(AlertService);

  public loginForm!: FormGroup<LoginControls>;
  public validationMessages = VALIDATION_MESSAGES;
  private subscription = new Subscription();
  public darkMode = toSignal(this.themeService.darkMode$);
  public languageTitle = this.i18nService.selectedLanguageTitle;

  constructor() {
    addIcons({ logoGoogle, logoApple });
  }

  public ionViewDidLeave(): void {
    FormUtils.clearFormErrors(this.loginForm);
  }

  public ngOnInit(): void {
    this.buildForm();
    this.resetAuthErrorOnInputChange();
  }

  private buildForm(): void {
    this.loginForm = FormUtils.buildForm(LoginControls);
  }

  private resetAuthErrorOnInputChange(): void {
    this.subscription.add(
      this.loginForm?.valueChanges.pipe().subscribe(() => {
        const emailErrors = Object.keys(this.emailControl?.errors ?? []);
        const passwordErrors = Object.keys(this.passwordControl?.errors ?? []);
        const uniqueErrors = new Set([...emailErrors, ...passwordErrors]);

        if (uniqueErrors.size === 1 && uniqueErrors.has('authError')) {
          this.emailControl?.setErrors(null);
          this.passwordControl?.setErrors(null);
        }
      })
    );
  }

  public get emailControl(): AbstractControl | null {
    return this.loginForm.controls.email;
  }

  public get passwordControl(): AbstractControl | null {
    return this.loginForm.controls.password;
  }

  public async login(): Promise<void> {
    FormUtils.validateForm(this.loginForm);

    if (!this.loginForm.valid) {
      return;
    }

    const payload: LoginPayload = this.loginForm.getRawValue();
    const loading = await this.loadingController.create();

    await loading.present();

    this.subscription.add(
      this.authService
        .login(payload)
        .pipe(
          switchMap(() => this.userService.getUserProfile()),
          finalize(async () => await loading.dismiss())
        )
        .subscribe({
          next: async (user: User) => {
            user.firstName
              ? void this.navController.navigateRoot(['/', 'home'])
              : void this.navController.navigateRoot(['/', 'account', 'create-profile'], {
                  state: { email: user.email },
                });

            try {
              await this.pushNotificationService.requestPushNotificationPermissions();
            } catch (error) {
              this.logger.error('Error requesting push notification permissions', error);
            }
          },
          error: (error: HttpErrorResponse) => {
            if (error.error.errorCode === ServerErrorType.EmailNotConfirmed) {
              this.storageService.set(StorageKeys.EmailToVerify, payload.email);
              this.navController.navigateRoot(['/', 'auth', 'register'], {
                animated: true,
                animationDirection: 'forward',
                state: { step: 3 },
              });
              return;
            }

            if (error?.error?.metadata?.message === 'Incorrect credentials!') {
              this.emailControl?.setErrors({ authError: true }, { emitEvent: false });
              this.passwordControl?.setErrors({ authError: true });
              return;
            }

            this.alertService.error({ message: this.i18nService.instant('internal_server_error') });
          },
        })
    );
  }

  public presentLanguageOptions(): void {
    void this.i18nService.presentLanguageOptions();
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
