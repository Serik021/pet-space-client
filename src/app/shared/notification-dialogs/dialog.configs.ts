import { ModalOptions } from '@ionic/core/components';
import { SuccessDialogComponent } from '@shared/notification-dialogs/success-dialog/success-dialog.component';
import { ErrorDialogComponent } from '@shared/notification-dialogs/error-dialog/error-dialog.component';
import { DialogAnimationService } from '@shared/notification-dialogs/dialog-animation.service';

const commonConfig: Partial<ModalOptions> = {
  enterAnimation: baseEl => DialogAnimationService.enterAnimation(baseEl),
  leaveAnimation: baseEl => DialogAnimationService.leaveAnimation(baseEl),
};

export const SUCCESS_MODAL_CONFIG = {
  component: SuccessDialogComponent,
  cssClass: 'success-dialog',
  ...commonConfig,
};

export const ERROR_MODAL_CONFIG = {
  component: ErrorDialogComponent,
  cssClass: 'error-dialog',
  ...commonConfig,
};

export interface TranslationMessage {
  key: string;
  isNotTranslationKey?: boolean;
}
