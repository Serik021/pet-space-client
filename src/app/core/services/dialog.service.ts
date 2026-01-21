import { Injectable, inject } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import {
  ERROR_MODAL_CONFIG,
  SUCCESS_MODAL_CONFIG,
  TranslationMessage,
} from '@shared/notification-dialogs/dialog.configs';
import { Utils } from '@shared/helpers/utils';

@Injectable({ providedIn: 'root' })
export class DialogService {
  private modalController = inject(ModalController);

  private readonly MODAL_DISPLAY_TiME = 2500;

  public async success(messages: TranslationMessage[], displayTime?: number): Promise<void> {
    const modal = await this.modalController.create({
      ...SUCCESS_MODAL_CONFIG,
      componentProps: {
        messages,
      },
    });

    await modal.present();
    void Utils.delay(displayTime ?? this.MODAL_DISPLAY_TiME, () => modal.dismiss());
  }

  public async error(messages: TranslationMessage[], displayTime?: number): Promise<void> {
    const modal = await this.modalController.create({
      ...ERROR_MODAL_CONFIG,
      componentProps: {
        messages,
      },
    });

    await modal.present();
    void Utils.delay(displayTime ?? this.MODAL_DISPLAY_TiME, () => modal.dismiss());
  }
}
