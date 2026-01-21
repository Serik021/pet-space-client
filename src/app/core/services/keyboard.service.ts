import { inject, Injectable, signal } from '@angular/core';
import { Keyboard } from '@capacitor/keyboard';
import { PlatformService } from '@core/services/platform.service';

@Injectable({ providedIn: 'root' })
export class KeyboardService {
  private platformService = inject(PlatformService);

  public readonly isOpen = signal(false);
  public readonly keyboardHeight = signal(0);

  constructor() {
    const platform = this.platformService.getPlatform();

    if (platform === 'web') {
      // keyboard is not supported
      return;
    }

    void Keyboard.addListener('keyboardWillShow', info => {
      this.keyboardHeight.set(info.keyboardHeight ?? 0);
      this.isOpen.set(true);
    });

    void Keyboard.addListener('keyboardWillHide', () => {
      this.isOpen.set(false);
      this.keyboardHeight.set(0);
    });
  }
}
