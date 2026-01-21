import { ChangeDetectionStrategy, Component, OnDestroy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ActionSheetController, IonContent, LoadingController } from '@ionic/angular/standalone';
import { OverlayEventDetail } from '@ionic/core/dist/types/utils/overlays-interface';
import { addIcons } from 'ionicons';
import { exitOutline } from 'ionicons/icons';
import { finalize, Subscription } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@core/services/auth/auth.service';
import { Theme, ThemeTitle } from '@shared/enums/theme.enum';
import { ThemeService } from '@core/services/theme.service';
import { I18nService } from '@core/i18n/i18n.service';
import { SvgIconComponent } from 'angular-svg-icon';
import { MeasurementUnit, MeasurementUnitTitle } from '@shared/enums/measurements-unit.enum';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';
import { HeaderComponent } from '@shared/layout/header/header.component';
import { ListOptionComponent } from '@shared/ui-components/list/list-option/list-option.component';
import { ListComponent } from '@shared/ui-components/list/list.component';
import { ListOptionBaseComponent } from '@shared/ui-components/list/list-option-base/list-option-base.component';
import { NavBarComponent } from '@shared/layout/nav-bar/nav-bar.component';

interface ThemePayload {
  theme: Theme;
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
    IonContent,
    TranslateModule,
    RouterLink,
    SvgIconComponent,
    HeaderComponent,
    ListOptionComponent,
    ListComponent,
    ListOptionBaseComponent,
    NavBarComponent,
  ],
})
export class AccountPage implements OnDestroy {
  private authService = inject(AuthService);
  private loadingController = inject(LoadingController);
  private actionSheetCtrl = inject(ActionSheetController);
  private themeService = inject(ThemeService);
  private i18nService = inject(I18nService);
  private measurementUnitService = inject(MeasurementUnitService);

  public selectedTheme = this.themeService.selectedThemeTitle;
  public selectedLanguage = this.i18nService.selectedLanguageTitle;
  public selectedMeasurementUnit = this.measurementUnitService.selectedMeasurementUnitTitle;
  private subscription = new Subscription();

  constructor() {
    addIcons({ exitOutline });
  }

  public async logout(): Promise<void> {
    const loading = await this.loadingController.create();
    await loading.present();

    this.subscription.add(
      this.authService
        .logout()
        .pipe(finalize(async () => await loading.dismiss()))
        .subscribe()
    );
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
    void this.i18nService.presentLanguageOptions();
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

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
