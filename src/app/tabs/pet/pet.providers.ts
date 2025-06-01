import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetMapper } from '@tabs/pet/services/pet/pet.mapper';
import { PetApiService } from '@tabs/pet/services/pet/pet-api.service';

const API_SERVICES = [PetApiService];
const SERVICES = [PetService];
const MAPPERS = [PetMapper];

export const petProviders = [...API_SERVICES, ...SERVICES, ...MAPPERS];
