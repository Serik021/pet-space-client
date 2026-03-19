import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ListOptionBaseComponent } from '@shared/ui-components/list/list-option-base/list-option-base.component';
import { SvgIconComponent } from 'angular-svg-icon';
import { TranslatePipe } from '@ngx-translate/core';
import { Pet } from '@tabs/pet/models/pet/pet';
import { ModalService } from '@core/services/modal.service';

export enum PetProfileMoreActions {
  EDIT,
  DELETE,
}

@Component({
  selector: 'app-more-actions-menu',
  templateUrl: './more-actions-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListOptionBaseComponent, SvgIconComponent, TranslatePipe],
})
export class MoreActionsMenuComponent {
  private modalService = inject(ModalService);

  public petProfile = input.required<Pet>();
  public PetProfileMoreActions = PetProfileMoreActions;

  public closeMenu(action: PetProfileMoreActions): void {
    void this.modalService.close(action);
  }
}
