import { Injectable, signal, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Theme, ThemeTitle } from '@shared/enums/theme.enum';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';
import { PlatformService } from '@core/services/platform.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private platformService = inject(PlatformService);
  private storageService = inject(StorageService);

  public selectedThemeTitle = signal(ThemeTitle[Theme.System]);
  public darkMode$ = new BehaviorSubject<boolean>(false);
  public prefDark = this.platformService.getWindow()?.matchMedia('(prefers-color-scheme: dark)');
  private readonly applyColorModeChangesBound: (event: MediaQueryListEvent) => void;

  constructor() {
    this.applyColorModeChangesBound = this.applyColorModeChanges.bind(this);
  }

  private applyColorModeChanges(event: MediaQueryListEvent): void {
    this.darkMode$.next(event.matches);
  }

  private listenToColorModeChanges(): void {
    this.prefDark?.addEventListener('change', this.applyColorModeChangesBound);
  }

  private removeColorModeChangesListener(): void {
    this.prefDark?.removeEventListener('change', this.applyColorModeChangesBound);
  }

  public setTheme(theme: Theme): void {
    void this.storageService.set(StorageKeys.Theme, theme);

    switch (theme) {
      case Theme.System:
        this.selectedThemeTitle.set(ThemeTitle[Theme.System]);
        this.darkMode$.next(!!this.prefDark?.matches);
        this.listenToColorModeChanges();
        break;
      case Theme.Dark:
        this.selectedThemeTitle.set(ThemeTitle[Theme.Dark]);
        this.darkMode$.next(true);
        this.removeColorModeChangesListener();
        break;
      case Theme.Light:
        this.selectedThemeTitle.set(ThemeTitle[Theme.Light]);
        this.darkMode$.next(false);
        this.removeColorModeChangesListener();
        break;
    }
  }

  public async getTheme(): Promise<Theme> {
    return (await this.storageService.get<Theme>(StorageKeys.Theme)) ?? Theme.System;
  }
}
