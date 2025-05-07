import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetMapper } from '@tabs/pet/services/pet/pet.mapper';

const SERVICES = [PetService];
const MAPPERS = [PetMapper];

export const petProviders = [...SERVICES, ...MAPPERS];
