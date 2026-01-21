import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  Input,
  QueryList,
  signal,
  ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlContainer, ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface OtpConfig {
  length: number;
}

@Component({
  selector: 'app-otp-input',
  templateUrl: 'otp-input.component.html',
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OtpInputComponent),
      multi: true,
    },
  ],
})
export class OtpInputComponent implements ControlValueAccessor {
  private controlContainer = inject(ControlContainer, { host: true, optional: true });
  private cdr = inject(ChangeDetectorRef);

  public formControlName = input<string>();

  @Input({ required: false }) public set config(value: Partial<OtpConfig>) {
    this.otpConfig = {
      ...this.otpConfig,
      ...value,
    };
  }

  @ViewChildren('otpInput') private inputs!: QueryList<ElementRef<HTMLInputElement>>;

  public boxes: number[] = [];
  private otpConfig: OtpConfig = { length: 6 };
  private valueSignal = signal<string>('');
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      this.boxes = Array.from({ length: this.otpConfig.length });
    });
  }

  public get control(): FormControl | null {
    const controlName = this.formControlName();

    if (controlName) {
      return this.controlContainer?.control?.get(controlName) as FormControl;
    }

    return null;
  }

  public writeValue(value: string): void {
    this.valueSignal.set(value ?? '');
    setTimeout(() => this.setInputsFromValue(value ?? ''));
  }

  public registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.inputs?.forEach(i => (i.nativeElement.disabled = isDisabled));
  }

  public onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D+/g, '').slice(-1);
    input.value = val;

    const currentValue = this.collectValue();
    this.valueSignal.set(currentValue);
    this.onChange(currentValue);

    if (val && index < this.otpConfig.length - 1) {
      this.focus(index + 1);
    }
  }

  public onKeyDown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;

    const isDigit = /^[0-9]$/.test(event.key);

    // If user types digit → replace immediately
    if (isDigit) {
      event.preventDefault(); // stop browser from typing

      input.value = event.key; // replace existing number

      const newValue = this.collectValue();
      this.valueSignal.set(newValue);
      this.onChange(newValue);

      // Move to next box
      if (index < this.otpConfig.length - 1) {
        this.focus(index + 1);
      }

      return;
    }

    // Backspace behavior
    if (event.key === 'Backspace') {
      event.preventDefault();
      input.value = '';

      const newValue = this.collectValue();
      this.valueSignal.set(newValue);
      this.onChange(newValue);

      if (index > 0) {
        this.focus(index - 1);
      }
      return;
    }
  }

  public onPaste(event: ClipboardEvent): void {
    event.preventDefault();

    const pasteData = event.clipboardData?.getData('text') ?? '';
    const digits = pasteData.replace(/\D+/g, '').slice(0, this.otpConfig.length);

    this.setInputsFromValue(digits);
    this.onChange(digits);
    this.valueSignal.set(digits);
    this.cdr.detectChanges();
  }

  private focus(index: number): void {
    const el = this.inputs.get(index)?.nativeElement;
    if (el) el.focus();
  }

  private collectValue(): string {
    return this.inputs.map(i => i.nativeElement.value).join('');
  }

  private setInputsFromValue(value: string): void {
    if (!this.inputs) return;

    this.inputs.forEach((input, i) => {
      input.nativeElement.value = value[i] ?? '';
    });

    const nextIndex = Math.min(value.length, this.otpConfig.length - 1);
    this.focus(nextIndex);
    this.cdr.detectChanges();
  }

  public runChangeDetection(): void {
    this.cdr.detectChanges();
  }
}
