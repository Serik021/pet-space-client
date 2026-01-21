import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SvgIconComponent } from 'angular-svg-icon';
import { ListOptionBaseComponent } from '@shared/ui-components/list/list-option-base/list-option-base.component';

@Component({
  selector: 'app-list-option',
  templateUrl: './list-option.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SvgIconComponent, ListOptionBaseComponent],
})
export class ListOptionComponent {}
