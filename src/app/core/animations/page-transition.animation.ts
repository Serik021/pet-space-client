import { createAnimation, Animation } from '@ionic/angular';

export interface IonicAnimationOpts {
  enteringEl: HTMLElement;
  leavingEl?: HTMLElement;
  direction?: 'forward' | 'back';
}

export const customPageTransition = (_: HTMLElement, opts: IonicAnimationOpts): Animation => {
  const enteringEl = opts.enteringEl;
  const leavingEl = opts.leavingEl;
  const isBack = opts.direction === 'back';

  const DURATION = 520;
  const EASING = 'cubic-bezier(0.36, 0.66, 0.04, 1)';

  const rootAnimation = createAnimation()
    .duration(DURATION)
    .easing(EASING)
    .onFinish(step => {
      if (isBack && leavingEl && step === 1) {
        requestAnimationFrame(() => {
          leavingEl.style.display = 'none';
        });
      }
    });

  if (enteringEl) {
    enteringEl.classList.remove('ion-page-invisible');
    enteringEl.style.display = '';

    const offset = isBack ? '-15%' : '100%';

    const enteringAnimation = createAnimation()
      .addElement(enteringEl)
      .beforeStyles({
        'z-index': isBack ? '1' : '10',
      })
      .afterClearStyles(['transform', 'z-index'])
      .fromTo('transform', `translateX(${offset})`, 'translateX(0)');

    rootAnimation.addAnimation(enteringAnimation);
  }

  if (leavingEl) {
    const offset = isBack ? '100%' : '-15%';

    const leavingAnimation = createAnimation()
      .addElement(leavingEl)
      .beforeStyles({
        'z-index': isBack ? '10' : '1',
        opacity: '1',
        'pointer-events': 'auto',
      })
      .afterClearStyles(['transform', 'z-index', 'opacity', 'pointer-events'])
      .fromTo('transform', 'translateX(0)', `translateX(${offset})`);

    rootAnimation.addAnimation(leavingAnimation);
  }

  return rootAnimation;
};
