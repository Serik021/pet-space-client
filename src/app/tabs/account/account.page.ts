import { ChangeDetectionStrategy, Component, OnDestroy, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActionSheetController, IonContent, IonToggle, LoadingController } from '@ionic/angular/standalone';
import { OverlayEventDetail } from '@ionic/core/dist/types/utils/overlays-interface';
import type { ToggleChangeEventDetail } from '@ionic/core/components';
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
import { PushNotificationService } from '@core/services/push-notification/push-notification.service';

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
    IonToggle,
    ReactiveFormsModule,
  ],
})
export class AccountPage implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private loadingController = inject(LoadingController);
  private actionSheetCtrl = inject(ActionSheetController);
  private themeService = inject(ThemeService);
  private i18nService = inject(I18nService);
  private measurementUnitService = inject(MeasurementUnitService);
  private pushNotificationService = inject(PushNotificationService);

  public selectedTheme = this.themeService.selectedThemeTitle;
  public selectedLanguage = this.i18nService.selectedLanguageTitle;
  public selectedMeasurementUnit = this.measurementUnitService.selectedMeasurementUnitTitle;
  public notificationsEnabledControl = new FormControl(false);
  private subscription = new Subscription();

  constructor() {
    addIcons({ exitOutline });
  }

  public async ngOnInit(): Promise<void> {
    await this.pushNotificationService.checkNotificationEnabledStatus();

    this.subscription.add(
      this.pushNotificationService.stateChange().subscribe(enabled => {
        this.notificationsEnabledControl.setValue(enabled);
      })
    );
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

  public async togglePushNotificationState(event: CustomEvent<ToggleChangeEventDetail>): Promise<void> {
    const shouldEnable = event.detail.checked;

    if (shouldEnable) {
      const result = await this.pushNotificationService.requestPushNotificationPermissions();

      if (result.needsSettings) {
        this.notificationsEnabledControl.setValue(false);
        this.pushNotificationService.setPermissionState(false);
        await this.pushNotificationService.showSettingsPrompt();
      } else if (!result.success) {
        this.notificationsEnabledControl.setValue(false);
        this.pushNotificationService.setPermissionState(false);
      }
    } else {
      this.notificationsEnabledControl.setValue(false);
      this.pushNotificationService.setPermissionState(false);
    }
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
