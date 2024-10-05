import { Injectable } from '@angular/core';
import { createAnimation } from '@ionic/angular';
import { Animation } from '@ionic/core';

@Injectable({
  providedIn: 'root',
})
export class ModalAnimationService {
  public static enterAnimation(baseEl: HTMLElement): Animation {
    const root = baseEl.shadowRoot!;
    const backdrop = root.querySelector('ion-backdrop')!;
    const modalWrapper = root.querySelector('.modal-wrapper');

    const backdropAnimation = createAnimation().addElement(backdrop!).fromTo('opacity', '0', 'var(--backdrop-opacity)');

    const modalAnimation = createAnimation()
      .addElement(modalWrapper!)
      .keyframes([
        { offset: 0, opacity: '0', transform: 'translateY(50%)' },
        { offset: 1, opacity: '1', transform: 'translateY(0)' },
      ])
      .duration(400)
      .easing('cubic-bezier(0.36,0.66,0.04,1)');

    return createAnimation()
      .addElement(modalWrapper!)
      .easing('ease-in-out')
      .duration(400)
      .addAnimation([backdropAnimation, modalAnimation]);
  }

  public static leaveAnimation(baseEl: HTMLElement): Animation {
    const root = baseEl.shadowRoot!;
    const backdrop = root.querySelector('ion-backdrop')!;
    const modalWrapper = root.querySelector('.modal-wrapper');

    const backdropAnimation = createAnimation().addElement(backdrop!).fromTo('opacity', '0.3', '0');

    const modalAnimation = createAnimation()
      .addElement(modalWrapper!)
      .duration(300)
      .easing('cubic-bezier(0.25, 0.1, 0.25, 1)')
      .fromTo('opacity', '1', '0')
      .fromTo('transform', 'scale(1)', 'scale(0.95)');

    return createAnimation()
      .addElement(modalWrapper!)
      .easing('ease-in-out')
      .duration(300)
      .addAnimation([backdropAnimation, modalAnimation]);
  }
}
