import { CanDeactivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { I18nService } from '@core/i18n/i18n.service';

// Interface that components must implement to use this guard
export interface CanComponentDeactivate {
  hasUnsavedChanges(): boolean;
}

export const SafeLeaveGuard: CanDeactivateFn<CanComponentDeactivate> = async component => {
  const alertController = inject(AlertController);
  const i18nService = inject(I18nService);

  if (!component.hasUnsavedChanges) {
    throw new Error(`hasUnsavedChanges() method is not implemented in ${component.constructor.name}`);
  }

  if (!component.hasUnsavedChanges()) {
    return true;
  }

  const alert = await alertController.create({
    header: i18nService.instant('leave_guard_header'),
    message: i18nService.instant('leave_guard_message'),
    buttons: [
      {
        text: i18nService.instant('leave_guard_cancel_btn'),
        role: 'cancel',
        handler: () => {
          return false;
        },
      },
      {
        text: i18nService.instant('leave_guard_confirm_btn'),
        role: 'destructive',
        handler: () => {
          return true;
        },
      },
    ],
  });

  await alert.present();

  const result = await alert.onDidDismiss();
  return result.role !== 'cancel';
};
