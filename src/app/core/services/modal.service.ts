import { Injectable, inject, Type } from '@angular/core';
import { ModalController, ModalOptions } from '@ionic/angular/standalone';

@Injectable({ providedIn: 'root' })
export class ModalService {
  private modalCtrl = inject(ModalController);

  public async open<TComponent>(options: ModalOptions & { component: Type<TComponent> }): Promise<HTMLIonModalElement> {
    const modal = await this.modalCtrl.create({
      backdropDismiss: true,
      showBackdrop: true,
      initialBreakpoint: 1,
      breakpoints: [0, 1],
      ...options,
    });

    await modal.present();
    return modal;
  }

  public async close<TData>(data?: TData): Promise<boolean> {
    return this.modalCtrl.dismiss(data);
  }

  public async openAndWait<TComponent, TResult>(
    options: ModalOptions & { component: Type<TComponent> }
  ): Promise<TResult | undefined> {
    const modal = await this.open(options);
    const result = await modal.onWillDismiss<TResult>();
    return result.data ?? undefined;
  }
}
