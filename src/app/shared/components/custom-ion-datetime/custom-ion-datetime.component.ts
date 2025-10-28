import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonDatetime } from '@ionic/angular/standalone';
import { DatetimeHighlightCallback, IonDatetimeCustomEvent } from '@ionic/core';
import { DatetimeChangeEventDetail } from '@ionic/angular';
import { Presentation } from '@shared/components/datetime/datetime.model';

@Component({
  selector: 'app-custom-ion-datetime',
  templateUrl: './custom-ion-datetime.component.html',
  styleUrls: ['./custom-ion-datetime.component.scss'],
  imports: [IonDatetime],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomIonDatetimeComponent {
  public value = input<string | string[]>();
  public presentation = input<Presentation>('date');
  public multiple = input<boolean>(false);
  public highlightedDates = input<DatetimeHighlightCallback>();
  public locale = input<string>();
  public max = input<string>();
  public min = input<string>();
  public showAdjacentDays = input<boolean>(false);
  public ionChange = output<IonDatetimeCustomEvent<DatetimeChangeEventDetail>>();
}
