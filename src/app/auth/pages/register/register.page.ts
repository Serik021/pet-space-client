import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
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
  ],
})
export class RegisterPage {
  public registerForm!: FormGroup;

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
    this.buildForm();
  }

  private buildForm(): void {
    this.registerForm = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]],
      confirmPassword: [null, [Validators.required]],
    });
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
      this.registerForm.markAllAsTouched();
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
        error: (error: Error) => this.loggerService.httpFatal('Registration error: ', error),
      });
  }

  public back(): void {
    void this.navController.navigateBack(['/', 'auth', 'login']);
  }
}
