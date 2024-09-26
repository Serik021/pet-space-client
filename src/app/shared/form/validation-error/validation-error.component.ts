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
} from '@angular/core';
import { AbstractControl, FormGroupDirective, ValidationErrors } from '@angular/forms';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeCircle } from 'ionicons/icons';
import { merge, Subject, Subscription } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';
import { CustomValidationErrors, FORM_ERRORS } from '@shared/form/default-errors';
import { LoggerService } from '@core/logger/logger.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-validation-error',
  templateUrl: './validation-error.component.html',
  styleUrls: ['./validation-error.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonicModule, TranslateModule],
  animations: [
    trigger('errorState', [
      state(
        'hidden',
        style({
          height: 0,
          opacity: 0,
          transform: 'translateY(-5px)',
        })
      ),
      state(
        'visible',
        style({
          height: '*',
          opacity: 1,
          transform: 'translateY(0)',
        })
      ),
      transition('hidden => visible', [animate('200ms ease-in')]),
      transition('visible => hidden', [animate('200ms ease-out')]),
    ]),
  ],
})
export class ValidationErrorComponent implements OnInit, OnDestroy, AfterViewInit {
  private formGroupDirective = inject(FormGroupDirective);
  private subscription = new Subscription();
  private blurSubject = new Subject<void>();
  public controlName = input.required<string>();
  public customErrors = input<ValidationErrors>();
  public control: AbstractControl | null = null;
  public readonly errors = inject(FORM_ERRORS);
  public message = signal('');

  constructor(
    private logger: LoggerService,
    private elementRef: ElementRef
  ) {
    addIcons({ closeCircle });
  }

  public ngOnInit(): void {
    if (this.formGroupDirective) {
      this.control = this.formGroupDirective.control.get(this.controlName());

      if (this.control) {
        this.subscription = merge(
          this.control.valueChanges,
          this.control.statusChanges,
          this.blurSubject.asObservable(),
          this.formGroupDirective.ngSubmit
        )
          .pipe(distinctUntilChanged())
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
          });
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

  private handleOnBlurEvent(): void {
    this.elementRef.nativeElement.parentElement
      .querySelector(`[formControlName="${this.controlName()}"]`)
      .addEventListener('ionBlur', () => this.blurSubject.next());
  }

  public ngAfterViewInit(): void {
    this.handleOnBlurEvent();
  }

  public ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
