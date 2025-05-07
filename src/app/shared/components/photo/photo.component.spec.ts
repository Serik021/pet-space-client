import { Provider } from '@angular/core';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { PhotoComponent } from './photo.component';

describe('PhotoComponent', () => {
  let component: PhotoComponent;

  beforeEach(() => {
    const providers: Provider[] = [];
    const context = mockInjectionContext(providers);

    context(() => {
      component = new PhotoComponent();
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
