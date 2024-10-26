import { FormBuilder } from '@angular/forms';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { MockService } from 'ng-mocks';
import { AuthService } from '@auth/services/auth/auth.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { ModalService } from '@auth/services/modal.service';
import { NewPasswordComponent } from './new-password.component';

describe('NewPasswordComponent', () => {
  let component: NewPasswordComponent;

  beforeEach(() => {
    component = new NewPasswordComponent(
      MockService(FormBuilder),
      MockService(LoadingController),
      MockService(AuthService),
      MockService(StorageService),
      MockService(NavController),
      MockService(ModalService)
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
