import { Injectable, DOCUMENT, inject } from '@angular/core';

@Injectable()
export class PlatformService {
  private document = inject<Document>(DOCUMENT);

  public getDocument(): Document | undefined {
    return this.document;
  }

  public getWindow(): Window | null {
    return this.document.defaultView;
  }
}
