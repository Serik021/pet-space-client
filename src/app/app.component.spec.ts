import { BehaviorSubject } from 'rxjs';
import { ThemeService } from '@auth/services/theme.service';
import { PlatformService } from '@auth/services/platform.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component: AppComponent;

  beforeEach(() => {
    component = new AppComponent(
      jasmine.createSpyObj<ThemeService>([], { darkMode$: new BehaviorSubject(false) }),
      jasmine.createSpyObj<PlatformService>(['getDocument'])
    );
  });

  it('should create the app', async () => {
    expect(component).toBeTruthy();
  });
});
