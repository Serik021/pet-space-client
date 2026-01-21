import {
  ChangeDetectorRef,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl, ControlContainer, ControlValueAccessor } from '@angular/forms';
import { of, startWith } from 'rxjs';
import { map } from 'rxjs/operators';

export type InputMode = 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search' | 'none';

@Directive()
export class BaseInputComponent implements ControlValueAccessor, OnInit {
  protected controlContainer = inject(ControlContainer, { optional: true });
  private cdr = inject(ChangeDetectorRef);

  public label = input<string>();
  public placeholder = input<string>();
  public type = input<string>('text');
  public inputMode = input<InputMode>('text');
  public inputEvent = output<string>();
  public blurEvent = output<FocusEvent>();
  public inputElement = viewChild.required<ElementRef>('inputElement');

  public inputType = signal<string | null>(null);
  public disabled = signal<boolean>(false);
  public computedType = computed(() => (this.inputType() ? this.inputType() : this.type()));
  public formControlName = input<string>();
  public enableBackdrop = input<boolean>(false);
  public hasError$ = of(false);

  public value = '';

  protected onTouched: () => void = () => {};
  protected onChange: (value: string) => void = () => {};
  protected control?: AbstractControl | null;

  public ngOnInit(): void {
    const formControlName = this.formControlName();

    if (formControlName) {
      this.control = this.controlContainer?.control?.get(formControlName);

      this.hasError$ = this.control!.statusChanges.pipe(
        startWith(this.control!.status),
        map(() => this.control!.invalid && this.control!.touched)
      );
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
    this.inputEvent.emit(inputValue);
  }

  public setFocus(): void {
    this.inputElement().nativeElement.focus();
  }

  public onBlur(event: FocusEvent): void {
    this.onTouched();
    this.validate();
    this.blurEvent.emit(event);
  }

  public validate(): void {
    this.control?.updateValueAndValidity();
  }
}
