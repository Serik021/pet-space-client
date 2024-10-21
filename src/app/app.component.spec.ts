import { MockService } from 'ng-mocks';
import { ThemeService } from '@auth/services/theme.service';
import { PlatformService } from '@auth/services/platform.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component: AppComponent;

  beforeEach(() => {
    component = new AppComponent(MockService(ThemeService), MockService(PlatformService));
  });

  it('should create the app', async () => {
    expect(component).toBeTruthy();
  });
});
