import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { ThemeService } from '@auth/services/theme.service';
import { PlatformService } from '@auth/services/platform.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit, OnDestroy {
  private subscription = new Subscription();

  constructor(
    private themeService: ThemeService,
    private platformService: PlatformService
  ) {}

  public ngOnInit(): void {
    void this.handleThemeChange();
  }

  private async handleThemeChange(): Promise<void> {
    const darkThemeClass = 'dark-mode';
    const document = this.platformService.getDocument();

    this.subscription.add(
      this.themeService.darkMode$.subscribe(darkMode => {
        darkMode ? document?.body.classList.add(darkThemeClass) : document?.body.classList.remove(darkThemeClass);
      })
    );
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
