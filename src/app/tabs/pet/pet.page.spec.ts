import { PetPage } from './pet.page';

describe('PetPage', () => {
  let component: PetPage;

  beforeEach(() => {
    component = new PetPage();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
