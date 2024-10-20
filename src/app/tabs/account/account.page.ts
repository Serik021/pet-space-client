import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonTitle,
  IonToolbar,
  LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { exitOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { LoggerService } from '@core/logger/logger.service';

@Component({
  selector: 'app-account',
  templateUrl: 'account.page.html',
  styleUrls: ['account.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, TranslateModule, IonImg, IonButton, IonIcon],
})
export class AccountPage {
  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private loggerService: LoggerService
  ) {
    addIcons({ exitOutline });
  }

  public async logout(): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.authService
      .logout()
      .pipe(finalize(async () => await loading.dismiss()))
      .subscribe({
        error: (error: HttpErrorResponse) => this.loggerService.httpFatal('Unable to logout: ', error),
      });
  }
}
