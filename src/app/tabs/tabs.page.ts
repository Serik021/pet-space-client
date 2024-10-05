import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs, IonTitle } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chatboxEllipses, medkit, paw, personCircle, storefront } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonTitle, TranslateModule],
})
export class TabsPage {
  constructor() {
    addIcons({ personCircle, paw, storefront, medkit, chatboxEllipses });
  }
}
