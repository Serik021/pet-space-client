import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonList,
  IonText,
  LoadingController,
  NavController,
  ViewDidLeave,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoApple, logoGoogle } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { AuthService } from '@auth/services/auth.service';
import { LoginPayload } from '@auth/models/auth.model';
import { AlertService } from '@core/services/alert-service';
import { StorageService } from '@auth/services/storage/storage.service';
import { LoggerService } from '@core/logger/logger.service';
import { TranslateModule } from '@ngx-translate/core';
import { emailPattern } from '@core/helpers/regexp';
import { ValidationErrorComponent } from '@shared/form/validation-error/validation-error.component';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/login-form';
import { TogglePasswordComponent } from '@shared/components/toggle-password/toggle-password.component';
import { ServerErrorType } from '@shared/enums/server-error.enum';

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
    IonInput,
    IonItem,
    IonList,
    IonText,
    RouterLink,
    ReactiveFormsModule,
    TranslateModule,
    ValidationErrorComponent,
    TogglePasswordComponent,
  ],
})
export class LoginPage implements ViewDidLeave, OnInit, OnDestroy {
  public loginForm!: FormGroup;
  public validationMessages = VALIDATION_MESSAGES;
  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    private router: Router,
    private navController: NavController,
    private alertService: AlertService,
    private storageService: StorageService,
    private fb: FormBuilder,
    private loggerService: LoggerService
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
    this.loginForm = this.fb.group({
      email: [null, [Validators.required, Validators.pattern(emailPattern)]],
      password: [null, [Validators.required]],
    });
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
    if (!this.loginForm.valid) {
      FormUtils.validateForm(this.loginForm);
      return;
    }

    const payload: LoginPayload = this.loginForm.value;
    const loading = await this.loadingCtrl.create();

    await loading.present();

    this.authService
      .login(payload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: () => this.navController.navigateRoot(['/', 'tabs', 'account']),
        error: (error: HttpErrorResponse) => {
          this.loggerService.httpFatal('Unable to login: ', error);

          if (error.error.errorCode === ServerErrorType.EmailNotConfirmed) {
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
