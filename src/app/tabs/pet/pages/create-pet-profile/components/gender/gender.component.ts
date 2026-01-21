import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';
import { IonContent, IonSpinner } from '@ionic/angular/standalone';
import { Observable } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ModalService } from '@core/services/modal.service';
import { SvgIconComponent } from 'angular-svg-icon';
import { PetGender } from '@tabs/pet/models/pet/pet.model';
import { PetGenderMapper } from '@tabs/pet/models/pet/pet-types';

@Component({
  selector: 'app-gender',
  templateUrl: './gender.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, AsyncPipe, TranslateModule, IonSpinner, NgClass, SvgIconComponent],
})
export class GenderComponent {
  private modalService = inject(ModalService);

  public genders$ = input<Observable<PetGender[]>>();
  public initialGender = input<PetGender | undefined>();

  public petGenderMapper = PetGenderMapper;

  public dismiss(gender?: string): void {
    void this.modalService.close(gender);
  }
}
