import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { bug } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { ThemeService } from '@core/services/theme.service';
import { PlatformService } from '@core/services/platform.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit, OnDestroy {
  private themeService = inject(ThemeService);
  private platformService = inject(PlatformService);

  private subscription = new Subscription();

  public ngOnInit(): void {
    addIcons({ bug });
    void this.handleThemeChange();
  }

  // TODO: Move under service and then to environment initializer
  private async handleThemeChange(): Promise<void> {
    const darkThemeClass = 'dark';
    const document = this.platformService.getDocument();

    this.subscription.add(
      this.themeService.darkMode$.subscribe(darkMode => {
        darkMode
          ? document?.documentElement.classList.add(darkThemeClass)
          : document?.documentElement.classList.remove(darkThemeClass);
      })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
