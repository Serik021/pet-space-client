import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class PlatformService {
  constructor(@Inject(DOCUMENT) private document: Document) {}

  public getDocument(): Document | undefined {
    return this.document;
  }

  public getWindow(): Window | null {
    return this.document.defaultView;
  }
}
