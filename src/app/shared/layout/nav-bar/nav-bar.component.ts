import { ChangeDetectionStrategy, Component, inject, OnDestroy, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { NavController } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { TranslatePipe } from '@ngx-translate/core';
import { SvgIconComponent } from 'angular-svg-icon';
import { NavigationService } from '@shared/layout/nav-bar/navigation.service';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss'],
  imports: [TranslatePipe, SvgIconComponent, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavBarComponent implements OnDestroy {
  private router = inject(Router);
  private navController = inject(NavController);
  private navService = inject(NavigationService);

  private subscription = new Subscription();

  public tabs = this.navService.tabs;
  public indicatorTransform = signal(this.getIndicatorOffset(this.navService.activeIndex()));

  constructor() {
    this.subscription.add(this.router.events.subscribe(() => this.syncActiveTab()));
  }

  private getIndicatorOffset(index: number): string {
    const offset = index * 100;
    return `translateX(${offset}%)`;
  }

  private syncActiveTab(): void {
    const index = this.tabs().findIndex(tab => this.router.url.startsWith(tab.link));

    if (index !== -1) {
      this.navService.activeIndex.set(index);

      requestAnimationFrame(() => {
        this.indicatorTransform.set(this.getIndicatorOffset(index));
      });
    }
  }

  public onTabClick(link: string): void {
    const index = this.tabs().findIndex(t => t.link === link);
    if (index === this.navService.activeIndex()) return;

    this.navService.activeIndex.set(index);

    requestAnimationFrame(() => {
      this.indicatorTransform.set(this.getIndicatorOffset(index));
    });

    void this.navController.navigateRoot(link);
  }

  public isActive(link: string): boolean {
    return this.router.url.startsWith(link);
  }

  public ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
