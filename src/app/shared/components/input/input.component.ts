import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  forwardRef,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { AbstractControl, ControlContainer, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonInput } from '@ionic/angular/standalone';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
  imports: [IonInput],
})
export class InputComponent implements ControlValueAccessor, OnInit {
  public label = input<string>();
  public placeholder = input<string>();
  public type = input<string>('text');
  public inputType = signal<string | null>(null);
  public disabled = signal<boolean>(false);
  public computedType = computed(() => (this.inputType() ? this.inputType() : this.type()));
  public clearOnEdit = input<boolean>(false);
  public formControlName = input<string>();
  public enableBackdrop = input<boolean>(false);

  public value: string = '';

  public onTouched: () => void = () => {};
  private onChange: (value: string) => void = () => {};
  private control?: AbstractControl | null;

  constructor(
    private controlContainer: ControlContainer,
    private cdr: ChangeDetectorRef
  ) {}

  public ngOnInit(): void {
    const formControlName = this.formControlName();

    if (formControlName) {
      this.control = this.controlContainer.control?.get(formControlName);
    }
  }

  public writeValue(value: string): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  public registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    this.cdr.markForCheck();
  }

  public onInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value;
    this.value = inputValue;
    this.onChange(inputValue);
  }

  public validate(): void {
    if (!this.control?.errors) {
      this.control?.updateValueAndValidity();
    }
  }
}
