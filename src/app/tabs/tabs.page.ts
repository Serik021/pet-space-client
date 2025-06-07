import { ChangeDetectionStrategy, Component, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chatboxEllipses, medkit, paw, personCircle, storefront } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { LayoutService } from '@core/services/layout.service';
import { collapse } from '@shared/animations';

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
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [collapse],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, TranslateModule],
})
export class TabsPage implements OnInit, OnDestroy {
  private layoutService = inject(LayoutService);
  private router = inject(Router);

  private subscription = new Subscription();

  public hideTabs = this.layoutService.hideTabs;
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

  public ngOnInit(): void {
    this.tabsHandler();
  }

  private tabsHandler(): void {
    this.subscription.add(
      this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
        const isRoot = this.tabs().filter(tab => tab.link === event.urlAfterRedirects).length !== 0;
        this.layoutService.hideTabs.set(!isRoot);
      })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
