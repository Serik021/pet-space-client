import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { ToastOptions } from '@ionic/core/dist/types/components/toast/toast-interface';
import { addIcons } from 'ionicons';
import { checkmarkDoneCircleOutline, closeCircleOutline } from 'ionicons/icons';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private toastController = inject(ToastController);

  private commonConfig: ToastOptions = {
    duration: 2500,
    position: 'bottom',
    swipeGesture: 'vertical',
  };

  constructor() {
    addIcons({ checkmarkDoneCircleOutline, closeCircleOutline });
  }

  public async success(config: ToastOptions): Promise<void> {
    const toast = await this.toastController.create({
      ...this.commonConfig,
      icon: 'checkmark-done-circle-outline',
      cssClass: 'success-toast',
      ...config,
    });

    await toast.present();
  }

  public async error(config: ToastOptions): Promise<void> {
    const toast = await this.toastController.create({
      ...this.commonConfig,
      icon: 'close-circle-outline',
      cssClass: 'error-toast',
      ...config,
    });

    await toast.present();
  }
}
