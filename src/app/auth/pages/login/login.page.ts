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
import { LoginPayload, ExternalAuthDto, ExternalProvider } from '@auth/models/auth.model';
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
import { SocialLogin } from '@capgo/capacitor-social-login';
import { environment } from '@environment';
import { PlatformService } from '@core/services/platform.service';
import { Capacitor } from '@capacitor/core';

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
  private platformService = inject(PlatformService);

  private socialLoginInitialized = false;

  public isApple = this.platformService.isApplePlatform();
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
    void this.handleGoogleWebRedirectCallback();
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

  private async loginSuccessHandler(user: User): Promise<void> {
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
          next: user => this.loginSuccessHandler(user),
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

  public async loginWithGoogle(): Promise<void> {
    try {
      await this.initializeSocialLogin();

      this.logger.log('Attempting Google login with webClientId: ' + environment.googleClientIds.web);

      const googleLogin = await SocialLogin.login({
        provider: 'google',
        options: Capacitor.isNativePlatform() ? {} : { scopes: ['email', 'profile'] },
      });

      const idToken = 'idToken' in googleLogin.result ? googleLogin.result.idToken : null;

      if (!idToken) {
        void this.alertService.error({ message: this.i18nService.instant('externalSignIn::google-token-error') });
        return;
      }

      await this.handleExternalLogin(idToken, ExternalProvider.Google);
    } catch (error) {
      if (this.isSocialLoginCancelledError(error)) {
        this.logger.warn('Google Sign-In has been cancelled by the user');
        return;
      }

      this.logger.error('Google login error:', error);
      void this.alertService.error({ message: this.resolveGoogleLoginErrorMessage(error) });
    }
  }

  private extractSocialLoginErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    if (typeof error === 'object' && error && 'message' in error) {
      const message = (error as { message?: unknown }).message;
      return typeof message === 'string' ? message : '';
    }

    return '';
  }

  private resolveAppleLoginErrorMessage(error: unknown): string {
    const errorMessage = this.extractSocialLoginErrorMessage(error);
    const normalizedMessage = errorMessage.toLowerCase();

    if (normalizedMessage.includes('canceled')) {
      return this.i18nService.instant('externalSignIn::apple-sign-in-cancelled');
    }

    if (normalizedMessage.includes('not available')) {
      return this.i18nService.instant('externalSignIn::apple-platform-error');
    }

    if (normalizedMessage.includes('failed') || normalizedMessage.includes('not handled')) {
      return this.i18nService.instant('externalSignIn::apple-configuration-error');
    }

    return errorMessage || this.i18nService.instant('internal_server_error');
  }

  private resolveGoogleLoginErrorMessage(error: unknown): string {
    const errorMessage = this.extractSocialLoginErrorMessage(error);
    const normalizedMessage = errorMessage.toLowerCase();

    if (normalizedMessage.includes('popup')) {
      return this.i18nService.instant('externalSignIn::google-popup-blocked');
    }

    if (normalizedMessage.includes('cancelled') || normalizedMessage.includes('canceled')) {
      return this.i18nService.instant('externalSignIn::google-sign-in-canceled');
    }

    if (normalizedMessage.includes('cannot use scopes')) {
      return this.i18nService.instant('externalSignIn::google-configuration-error');
    }

    if (normalizedMessage.includes('cannot find provider') || normalizedMessage.includes('was not initialized')) {
      return this.i18nService.instant('externalSignIn::google-provider-error');
    }

    if (normalizedMessage.includes('no credentials')) {
      return this.i18nService.instant('externalSignIn::google-credentials-error');
    }

    return errorMessage || this.i18nService.instant('internal_server_error');
  }

  private async initializeSocialLogin(): Promise<void> {
    if (this.socialLoginInitialized) {
      return;
    }

    const isWeb = this.platformService.isWeb();
    const appUrl = this.platformService.getWindow()?.location.origin;
    const appleConfig = this.isApple ? { clientId: environment.appleClientIds.ios } : undefined;

    this.logger.log(`Initializing Social Login. Platform - isWeb: ${isWeb}, appUrl: ${appUrl}`);

    await SocialLogin.initialize({
      google: {
        iOSClientId: environment.googleClientIds.ios,
        iOSServerClientId: environment.googleClientIds.web || environment.googleClientIds.ios,
        webClientId: environment.googleClientIds.web,
        redirectUrl: isWeb ? `${appUrl}/auth/login` : undefined,
        mode: 'online',
      },
      apple: appleConfig,
    });

    this.logger.log('Social Login initialized successfully');
    this.socialLoginInitialized = true;
  }

  private async handleExternalLogin(idToken: string, provider: ExternalProvider): Promise<void> {
    const externalAuth: ExternalAuthDto = {
      externalProvider: provider,
      idToken,
    };

    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .externalLogin(externalAuth)
        .pipe(
          switchMap(() => this.userService.getUserProfile()),
          finalize(async () => await loading.dismiss())
        )
        .subscribe({
          next: user => this.loginSuccessHandler(user),
          error: (error: HttpErrorResponse) => {
            this.logger.error('External login error', error);
            this.alertService.error({ message: this.resolveExternalAuthErrorMessage(error) });
          },
        })
    );
  }

  private resolveExternalAuthErrorMessage(error: HttpErrorResponse): string {
    return (
      error?.error?.metadata?.message || error?.error?.message || this.i18nService.instant('internal_server_error')
    );
  }

  private isSocialLoginCancelledError(error: unknown): boolean {
    const normalizedMessage = this.extractSocialLoginErrorMessage(error).toLowerCase();

    return normalizedMessage.includes('cancelled') || normalizedMessage.includes('canceled');
  }

  private async handleGoogleWebRedirectCallback(): Promise<void> {
    const isWeb = this.platformService.isWeb();
    const window = this.platformService.getWindow();
    const document = this.platformService.getDocument();

    if (!isWeb || !window?.location.hash) {
      return;
    }

    const redirectResult = await SocialLogin.handleRedirectCallback();

    if (!redirectResult || redirectResult.provider !== 'google' || redirectResult.result.responseType !== 'online') {
      return;
    }

    const idToken = redirectResult.result.idToken;

    if (!idToken) {
      void this.alertService.error({ message: this.i18nService.instant('externalSignIn::google-token-error') });
      return;
    }

    window?.history.replaceState({}, document.title, window?.location.pathname + window.location.search);
    await this.handleExternalLogin(idToken, ExternalProvider.Google);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  public async loginWithApple(): Promise<void> {
    try {
      if (!this.platformService.isApplePlatform()) {
        void this.alertService.error({ message: this.i18nService.instant('externalSignIn::apple-platform-error') });
        return;
      }

      const clientId = environment.appleClientIds.ios;

      if (!clientId) {
        void this.alertService.error({ message: this.i18nService.instant('externalSignIn::apple-client-id-error') });
        return;
      }

      await this.initializeSocialLogin();

      const appleLogin = await SocialLogin.login({
        provider: 'apple',
        options: {
          scopes: ['email', 'name'],
        },
      });

      const idToken = appleLogin.result.idToken;

      if (!idToken) {
        void this.alertService.error({ message: this.i18nService.instant('externalSignIn::apple-token-error') });
        return;
      }

      await this.handleExternalLogin(idToken, ExternalProvider.Apple);
    } catch (error) {
      if (this.isSocialLoginCancelledError(error)) {
        this.logger.warn('Apple Sign-In has been cancelled by the user');
        return;
      }

      this.logger.error('Apple login error', error);
      void this.alertService.error({ message: this.resolveAppleLoginErrorMessage(error) });
    }
  }
}
