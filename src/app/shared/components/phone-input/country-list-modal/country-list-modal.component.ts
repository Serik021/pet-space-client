import { ChangeDetectionStrategy, Component, OnInit, output } from '@angular/core';
import { SearchbarInputEventDetail } from '@ionic/angular';
import { IonSearchbarCustomEvent } from '@ionic/core';
import { IonContent, IonIcon, IonItem, IonList, IonSearchbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { SvgIconComponent } from 'angular-svg-icon';
import { PhoneCountry } from '@shared/components/phone-input/country.model';
import { countries } from '@shared/components/phone-input/country-list';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-country-list-modal',
  templateUrl: './country-list-modal.component.html',
  styleUrls: ['./country-list-modal.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonSearchbar, SvgIconComponent, IonIcon, TranslateModule, IonList, IonContent, IonItem],
})
export class CountryListModalComponent implements OnInit {
  public selectionCancel = output<void>();
  public selectionChange = output<PhoneCountry>();

  public countries: PhoneCountry[] = countries;
  public filteredItems: PhoneCountry[] = [];

  constructor() {
    addIcons({ closeOutline });
  }

  public ngOnInit(): void {
    this.filteredItems = [...this.countries];
  }

  public dismiss(): void {
    this.selectionCancel.emit();
  }

  public select(country: PhoneCountry): void {
    this.selectionChange.emit(country);
  }

  public searchbarInput(ev: IonSearchbarCustomEvent<SearchbarInputEventDetail>): void {
    this.filterList(ev.target.value);
  }

  public filterList(searchQuery: string | null | undefined): void {
    this.filteredItems = searchQuery
      ? this.countries.filter(item => item.title.toLowerCase().includes(searchQuery?.toLowerCase()))
      : [...this.countries];
  }
}
