import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  forwardRef,
  inject,
  input,
  OnInit,
  output,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SvgIconComponent } from 'angular-svg-icon';
import { MedicalEventType } from '@tabs/pet/models/medical-event/medical-event-type';
import { isSameDay, Locale, parse, format } from 'date-fns';
import { dateFnsLocalisation } from '@shared/enums/locale-code';
import { I18nService } from '@core/i18n/i18n.service';
import { DATE_INPUT_FORMAT } from '@shared/ui-components/date-picker/date-constants';

export type DateRange = { start: Date | null; end: Date | null };

enum ViewMode {
  Year = 'year',
  Month = 'month',
  Date = 'date',
}

export interface CalendarEvent {
  eventDate: Date;
  medicalEventType: MedicalEventType;
}

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, SvgIconComponent],
  templateUrl: './date-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatePickerComponent),
      multi: true,
    },
  ],
})
export class DatePickerComponent implements ControlValueAccessor, OnInit {
  private i18nService = inject(I18nService);
  private cdr = inject(ChangeDetectorRef);

  public initialDate = input<string>();
  public multiple = input(false);
  public maxDate = input<string>();
  public minDate = input<string>();
  public calendarEvents = input<CalendarEvent[]>([]);
  public dateEvent = output<DateRange | Date | null>();

  private selectedStart: Date | null = null;
  private selectedEnd: Date | null = null;
  private onChange: (value: DateRange) => void = () => {};
  private onTouched: () => void = () => {};
  private yearRangeStart = new Date().getFullYear();

  public viewMode: ViewMode = ViewMode.Date;
  public ViewMode = ViewMode;
  public currentDate: Date = new Date();
  public years: number[] = [];
  public months!: string[];
  public weekDays!: string[];
  public daysMatrix: (Date | null)[][] = [];
  public eventColors: Record<MedicalEventType, string> = {
    [MedicalEventType.Other]: 'border-calendar-event-1',
    [MedicalEventType.VetVisit]: 'border-calendar-event-2',
    [MedicalEventType.Vaccination]: 'border-calendar-event-3',
    [MedicalEventType.ParasiteTreatment]: 'border-calendar-event-4',
    [MedicalEventType.HealthCheck]: 'border-calendar-event-5',
  };

  constructor() {
    effect(() => {
      this.months = this.getMonths(dateFnsLocalisation[this.i18nService.localCode()]);
      this.weekDays = this.getWeekdays(dateFnsLocalisation[this.i18nService.localCode()]);
      this.cdr.markForCheck();
    });
  }

  public ngOnInit(): void {
    this.generateYearRange();
    this.generateCalendar();
    this.setInitialDate();
  }

  private getMonths(locale: Locale): string[] {
    return Array.from({ length: 12 }).map((_, i) => format(new Date(2025, i, 1), 'LLLL', { locale }));
  }

