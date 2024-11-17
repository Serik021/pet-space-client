import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonText,
  LoadingController,
  NavController,
  ViewDidLeave,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoApple, logoGoogle } from 'ionicons/icons';
import { finalize, Subscription, switchMap } from 'rxjs';
import { AuthService } from '@auth/services/auth/auth.service';
import { LoginPayload } from '@auth/models/auth.model';
import { LoggerService } from '@core/logger/logger.service';
import { TranslateModule } from '@ngx-translate/core';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/login-form';
import { TogglePasswordComponent } from '@shared/components/toggle-password/toggle-password.component';
import { ServerErrorType } from '@shared/enums/server-error.enum';
import { InputComponent } from '@shared/components/input/input.component';
import { ValidationErrorDirective } from '@shared/directives/validation-error.directive';
import { EMAIL_TO_VERIFY_KEY } from '@auth/services/storage/storage-keys';
import { StorageService } from '@auth/services/storage/storage.service';
import { LoginControls } from '@auth/form-controls/login.controls';
import { UserService } from '@tabs/account/services/user/user.service';
import { User } from '@tabs/account/models/user';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonContent,
    IonIcon,
    IonText,
    RouterLink,
    ReactiveFormsModule,
    TranslateModule,
    TogglePasswordComponent,
    InputComponent,
    ValidationErrorDirective,
  ],
})
export class LoginPage implements ViewDidLeave, OnInit, OnDestroy {
  public loginForm!: FormGroup;
  public validationMessages = VALIDATION_MESSAGES;
  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private navController: NavController,
    private logger: LoggerService,
    private storageService: StorageService,
    private userService: UserService
  ) {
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
    this.subscriptions.add(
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
    return this.loginForm.get('email');
  }

  public get passwordControl(): AbstractControl | null {
    return this.loginForm.get('password');
  }

  public async login(): Promise<void> {
    FormUtils.validateForm(this.loginForm);

    if (!this.loginForm.valid) {
      return;
    }

    const payload: LoginPayload = this.loginForm.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.authService
      .login(payload)
      .pipe(
        switchMap(() => this.userService.getUserProfile()),
        finalize(async () => await loading.dismiss())
      )
      .subscribe({
        next: (user: User) => {
          user.firstName
            ? this.navController.navigateRoot(['/', 'tabs', 'pet'])
            : this.navController.navigateRoot(['/', 'tabs', 'account', 'create-profile'], {
                state: { email: user.email },
              });
        },
        error: (error: HttpErrorResponse) => {
          this.logger.httpFatal('Unable to login: ', error);

          if (error.error.errorCode === ServerErrorType.EmailNotConfirmed) {
            this.storageService.set(EMAIL_TO_VERIFY_KEY, payload.email);
            this.navController.navigateForward(['/', 'auth', 'validation-code']);
            return;
          }

          if (error?.error?.metadata?.message === 'Incorrect credentials!') {
            this.emailControl?.setErrors({ authError: true }, { emitEvent: false });
            this.passwordControl?.setErrors({ authError: true });
          }
        },
      });
  }

  public ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
