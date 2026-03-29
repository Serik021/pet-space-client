import { inject, Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { BehaviorSubject, from, iif, Observable, switchMap } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { Capacitor } from '@capacitor/core';
import { Device } from '@capacitor/device';
import {
  ActionPerformed,
  PushNotifications,
  PushNotificationSchema,
  RegistrationError,
  Token,
} from '@capacitor/push-notifications';
import { PushNotificationApiService } from '@core/services/push-notification/push-notification-api.service';
import { SubscriptionDeviceType } from '@shared/enums/subscription-device-type';
import { LoggerService } from '@core/logger/logger.service';
import { NativeSettings } from 'capacitor-native-settings';
import { AndroidSettings, IOSSettings } from 'capacitor-native-settings/dist/esm/definitions';
import { App } from '@capacitor/app';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { I18nService } from '@core/i18n/i18n.service';

@Injectable({ providedIn: 'root' })
export class PushNotificationService {
  private pushNotificationApiService = inject(PushNotificationApiService);
  private logger = inject(LoggerService);
  private alertController = inject(AlertController);
  private storageService = inject(StorageService);
  private i18nService = inject(I18nService);

  private notificationsEnabled = new BehaviorSubject<boolean>(false);
  private deviceToken = new BehaviorSubject<string | undefined>(undefined);
  public deviceToken$ = this.deviceToken.asObservable();

  private awaitingReturnFromSettings = false;

  constructor() {
    this.initAppStateListener();
  }

  public async checkNotificationEnabledStatus(skipStorageCheck = false): Promise<boolean> {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() === 'android') {
      return false;
    }

    try {
      const storageStatus = await this.storageService.get<boolean>(StorageKeys.PushNotifications);
      const status = await PushNotifications.checkPermissions();
      const enabled = skipStorageCheck ? status.receive === 'granted' : (storageStatus ?? status.receive === 'granted');
      this.setPermissionState(enabled, !skipStorageCheck);
      return enabled;
    } catch {
      return false;
    }
  }

  public async requestPushNotificationPermissions(): Promise<{ success: boolean; needsSettings: boolean }> {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() === 'android') {
      return { success: false, needsSettings: false };
    }

    try {
      const currentStatus = await PushNotifications.checkPermissions();

      if (currentStatus.receive === 'denied') {
        return { success: false, needsSettings: true };
      }

      const result = await PushNotifications.requestPermissions();

      if (result.receive === 'granted') {
        await this.setupListeners();

        try {
          await PushNotifications.register();
        } catch (registerError) {
          this.logger.error('Push notification registration failed. Firebase may not be configured.', registerError);
          return { success: false, needsSettings: false };
        }

        this.setPermissionState(true);

        return { success: true, needsSettings: false };
      } else {
        return { success: false, needsSettings: true };
      }
    } catch (error) {
      this.logger.error('Enable push notifications error: ', error);
      return { success: false, needsSettings: false };
    }
  }

  /**
   * Listen for app becoming active; only re-check when came back from Settings.
   */
  private initAppStateListener(): void {
    void App.addListener('appStateChange', async state => {
      if (!state.isActive || !this.awaitingReturnFromSettings) {
        return;
      }

      this.awaitingReturnFromSettings = false;
      await this.checkNotificationEnabledStatus(true);
    });
  }

  public stateChange(): Observable<boolean> {
    return this.notificationsEnabled.asObservable();
  }

  public setPermissionState(permissionState: boolean, statusVerification = false): void {
    if (permissionState === this.notificationsEnabled.value) {
      return;
    }

    this.notificationsEnabled.next(permissionState);
    void this.storageService.set(StorageKeys.PushNotifications, permissionState);

    if (statusVerification) {
      return;
    }

    from(Device.getInfo())
      .pipe(
        switchMap(deviceInfo =>
          this.deviceToken.pipe(
            filter(token => token !== undefined),
            take(1),
            switchMap(token =>
              iif(
                () => permissionState,
                this.pushNotificationApiService.subscribeToPushNotifications({
                  deviceToken: token,
                  deviceType: this.deviceType(deviceInfo.platform),
                }),
                this.pushNotificationApiService.unsubscribeFromPushNotifications(token)
              )
            )
          )
        )
      )
      .subscribe();
  }

  public async showSettingsPrompt(): Promise<void> {
    const alert = await this.alertController.create({
      header: this.i18nService.instant('settings:enable_notifications_prompt_title'),
      message: this.i18nService.instant('settings:enable_notifications_prompt_text'),
      buttons: [
        {
          text: this.i18nService.instant('settings:enable_notifications_prompt_cancel_btn'),
          role: 'cancel',
        },
        {
          text: this.i18nService.instant('settings:enable_notifications_prompt_open_settings_btn'),
          handler: () => {
            this.awaitingReturnFromSettings = true;

            NativeSettings.open({
              optionAndroid: AndroidSettings.AppNotification,
              optionIOS: IOSSettings.AppNotification,
            });
          },
        },
      ],
    });

    await alert.present();
  }

  private async registerPush(token: Token): Promise<void> {
    this.deviceToken.next(token.value);
  }

  private async setupListeners(): Promise<void> {
    // Get the device token
    await PushNotifications.addListener('registration', this.registerPush.bind(this));

    // Handle push received while app is running (foreground)
    await PushNotifications.addListener('pushNotificationReceived', this.handlePushNotification.bind(this));

    // Handle push tapped (when app is in background and user taps)
    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      this.handlePushNotificationActionPerformed.bind(this)
    );

    // Handle registration error
    await PushNotifications.addListener('registrationError', this.handleError.bind(this));
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private async handlePushNotification(notification: PushNotificationSchema): Promise<void> {
    // TODO: Implement push notification action performed method
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private handlePushNotificationActionPerformed(action: ActionPerformed): void {
    // TODO: Implement push notification action performed method
  }

  private handleError(error: RegistrationError): void {
    this.logger.error('Push notification registration error:', error);
  }

  private deviceType(platform: string): SubscriptionDeviceType {
    switch (platform) {
      case 'ios':
        return SubscriptionDeviceType.IOS;
      case 'android':
        return SubscriptionDeviceType.Android;
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }
}
