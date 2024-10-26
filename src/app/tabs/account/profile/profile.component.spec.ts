import { FormBuilder } from '@angular/forms';
import { ModalController } from '@ionic/angular/standalone';
import { PlacesService } from '@tabs/account/services/places.service';
import { LoggerService } from '@core/logger/logger.service';
import { MockService } from 'ng-mocks';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent', () => {
  let component: ProfileComponent;

  beforeEach(() => {
    component = new ProfileComponent(
      MockService(FormBuilder),
      MockService(PlacesService),
      MockService(ModalController),
      MockService(LoggerService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
