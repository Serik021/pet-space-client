import { ChangeDetectionStrategy, Component, input, OnDestroy, OnInit, output, viewChild } from '@angular/core';
import { debounceTime, Subject, Subscription } from 'rxjs';
import { InputComponent } from '@shared/ui-components/input/input.component';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';

@Component({
  selector: 'app-searchbar',
  templateUrl: './searchbar.component.html',
  imports: [InputComponent, TranslatePipe, SvgIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarComponent implements OnInit, OnDestroy {
  public debounce = input(0);
  public preventBlur = input(false);
  public closeEvent = output();
  public inputEvent = output<string>();
  public inputComponent = viewChild.required(InputComponent);

  private inputSubject = new Subject<string>();
  private subscription = new Subscription();

  public ngOnInit(): void {
    this.subscription.add(
      this.inputSubject.pipe(debounceTime(this.debounce())).subscribe(value => {
        this.inputEvent.emit(value);
      })
    );
  }

  public handleInput(inputValue: string): void {
    this.inputSubject.next(inputValue);
  }

  public handleBlur(event: FocusEvent): void {
    if (!this.preventBlur()) {
      return;
    }

    event.preventDefault();
    void this.inputComponent().setFocus();
  }

  public setFocus(): void {
    this.inputComponent().setFocus();
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
