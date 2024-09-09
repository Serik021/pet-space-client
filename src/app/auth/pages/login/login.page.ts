import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoGoogle, logoApple } from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { LoginPayload } from '@auth/models/auth.model';
import { finalize } from 'rxjs';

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
  public loginForm = new FormGroup({
    email: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  });

  constructor(
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    private router: Router
  ) {
    addIcons({ logoGoogle, logoApple });
  }

  public async login(): Promise<void> {
    if (!this.loginForm.valid) {
      return;
    }

    const payload = this.loginForm.value as LoginPayload;
    const loading = await this.loadingCtrl.create();

    await loading.present();

    this.authService
      .login(payload)
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe(() => {
        this.router.navigate(['/', 'tabs', 'account']);
      });
  }
}
