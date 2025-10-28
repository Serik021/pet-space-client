import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { DatetimeChangeEventDetail } from '@ionic/angular';
import { DatetimeHighlightCallback, IonDatetimeCustomEvent } from '@ionic/core';
import { DateTime } from 'luxon';
import { CustomIonDatetimeComponent } from '@shared/components/custom-ion-datetime/custom-ion-datetime.component';
import { I18nService } from '@core/i18n/i18n.service';

@Component({
  selector: 'app-clink-date-time-range',
  templateUrl: './clink-date-time-range.component.html',
  styleUrls: ['./clink-date-time-range.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CustomIonDatetimeComponent],
})
export class ClinkDateTimeRangeComponent implements OnInit {
  private i18nService = inject(I18nService);

  @Input() public start!: string;
  @Input() public end!: string;

  @Output() public startChange = new EventEmitter<string>();
  @Output() public endChange = new EventEmitter<string>();

  public currentUserSelection: string[] | undefined;
  public previousUserSelection: string[] | undefined;
  public localCode = this.i18nService.localCode;

  public ngOnInit(): void {
    const initRange: string[] = [this.start, this.end];
    this.currentUserSelection = this.previousUserSelection = initRange;
  }

  public defineHighlightStyle: DatetimeHighlightCallback = (date: string) => {
    if (!this.currentUserSelection || this.currentUserSelection.length < 2) {
      return;
    }

    const startDateCurrentRange = DateTime.fromFormat(this.currentUserSelection[0], 'yyyy-MM-dd');
    const endDateCurrentRange = DateTime.fromFormat(this.currentUserSelection.at(-1) as string, 'yyyy-MM-dd');
    const formattedDate = DateTime.fromFormat(date, 'yyyy-MM-dd');
    const isDateWithinRange = formattedDate > startDateCurrentRange && formattedDate < endDateCurrentRange;

    if (isDateWithinRange) {
      return {
        backgroundColor: 'var(--calendar-range-days)',
      };
    }

    return;
  };

  public handleDateChange(e: IonDatetimeCustomEvent<DatetimeChangeEventDetail>): void {
    this.currentUserSelection = e.detail.value as string[] | undefined;

    if (!this.currentUserSelection && !this.previousUserSelection) return;

    if (!this.currentUserSelection || this.currentUserSelection.length < 2) {
      return;
    }

    this.currentUserSelection = [...this.currentUserSelection].sort((a, b) => (a > b ? 1 : -1));

    if (this.previousUserSelection && this.previousUserSelection.length >= 2) {
      const isSelectionWithinPreviousRange = this.currentUserSelection.length < this.previousUserSelection.length;

      if (isSelectionWithinPreviousRange) {
        // selected date within the previous range
        this.currentUserSelection = this.previousUserSelection.filter(
          date => !(this.currentUserSelection as string[]).includes(date)
        );
      } else {
        // last user selection
        this.currentUserSelection = [(e.detail.value as string[]).at(-1) as string];
      }
    }

    this.previousUserSelection = this.currentUserSelection;
    this.startChange.emit(this.currentUserSelection[0]);
    this.endChange.emit(this.currentUserSelection.at(-1) as string);
  }
}
