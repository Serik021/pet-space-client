import { SubscriptionDeviceType } from '@shared/enums/subscription-device-type';

export interface PushNotificationDTO {
  deviceToken: string;
  deviceType: SubscriptionDeviceType;
}
