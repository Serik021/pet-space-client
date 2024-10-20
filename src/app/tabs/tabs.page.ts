import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs, IonTitle } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chatboxEllipses, medkit, paw, personCircle, storefront } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';

interface Tab {
  id: string;
  link: string;
  icon: string;
  title: string;
}

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonTitle, TranslateModule],
})
export class TabsPage {
  public readonly tabs = signal<Tab[]>([
    {
      id: 'pet',
      link: '/tabs/pet',
      icon: 'paw',
      title: 'tab_pet_title',
    },
    {
      id: 'shelter',
      link: '/tabs/shelter',
      icon: 'medkit',
      title: 'tab_shelter_title',
    },
    {
      id: 'shop',
      link: '/tabs/shop',
      icon: 'storefront',
      title: 'tab_shop_title',
    },
    {
      id: 'chat',
      link: '/tabs/chat',
      icon: 'chatbox-ellipses',
      title: 'tab_chat_title',
    },
    {
      id: 'account',
      link: '/tabs/account',
      icon: 'person-circle',
      title: 'tab_account_title',
    },
  ]);

  constructor() {
    addIcons({ personCircle, paw, storefront, medkit, chatboxEllipses });
  }
}
