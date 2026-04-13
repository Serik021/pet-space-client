import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { ToastOptions } from '@ionic/core/dist/types/components/toast/toast-interface';
import { addIcons } from 'ionicons';
import { checkmarkDoneCircleOutline, closeCircleOutline } from 'ionicons/icons';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private toastController = inject(ToastController);

  private readonly commonConfig: ToastOptions = {
    duration: 2500,
    position: 'top',
    swipeGesture: 'vertical',
  };

  private queue: Promise<void> = Promise.resolve();

  constructor() {
    addIcons({ checkmarkDoneCircleOutline, closeCircleOutline });
  }

  public success(config: ToastOptions): Promise<void> {
    return this.enqueueToast({
      ...config,
      cssClass: 'success-toast',
      icon: 'checkmark-done-circle-outline',
    });
  }

  public error(config: ToastOptions): Promise<void> {
    return this.enqueueToast({
      ...config,
      cssClass: 'error-toast',
      icon: 'close-circle-outline',
    });
  }

  private enqueueToast(config: ToastOptions): Promise<void> {
    this.queue = this.queue.then(() => this.presentToast(config));
    return this.queue;
  }

  private async presentToast(config: ToastOptions): Promise<void> {
    const toast = await this.toastController.create({
      ...this.commonConfig,
      ...config,
    });

    await toast.present();
    await toast.onDidDismiss();
  }
}
