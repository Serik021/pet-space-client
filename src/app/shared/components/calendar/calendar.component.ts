import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  HostListener,
  input,
  OnInit,
  signal,
  inject,
} from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ModalController } from '@ionic/angular/standalone';
import { I18nService } from '@core/i18n/i18n.service';
import { SvgIconComponent } from 'angular-svg-icon';
import { DatetimePickerComponent } from '@shared/components/calendar/datetime-picker/datetime-picker.component';
import { Utils } from '@shared/helpers/utils';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CalendarComponent),
      multi: true,
    },
  ],
  imports: [ReactiveFormsModule, SvgIconComponent, DatePipe],
})
export class CalendarComponent implements ControlValueAccessor, OnInit {
  private i18nService = inject(I18nService);
  private controlContainer = inject(ControlContainer);
  private cdr = inject(ChangeDetectorRef);
  private modalController = inject(ModalController);

  public localCode = this.i18nService.localCode;
  public label = input.required<string>();
  public icon = input.required<string>();
  public showAdjacentDays = input<boolean>(false);
  public disabledState = signal<boolean | null>(null);
  public formControlName = input<string>();
  public min = input<string>();

  public value?: string | string[] | null;
  public valueDate?: Date;

  public onTouched: () => void = () => {};
  private onChange: (value?: string | string[] | null) => void = () => {};
  private control?: AbstractControl | null;

  @HostListener('click')
  public handleClick(): void {
    if (this.disabledState()) {
      return;
    }

    void this.openCalendarModal();
  }

  public ngOnInit(): void {
    const formControlName = this.formControlName();

    if (formControlName) {
      this.control = this.controlContainer.control?.get(formControlName);
    }
  }

  public async openCalendarModal(): Promise<void> {
    const modal = await this.modalController.create({
      component: DatetimePickerComponent,
      componentProps: {
        locale: this.localCode(),
        showAdjacentDays: this.showAdjacentDays(),
        min: this.min(),
      },
      initialBreakpoint: 1,
      breakpoints: [0, 1],
    });

    await modal.present();

    const { data: date } = await modal.onWillDismiss<string>();

    if (date) {
      this.changeInput(date);

      if (typeof this.value === 'string') {
        this.valueDate = new Date(this.value);
      }

      this.cdr.markForCheck();
      this.validate();
    }
  }

  public writeValue(value?: string | string[] | null): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  public registerOnChange(fn: (value?: string | string[] | null) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabledState.set(isDisabled);
    this.cdr.markForCheck();
  }

  public changeInput(dateEvent: string): void {
    const inputValue = dateEvent;

    if (!inputValue || (inputValue && Array.isArray(inputValue))) {
      return;
    }

    this.value = Utils.convertToZonedTime(inputValue);
    this.onChange(this.value);
  }

  public validate(): void {
    if (!this.control?.errors) {
      this.control?.updateValueAndValidity();
    }
  }
}
