import { LoadingController, NavController } from '@ionic/angular/standalone';
import { AuthService } from '@auth/services/auth/auth.service';
import { StorageService } from '@auth/services/storage/storage.service';
import { ModalService } from '@auth/services/modal.service';
import { NewPasswordComponent } from './new-password.component';

describe('NewPasswordComponent', () => {
  let component: NewPasswordComponent;

  beforeEach(() => {
    component = new NewPasswordComponent(
      jasmine.createSpyObj<LoadingController>(['create']),
      jasmine.createSpyObj<AuthService>(['login']),
      jasmine.createSpyObj<StorageService>(['get', 'remove']),
      jasmine.createSpyObj<NavController>(['navigateForward']),
      jasmine.createSpyObj<ModalService>(['success'])
    );
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
