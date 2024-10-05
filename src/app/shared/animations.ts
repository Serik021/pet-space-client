import { animate, state, style, transition, trigger } from '@angular/animations';

export const collapse = trigger('collapse', [
  state(
    'hidden',
    style({
      height: 0,
      opacity: 0,
      transform: 'translateY(-5px)',
    })
  ),
  state(
    'visible',
    style({
      height: '*',
      opacity: 1,
      transform: 'translateY(0)',
    })
  ),
  transition('hidden => visible', [animate('200ms ease-in')]),
  transition('visible => hidden', [animate('200ms ease-out')]),
]);
