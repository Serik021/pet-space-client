import { PetService } from '@tabs/pet/services/pet/pet.service';
import { PetMapper } from '@tabs/pet/services/pet/pet.mapper';
import { PetApiService } from '@tabs/pet/services/pet/pet-api.service';
import { MedicalEventApiService } from '@tabs/pet/services/medical-event/medical-event-api.service';
import { MedicalEventService } from '@tabs/pet/services/medical-event/medical-event.service';
import { MedicalEventMapper } from '@tabs/pet/services/medical-event/medical-event.mapper';

const API_SERVICES = [PetApiService, MedicalEventApiService];
const SERVICES = [PetService, MedicalEventService];
const MAPPERS = [PetMapper, MedicalEventMapper];

export const petProviders = [...API_SERVICES, ...SERVICES, ...MAPPERS];
