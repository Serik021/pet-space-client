import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
  LoadingController,
  NavController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoGoogle, logoApple } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { AUTH_SESSION_KEY, AuthService } from '@auth/services/auth.service';
import { LoginPayload } from '@auth/models/auth.model';
import { AlertService } from '@core/services/alert-service';
import { AuthSession } from '@auth/models/auth-session.model';
import { StorageService } from '@auth/services/storage.service';
import { LoggerService } from '@core/logger/logger.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonImg,
    IonInput,
    IonItem,
    IonList,
    IonTitle,
    IonToolbar,
    IonText,
    RouterModule,
    ReactiveFormsModule,
    IonInputPasswordToggle,
  ],
})
export class LoginPage {
  public loginForm!: FormGroup;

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
    this.buildForm();
  }

  private buildForm(): void {
    this.loginForm = this.fb.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]],
    });
  }

  public async login(): Promise<void> {
    if (!this.loginForm.valid) {
      return;
    }

    const payload: LoginPayload = this.loginForm.value;
    const loading = await this.loadingCtrl.create();

    await loading.present();

    this.authService
      .login(payload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        next: async (authSession: AuthSession) => {
          void this.storageService.set(AUTH_SESSION_KEY, authSession);
          void this.navController.navigateRoot(['/', 'tabs', 'account']);
        },
        error: (error: Error) => {
          this.loggerService.httpFatal('Unable to login: ', error);
          this.alertService.error({ message: 'Authentication error' });
        },
      });
  }
}
