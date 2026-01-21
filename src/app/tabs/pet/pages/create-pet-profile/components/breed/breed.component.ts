import { ChangeDetectionStrategy, Component, viewChild, inject, input } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';
import { IonContent, IonSpinner, ViewDidEnter } from '@ionic/angular/standalone';
import { EMPTY, Observable, startWith, Subject, switchMap } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { SearchbarComponent } from '@tabs/account/pages/shared/searchbar/searchbar.component';
import { ModalService } from '@core/services/modal.service';

@Component({
  selector: 'app-breed',
  templateUrl: './breed.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, AsyncPipe, TranslateModule, SearchbarComponent, IonSpinner, NgClass],
})
export class BreedComponent implements ViewDidEnter {
  private modalService = inject(ModalService);

  public breeds$ = input<Observable<string[]>>();
  public initialBreed = input<string | undefined>();

  public filteredBreeds$: Observable<string[]>;
  public searchbar = viewChild.required(SearchbarComponent);
  public inputChange = new Subject<string | null | undefined>();

  constructor() {
    this.filteredBreeds$ = this.inputChange.pipe(
      startWith(null),
      switchMap(query => {
        const breeds = this.breeds$();
        return breeds
          ? breeds?.pipe(
              map(breedList => breedList.filter(breed => breed.toLowerCase().includes(query?.toLowerCase() ?? '')))
            )
          : EMPTY;
      })
    );
  }

  public ionViewDidEnter(): void {
    this.searchbar().setFocus();
  }

  public handleInput(inputValue: string): void {
    this.inputChange.next(inputValue);
  }

  public dismiss(breed?: string): void {
    void this.modalService.close(breed);
  }
}
