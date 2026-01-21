import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent {
  public label = input<string>();
}
