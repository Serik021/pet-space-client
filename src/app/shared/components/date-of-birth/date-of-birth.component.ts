import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { TranslatePipe } from '@ngx-translate/core';
import { DatePickerComponent, DateRange } from '@shared/ui-components/date-picker/date-picker.component';
import { ButtonComponent } from '@shared/ui-components/button/button.component';
import { ModalService } from '@core/services/modal.service';
import { format, parse } from 'date-fns';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';

export function parseAsUTC(dateString: string): string {
  const local = parse(dateString, DATE_INPUT_FORMAT, new Date());

  return new Date(Date.UTC(local.getFullYear(), local.getMonth(), local.getDate())).toISOString();
}

@Component({
  selector: 'app-date-of-birth',
  templateUrl: './date-of-birth.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, DatePickerComponent, ButtonComponent, TranslatePipe],
})
export class DateOfBirthComponent {
  private modalService = inject(ModalService);

  public initialDate = input<string>();

  public maxDate = format(new Date(), DATE_INPUT_FORMAT);
  public minDate = format(new Date('01/01/1900'), DATE_INPUT_FORMAT);
  public selectedDate: DateRange | Date | null = null;

  public handleDate(date: DateRange | Date | null): void {
    this.selectedDate = date;
  }

  public confirm(): void {
    void this.modalService.close(this.selectedDate);
  }
}
