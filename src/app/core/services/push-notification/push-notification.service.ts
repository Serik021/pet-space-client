import { inject, Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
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
// import { LocalNotifications } from '@capacitor/local-notifications';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationService {
  private pushNotificationApiService = inject(PushNotificationApiService);
  private platform = inject(Platform);
  // private localNotifications = inject(LocalNotifications);

  public deviceToken = new BehaviorSubject<string | null>(null);
  private isInitialized = false;

  public async initPushNotifications(): Promise<void> {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (!this.platform.is('hybrid')) {
      // [Notifications] Skipped: not running on a device
      return;
    }

    const permStatus = await PushNotifications.requestPermissions();

    if (permStatus.receive !== 'granted') {
      // [Notifications] Permission not granted
      return;
    }

    await PushNotifications.register();

    // Get the device token
    await PushNotifications.addListener('registration', this.registerPush.bind(this));
    // Handle push received while app is running (foreground)
    await PushNotifications.addListener('pushNotificationReceived', this.handlePushNotification.bind(this));
    // Handle push tapped (when app is in background and user taps)
    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      this.handlePushNotificationActionPerformed.bind(this)
    );
    await PushNotifications.addListener('registrationError', this.handleError.bind(this));
  }

  private async registerPush(token: Token): Promise<void> {
    this.deviceToken.next(token.value);
    const deviceInfo = await Device.getInfo();

    this.pushNotificationApiService
      .subscribeToPushNotification({
        deviceToken: token.value,
        deviceType: this.deviceType(deviceInfo.platform),
      })
      .pipe(take(1))
      .subscribe();
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private async handlePushNotification(notification: PushNotificationSchema): Promise<void> {
    // TODO: Implement push notification action performed method
    // await this.localNotifications.schedule({
    //   notifications: [
    //     {
    //       title: notification.title ?? 'Notification',
    //       body: notification.body ?? '',
    //       id: Date.now(),
    //       extra: notification.data,
    //     },
    //   ],
    // });
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private handlePushNotificationActionPerformed(action: ActionPerformed): void {
    // TODO: Implement push notification action performed method
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private handleError(error: RegistrationError): void {
    // TODO: Implement handle error method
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
