import { Provider } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, NavController } from '@ionic/angular/standalone';
import { mockInjectionContext } from '@shared/helpers/mock-injection-context';
import { LoggerService } from '@core/logger/logger.service';
import { PetService } from '@tabs/pet/services/pet/pet.service';
import { CreatePetProfileComponent } from './create-pet-profile.component';

describe('CreateProfileComponent', () => {
  let component: CreatePetProfileComponent;

  beforeEach(() => {
    const providers: Provider[] = [
      { provide: Router, useValue: jasmine.createSpyObj<Router>(['getCurrentNavigation']) },
      { provide: LoadingController, useValue: jasmine.createSpyObj<LoadingController>(['create']) },
      { provide: NavController, useValue: jasmine.createSpyObj<NavController>(['navigateRoot']) },
      { provide: LoggerService, useValue: jasmine.createSpyObj<LoggerService>(['httpFatal']) },
      {
        provide: PetService,
        useValue: jasmine.createSpyObj<PetService>([
          'createPetProfile',
          'getPetTypes',
          'getBreeds',
          'getGenders',
          'getColors',
        ]),
      },
    ];

    const context = mockInjectionContext(providers);

    context(() => {
      component = new CreatePetProfileComponent(
        jasmine.createSpyObj<Router>(['getCurrentNavigation']),
        jasmine.createSpyObj<LoadingController>(['create']),
        jasmine.createSpyObj<NavController>(['navigateRoot']),
        jasmine.createSpyObj<LoggerService>(['httpFatal']),
        jasmine.createSpyObj<PetService>(['createPetProfile', 'getPetTypes', 'getBreeds', 'getGenders', 'getColors'])
      );
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
