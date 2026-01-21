import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-list-option-base',
  templateUrl: './list-option-base.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListOptionBaseComponent {}
