import { Injectable, signal } from '@angular/core';

@Injectable()
export class LayoutService {
  public hideTabs = signal(false);
}
