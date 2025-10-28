import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { IonButton, ModalController } from '@ionic/angular/standalone';
import { IonDatetimeCustomEvent } from '@ionic/core';
import { DatetimeChangeEventDetail } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { CustomIonDatetimeComponent } from '@shared/components/custom-ion-datetime/custom-ion-datetime.component';
import { Presentation } from '@shared/components/datetime/datetime.model';

@Component({
  selector: 'app-datetime-picker',
  templateUrl: './datetime-picker.component.html',
  styleUrls: ['./datetime-picker.component.scss'],
  imports: [IonButton, TranslatePipe, CustomIonDatetimeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatetimePickerComponent {
  private modalController = inject(ModalController);

  public presentation = input<Presentation>('date-time');
  public locale = input<string>();
  public max = input<string>();
  public min = input<string>();
  public showAdjacentDays = input<boolean>(false);

  private value: string | string[] | null | undefined;

  public confirmSelectedDate(): void {
    void this.modalController.dismiss(this.value);
  }

  public changeInput(e: IonDatetimeCustomEvent<DatetimeChangeEventDetail>): void {
    this.value = e.detail.value;
  }
}
