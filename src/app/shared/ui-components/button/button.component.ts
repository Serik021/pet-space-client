import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgClass } from '@angular/common';

type BtnFill = 'clear' | 'solid';

@Component({
  selector: 'app-button',
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgClass],
})
export class ButtonComponent {
  public clickEvent = output();
  public fill = input<BtnFill>('solid');
  public disabled = input(false);
}
