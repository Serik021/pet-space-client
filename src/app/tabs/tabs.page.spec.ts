import { Router } from '@angular/router';
import { of } from 'rxjs';
import { LayoutService } from '@core/services/layout.service';
import { mockSignal } from '@shared/helpers/testing-utils';
import { TabsPage } from './tabs.page';

describe('TabsPage', () => {
  let component: TabsPage;

  beforeEach(() => {
    component = new TabsPage(
      jasmine.createSpyObj<LayoutService>([], { hideTabs: mockSignal(false) }),
      jasmine.createSpyObj<Router>([], { events: of() })
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