  private getWeekdays(locale: Locale): string[] {
    const start = new Date(2025, 0, 6);

    return Array.from({ length: 7 }).map((_, i) =>
      format(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), 'EEEEEE', { locale })
    );
  }

  private setInitialDate(): void {
    const date = this.initialDate();

    if (!date) {
      return;
    }

    this.selectedStart = parse(date, DATE_INPUT_FORMAT, new Date());
  }

  public writeValue(value: DateRange | null): void {
    if (value) {
      this.selectedStart = value.start;
      this.selectedEnd = value.end;
    } else {
      this.selectedStart = this.selectedEnd = null;
    }
  }

  public registerOnChange(fn: (value: DateRange) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public changeView(mode: ViewMode): void {
    this.viewMode = mode;
  }

  public prev(): void {
    const minDateStr = this.minDate();
    const minDate = minDateStr ? parse(minDateStr, DATE_INPUT_FORMAT, new Date()) : null;

    switch (this.viewMode) {
      case ViewMode.Date: {
        const prevMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);

        if (minDate && prevMonth < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) {
          return;
        }

        this.currentDate = prevMonth;
        this.generateCalendar();
        break;
      }

      case ViewMode.Month: {
        const prevYear = new Date(this.currentDate.getFullYear() - 1, this.currentDate.getMonth(), 1);

        if (minDate && prevYear.getFullYear() < minDate.getFullYear()) {
          return;
        }

        this.currentDate = prevYear;
        break;
      }

      case ViewMode.Year: {
        if (minDate && this.yearRangeStart <= minDate.getFullYear()) {
          return;
        }

        this.yearRangeStart -= 12;
        this.generateYearRange();
        break;
      }
    }
  }

  public next(): void {
    const maxDateStr = this.maxDate();
    const maxDate = maxDateStr ? parse(maxDateStr, DATE_INPUT_FORMAT, new Date()) : null;

    switch (this.viewMode) {
      case ViewMode.Date: {
        const nextMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);

        if (maxDate && nextMonth > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)) {
          return;
        }

        this.currentDate = nextMonth;
        this.generateCalendar();
        break;
      }

      case ViewMode.Month: {
        const nextYear = new Date(this.currentDate.getFullYear() + 1, this.currentDate.getMonth(), 1);

        if (maxDate && nextYear.getFullYear() > maxDate.getFullYear()) {
          return;
        }

        this.currentDate = nextYear;
        break;
      }

      case ViewMode.Year: {
        if (maxDate && this.yearRangeStart + 12 > maxDate.getFullYear()) {
          return;
        }

        this.yearRangeStart += 12;
        this.generateYearRange();
        break;
      }
    }
  }

  public canGoNext(): boolean {
    const maxDateStr = this.maxDate();

    if (!maxDateStr) {
      return true;
    }

    const maxDate = parse(maxDateStr, DATE_INPUT_FORMAT, new Date());

    switch (this.viewMode) {
      case ViewMode.Date:
        return (
          this.currentDate.getFullYear() < maxDate.getFullYear() ||
          (this.currentDate.getFullYear() === maxDate.getFullYear() && this.currentDate.getMonth() < maxDate.getMonth())
        );
      case ViewMode.Month:
        return this.currentDate.getFullYear() < maxDate.getFullYear();
      case ViewMode.Year:
        return this.years[this.years.length - 1] < maxDate.getFullYear();
      default:
        return true;
    }
  }

  public canGoBack(): boolean {
    const minDateStr = this.minDate();

    if (!minDateStr) {
      return true;
    }

    const minDate = parse(minDateStr, DATE_INPUT_FORMAT, new Date());

    switch (this.viewMode) {
      case ViewMode.Date:
        return (
          this.currentDate.getFullYear() > minDate.getFullYear() ||
          (this.currentDate.getFullYear() === minDate.getFullYear() && this.currentDate.getMonth() > minDate.getMonth())
        );
      case ViewMode.Month:
        return this.currentDate.getFullYear() > minDate.getFullYear();
      case ViewMode.Year:
        return this.years[0] > minDate.getFullYear();
      default:
        return true;
    }
  }

  public selectYear(year: number): void {
    if (this.isYearDisabled(year)) {
      return;
    }

    this.currentDate = new Date(year, this.currentDate.getMonth(), 1);
    this.viewMode = ViewMode.Month;
  }

  public selectMonth(monthIndex: number): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), monthIndex, 1);
    this.generateCalendar();
    this.viewMode = ViewMode.Date;
  }

  public isDateDisabled(date: Date | null): boolean {
    if (!date) {
      return false;
    }

    const maxStr = this.maxDate();
    const minStr = this.minDate();

    if (maxStr) {
      const max = parse(maxStr, DATE_INPUT_FORMAT, new Date());

      if (date > max) {
        return true;
      }
    }

    if (minStr) {
      const min = parse(minStr, DATE_INPUT_FORMAT, new Date());

      if (date < min) {
        return true;
      }
    }

    return false;
  }

  public isMonthDisabled(monthIndex: number): boolean {
    const year = this.currentDate.getFullYear();
    const dateToCompare = new Date(year, monthIndex, 1);

    const maxStr = this.maxDate();
    const minStr = this.minDate();

    if (maxStr) {
      const max = parse(maxStr, DATE_INPUT_FORMAT, new Date());
      const maxMonthStart = new Date(max.getFullYear(), max.getMonth(), 1);

      if (dateToCompare > maxMonthStart) {
        return true;
      }
    }

    if (minStr) {
      const min = parse(minStr, DATE_INPUT_FORMAT, new Date());
      const minMonthStart = new Date(min.getFullYear(), min.getMonth(), 1);

      if (dateToCompare < minMonthStart) {
        return true;
      }
    }

    return false;
  }

  public isYearDisabled(year: number): boolean {
    const maxStr = this.maxDate();
    const minStr = this.minDate();

    if (maxStr) {
      const maxYear = parse(maxStr, DATE_INPUT_FORMAT, new Date()).getFullYear();

      if (year > maxYear) {
        return true;
      }
    }

    if (minStr) {
      const minYear = parse(minStr, DATE_INPUT_FORMAT, new Date()).getFullYear();

      if (year < minYear) {
        return true;
      }
    }

    return false;
  }

  public handleDateSelect(date: Date | null): void {
    if (!date || this.isDateDisabled(date)) {
      return;
    }

    this.multiple() ? this.selectMultipleDate(date) : this.selectSingleDate(date);
  }

  private selectSingleDate(date: Date): void {
    this.selectedStart = date;
    this.dateEvent.emit(this.selectedStart);
  }

  private selectMultipleDate(date: Date): void {
    if (!this.selectedStart || (this.selectedStart && this.selectedEnd)) {
      this.selectedStart = date;
      this.selectedEnd = null;
    } else if (this.selectedStart && !this.selectedEnd) {
      if (date < this.selectedStart) {
        this.selectedEnd = this.selectedStart;
        this.selectedStart = date;
      } else {
        this.selectedEnd = date;
      }

      this.dateEvent.emit({ start: this.selectedStart, end: this.selectedEnd });
    }

    this.onChange({ start: this.selectedStart, end: this.selectedEnd });
  }

  public isInRange(date: Date): boolean {
    if (!this.selectedStart || !this.selectedEnd) return false;
    return date >= this.selectedStart && date <= this.selectedEnd;
  }

  public isSelected(date: Date): boolean {
    return !!(
      (this.selectedStart && date.toDateString() === this.selectedStart.toDateString()) ||
      (this.selectedEnd && date.toDateString() === this.selectedEnd.toDateString())
    );
  }

  private generateCalendar(): void {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const matrix: (Date | null)[][] = [];
    let week: (Date | null)[] = [];

    const startDayOfWeek = firstDay.getDay();
    for (let i = 0; i < startDayOfWeek; i++) {
      week.push(null);
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      week.push(new Date(year, month, day));
      if (week.length === 7) {
        matrix.push(week);
        week = [];
      }
    }

    if (week.length) {
      matrix.push(week);
    }

    this.daysMatrix = matrix;
  }

  private generateYearRange(): void {
    this.years = Array.from({ length: 12 }, (_, i) => this.yearRangeStart + i);
  }

  public sameDay(date1: Date, date2: Date): boolean {
    return isSameDay(date1, date2);
  }

  public getSelectedDate(): Date | null {
    return this.selectedStart || this.selectedEnd;
  }
}
