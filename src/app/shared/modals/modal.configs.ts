import { ModalOptions } from '@ionic/core/components';
import { SuccessModalComponent } from '@shared/modals/success-modal/success-modal.component';
import { ErrorModalComponent } from '@shared/modals/error-modal/error-modal.component';
import { ModalAnimationService } from '@shared/modals/modal-animation.service';

const commonConfig: Partial<ModalOptions> = {
  enterAnimation: baseEl => ModalAnimationService.enterAnimation(baseEl),
  leaveAnimation: baseEl => ModalAnimationService.leaveAnimation(baseEl),
};

export const SUCCESS_MODAL_CONFIG = {
  component: SuccessModalComponent,
  cssClass: 'success-modal',
  ...commonConfig,
};

export const ERROR_MODAL_CONFIG = {
  component: ErrorModalComponent,
  cssClass: 'error-modal',
  ...commonConfig,
};

export interface TranslationMessage {
  key: string;
  isNotTranslationKey?: boolean;
}
