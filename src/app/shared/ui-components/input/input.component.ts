import { ChangeDetectionStrategy, Component, computed, contentChild, ElementRef, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { AsyncPipe, NgClass } from '@angular/common';
import { BaseInputComponent } from '@shared/ui-components/base-input.component';
import { v4 as uuid } from 'uuid';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
  imports: [NgClass, AsyncPipe],
})
export class InputComponent extends BaseInputComponent {
  public startSlot = contentChild('start', { read: ElementRef });
  public endSlot = contentChild('end', { read: ElementRef });

  public id = uuid();
  public readonly hasStart = computed(() => !!this.startSlot());
  public readonly hasEnd = computed(() => !!this.endSlot());
}
