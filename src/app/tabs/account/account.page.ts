import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import {
  ActionSheetController,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonTitle,
  IonToolbar,
  LoadingController,
} from '@ionic/angular/standalone';
import { OverlayEventDetail } from '@ionic/core/dist/types/utils/overlays-interface';
import { addIcons } from 'ionicons';
import { exitOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@core/services/auth/auth.service';
import { LoggerService } from '@core/logger/logger.service';
import { Theme, ThemeTitle } from '@shared/enums/theme.enum';
import { ThemeService } from '@core/services/theme.service';
import { Language, LanguageTitle } from '@core/i18n/language.enum';
import { I18nService } from '@core/i18n/i18n.service';
import { SvgIconComponent } from 'angular-svg-icon';
import { MeasurementUnit, MeasurementUnitTitle } from '@shared/enums/measurements-unit.enum';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';

interface ThemePayload {
  theme: Theme;
}

interface LanguagePayload {
  language: Language;
}

interface MeasurementUnitPayload {
  measurementUnit: MeasurementUnit;
}

@Component({
  selector: 'app-account',
  templateUrl: 'account.page.html',
  styleUrls: ['account.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    TranslateModule,
    IonImg,
    IonButton,
    IonIcon,
    RouterLink,
    SvgIconComponent,
  ],
})
export class AccountPage {
  public selectedTheme = this.themeService.selectedThemeTitle;
  public selectedLanguage = this.i18nService.selectedLanguageTitle;
  public selectedMeasurementUnit = this.measurementUnitService.selectedMeasurementUnitTitle;

  constructor(
    private authService: AuthService,
    private loadingController: LoadingController,
    private logger: LoggerService,
    private actionSheetCtrl: ActionSheetController,
    private themeService: ThemeService,
    private i18nService: I18nService,
    private measurementUnitService: MeasurementUnitService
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
        error: (error: HttpErrorResponse) => this.logger.httpFatal('Unable to logout: ', error),
      });
  }

  public async presentThemeOptions(): Promise<void> {
    const actionSheet = await this.actionSheetCtrl.create({
      header: this.i18nService.instant('settings_theme_title'),
      buttons: [
        {
          text: this.i18nService.instant(ThemeTitle[Theme.Light]),
          data: {
            theme: Theme.Light,
          },
        },
        {
          text: this.i18nService.instant(ThemeTitle[Theme.Dark]),
          data: {
            theme: Theme.Dark,
          },
        },
        {
          text: this.i18nService.instant(ThemeTitle[Theme.System]),
          data: {
            theme: Theme.System,
          },
        },
      ],
    });

    await actionSheet.present();

    void actionSheet.onDidDismiss().then(({ data }: OverlayEventDetail<ThemePayload>) => {
      if (data) {
        this.themeService.setTheme(data.theme);
      }
    });
  }

  public async presentLanguageOptions(): Promise<void> {
    const actionSheet = await this.actionSheetCtrl.create({
      header: this.i18nService.instant('settings_language_title'),
      buttons: [
        {
          text: this.i18nService.instant(LanguageTitle[Language.en]),
          data: {
            language: Language.en,
          },
        },
        {
          text: this.i18nService.instant(LanguageTitle[Language.uk]),
          data: {
            language: Language.uk,
          },
        },
      ],
    });

    await actionSheet.present();

    void actionSheet.onDidDismiss().then(({ data }: OverlayEventDetail<LanguagePayload>) => {
      if (data) {
        this.i18nService.use(data.language);
      }
    });
  }

  public async presentMeasurementUnitOptions(): Promise<void> {
    const actionSheet = await this.actionSheetCtrl.create({
      header: this.i18nService.instant('settings_measurement_title'),
      buttons: [
        {
          text: this.i18nService.instant(MeasurementUnitTitle[MeasurementUnit.Kg]),
          data: {
            measurementUnit: MeasurementUnit.Kg,
          },
        },
        {
          text: this.i18nService.instant(MeasurementUnitTitle[MeasurementUnit.Lb]),
          data: {
            measurementUnit: MeasurementUnit.Lb,
          },
        },
      ],
    });

    await actionSheet.present();

    void actionSheet.onDidDismiss().then(({ data }: OverlayEventDetail<MeasurementUnitPayload>) => {
      if (data) {
        this.measurementUnitService.measurementUnit.set(data.measurementUnit);
      }
    });
  }
}
