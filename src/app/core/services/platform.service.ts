import { Injectable, DOCUMENT, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';

export type AppPlatform = 'ios' | 'android' | 'web';

@Injectable({ providedIn: 'root' })
export class PlatformService {
  private document = inject<Document>(DOCUMENT);

  public getDocument(): Document {
    return this.document;
  }

  public getWindow(): Window | null {
    return this.document.defaultView;
  }

  public getPlatform(): AppPlatform {
    const platform = Capacitor.getPlatform();

    if (platform === 'ios') return 'ios';
    if (platform === 'android') return 'android';
    return 'web';
  }

  public isApplePlatform(): boolean {
    return this.getPlatform() === 'ios';
  }

  public isAndroidPlatform(): boolean {
    return this.getPlatform() === 'android';
  }

  public isWeb(): boolean {
    return this.getPlatform() === 'web';
  }
}
