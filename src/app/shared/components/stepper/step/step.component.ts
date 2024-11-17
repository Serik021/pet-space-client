import { ChangeDetectionStrategy, Component, contentChild, input, signal, Signal, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-step',
  templateUrl: './step.component.html',
  styleUrls: ['./step.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepComponent {
  public templateRef: Signal<TemplateRef<unknown> | null> = contentChild.required(TemplateRef, { read: TemplateRef });
  public isActive = signal(false);
  public title = input<string>('');

  public setActiveState(active: boolean): void {
    this.isActive.set(active);
  }
}
