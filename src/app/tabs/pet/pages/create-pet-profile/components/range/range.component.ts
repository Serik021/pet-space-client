import {
  Component,
  ChangeDetectionStrategy,
  forwardRef,
  ChangeDetectorRef,
  OnInit,
  input,
  ElementRef,
  ViewChild,
  HostListener,
  AfterViewInit,
  effect,
  linkedSignal,
} from '@angular/core';
import { AbstractControl, ControlContainer, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonRange } from '@ionic/angular/standalone';
import { MetricSystem } from '@tabs/pet/pages/create-pet-profile/metric-system.model';
import { MetricConverter } from '@shared/helpers/metric-converter';

@Component({
  selector: 'app-range',
  templateUrl: './range.component.html',
  styleUrls: ['./range.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RangeComponent),
      multi: true,
    },
  ],
  imports: [IonRange],
})
export class RangeComponent implements ControlValueAccessor, OnInit, AfterViewInit {
  public min = 0;
  public step = 0.1;
  public max = input<number>(100);
  public maxValue = linkedSignal(() => this.max());
  public formControlName = input<string>();
  public metricSystem = input.required<MetricSystem>();
  public inputValue = 0;
  public onTouched: () => void = () => {};

  private onChange: (value: number) => void = () => {};
  private control?: AbstractControl | null;

  @ViewChild('inputElement') public inputElement!: ElementRef;

  @HostListener('click', ['$event'])
  public onClick(): void {
    this.inputElement.nativeElement.setSelectionRange(-1, -1);
  }

  constructor(
    private controlContainer: ControlContainer,
    private cdr: ChangeDetectorRef
  ) {
    this.handleMetricSystemChange();
  }

  public ngOnInit(): void {
    const formControlName = this.formControlName();

    if (formControlName) {
      this.control = this.controlContainer.control?.get(formControlName);
    }
  }

  public ngAfterViewInit(): void {
    setTimeout(() => this.inputFocus());
  }

  private handleMetricSystemChange(): void {
    effect(() => {
      switch (this.metricSystem()) {
        case MetricSystem.Kg:
          return this.convertLbToKg();
        case MetricSystem.Lb:
          return this.convertKgToLb();
      }
    });
  }

  public inputFocus(): void {
    this.inputElement.nativeElement.focus();
  }

  public writeValue(value: number): void {
    this.inputValue = value;
    this.cdr.markForCheck();
  }

  public registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public onRangeChange(event: CustomEvent): void {
    this.inputValue = event.detail.value;
    this.onChange(this.inputValue);
  }

  private hasMoreThanOneDecimalPlace(num: string): boolean {
    if (num.includes('.')) {
      const decimalPart = num.split('.')[1];
      return decimalPart.length > 1;
    }

    return false;
  }

  private handleNewInputValue(newValue: string): void {
    if (!this.inputElement) {
      return;
    }

    const value = newValue
      ? newValue
          .replace(/[^0-9.,]/g, '')
          .replace(/,/, '.')
          .replace(/(?<=\..*?)\./, '')
      : '0';
    this.inputElement.nativeElement.value = value;

    if (this.hasMoreThanOneDecimalPlace(value)) {
      this.inputElement.nativeElement.value = this.inputValue.toString();
      return;
    }

    const numericValue = Math.min(parseFloat(value), this.maxValue());
    this.inputValue = numericValue;

    if (numericValue === this.maxValue()) {
      this.inputElement.nativeElement.value = this.maxValue.toString();
    }

    this.onChange(this.inputValue);
  }

  public onInputChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.handleNewInputValue(inputElement.value);
  }

  public validate(): void {
    if (!this.control?.errors) {
      this.control?.updateValueAndValidity();
    }
  }

  public convertKgToLb(): void {
    this.maxValue.set(MetricConverter.KgToLb(this.max()));
    this.handleNewInputValue(MetricConverter.KgToLb(this.inputValue).toString());
  }

  public convertLbToKg(): void {
    this.maxValue.set(this.max());
    this.handleNewInputValue(MetricConverter.LbToKg(this.inputValue).toString());
  }
}
