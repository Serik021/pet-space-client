import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonImg,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonList,
  IonText,
  LoadingController,
  NavController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { AuthService } from '@auth/services/auth.service';
import { RegisterPayload } from '@auth/models/auth.model';
import { LoggerService } from '@core/logger/logger.service';
import { TranslateModule } from '@ngx-translate/core';
import { emailPattern, passwordPattern } from '@core/helpers/regexp';
import { ValidationErrorComponent } from '@shared/form/validation-error/validation-error.component';
import { FormUtils } from '@shared/form/form-utils';
import { VALIDATION_MESSAGES } from '@shared/form/validation-messages/register-form';
import { passwordMatchValidator } from '@shared/form/validators';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonButton,
    IonInput,
    IonItem,
    IonList,
    IonText,
    IonInputPasswordToggle,
    TranslateModule,
    RouterLink,
    IonImg,
    IonCheckbox,
    ValidationErrorComponent,
  ],
})
export class RegisterPage implements OnInit {
  public registerForm!: FormGroup;
  public readonly validationMessages = VALIDATION_MESSAGES;

  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private router: Router,
    private toastController: ToastController,
    private fb: FormBuilder,
    private loggerService: LoggerService,
    private navController: NavController
  ) {
    addIcons({ checkmarkOutline });
  }

  public ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.registerForm = this.fb.group(
      {
        email: [null, [Validators.required, Validators.pattern(emailPattern)]],
        password: [null, [Validators.required, Validators.pattern(passwordPattern)]],
        confirmPassword: [null, [Validators.required]],
        termsAndConditions: [false, [Validators.requiredTrue]],
      },
      { validators: passwordMatchValidator() }
    );
  }

  private async showToast(): Promise<void> {
    const toast = await this.toastController.create({
      message: 'Account has been created!',
      duration: 2500,
      position: 'bottom',
      swipeGesture: 'vertical',
      icon: 'checkmark-outline',
      cssClass: 'success-toast',
    });

    await toast.present();
  }

  public async createAccount(): Promise<void> {
    if (!this.registerForm.valid) {
      FormUtils.validateForm(this.registerForm);
      return;
    }

    const payload: RegisterPayload = this.registerForm.value;
    const loading = await this.loadingController.create();

    await loading.present();

    this.authService
      .register(payload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: () => {
          this.router.navigate(['/', 'auth', 'login']);
          this.showToast();
        },
        error: (error: HttpErrorResponse) => this.loggerService.httpFatal('Registration error: ', error),
      });
  }

  public back(): void {
    void this.navController.navigateBack(['/', 'auth', 'login']);
  }
}
