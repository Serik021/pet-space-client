import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { LayoutService } from '@core/services/layout.service';
import { TabsPage } from './tabs.page';

describe('TabsPage', () => {
  let component: TabsPage;

  beforeEach(() => {
    component = new TabsPage(MockService(LayoutService), MockService(Router));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
