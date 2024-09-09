import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonItem,
  IonList,
  IonText,
  LoadingController,
} from '@ionic/angular/standalone';
import { AuthService } from '@auth/services/auth.service';
import { RegisterPayload } from '@auth/models/auth.model';
import { finalize } from 'rxjs';
import { Router } from '@angular/router';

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
  ],
})
export class RegisterPage {
  public registerForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  constructor(
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    private router: Router
  ) {}

  public async createAccount(): Promise<void> {
    if (!this.registerForm.valid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const payload = this.registerForm.value as RegisterPayload;
    const loading = await this.loadingCtrl.create();

    await loading.present();

    this.authService
      .register(payload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe(() => this.router.navigate(['/', 'auth', 'login']));
  }
}
