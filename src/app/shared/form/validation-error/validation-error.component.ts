import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
  AfterViewInit,
  Signal,
} from '@angular/core';
import { AbstractControl, FormGroupDirective, ValidationErrors } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircle } from 'ionicons/icons';
import { merge, startWith, Subject, Subscription } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';
import { CustomValidationErrors, FORM_ERRORS } from '@shared/form/default-errors';
import { LoggerService } from '@core/logger/logger.service';
import { TranslateModule } from '@ngx-translate/core';
import { collapse } from '@shared/animations';

@Component({
  selector: 'app-validation-error',
  templateUrl: './validation-error.component.html',
  styleUrls: ['./validation-error.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonIcon, TranslateModule],
  animations: [collapse],
})
export class ValidationErrorComponent implements OnInit, OnDestroy, AfterViewInit {
  private logger = inject(LoggerService);
  private elementRef = inject(ElementRef);

  private formGroupDirective = inject(FormGroupDirective);
  private subscription = new Subscription();
  private blurSubject = new Subject<void>();
  private controlElement?: Element;
  private readonly triggerBlurEventBound: () => void;
  public controlName = input.required<string>();
  public fullControlName!: Signal<string>;
  public customErrors = input<ValidationErrors>();
  public control: AbstractControl | null = null;
  public readonly errors = inject(FORM_ERRORS);
  public message = signal('');

  constructor() {
    addIcons({ closeCircle });
    this.triggerBlurEventBound = this.triggerBlurEvent.bind(this);
  }

  public ngOnInit(): void {
    if (this.formGroupDirective) {
      this.control = this.formGroupDirective.form.get(this.fullControlName());

      if (this.control) {
        this.subscription.add(
          merge(
            this.control.valueChanges,
            this.control.statusChanges,
            this.blurSubject.asObservable(),
            this.formGroupDirective.ngSubmit
          )
            .pipe(distinctUntilChanged(), startWith(null))
            .subscribe(() => {
              const controlErrors = this.control?.errors;

              if (controlErrors && this.control?.touched) {
                const firstKey = Object.keys(controlErrors)[0] as keyof CustomValidationErrors;
                const getError = this.errors[firstKey];
                const text = this.customErrors()?.[firstKey] || getError?.(controlErrors[firstKey]);

                this.message.set(text ?? '');
              } else {
                this.message.set('');
              }
            })
        );
      } else {
        const message = this.controlName
          ? `Control "${this.controlName}" not found in the form group.`
          : `Input controlName is required`;
        this.logger.error(message);
      }
    } else {
      this.logger.error(`ValidationErrorComponent must be used within a FormGroupDirective.`);
    }
  }

  private findControlElement<T extends HTMLElement>(
    element: T | null | undefined,
    formParent = false
  ): Element | undefined {
    if (formParent || element instanceof HTMLHtmlElement) {
      this.logger.error('Could not find element');
    }

    const controlNameElement = element?.querySelector(`[formControlName="${this.controlName()}"]`);

    return controlNameElement
      ? controlNameElement
      : this.findControlElement(element?.parentElement, element instanceof HTMLFormElement);
  }

  private triggerBlurEvent(): void {
    this.blurSubject.next();
  }

  public ngAfterViewInit(): void {
    this.controlElement = this.findControlElement(this.elementRef.nativeElement);
    this.controlElement?.addEventListener('ionBlur', this.triggerBlurEventBound);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
    this.controlElement?.removeEventListener('ionBlur', this.triggerBlurEventBound);
  }
}
