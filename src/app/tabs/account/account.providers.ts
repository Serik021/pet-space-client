import { PlacesService } from '@tabs/account/services/places.service';
import { PlacesMapper } from '@tabs/account/services/places.mapper';

const SERVICES = [PlacesService];
const MAPPERS = [PlacesMapper];

export const accountProviders = [...SERVICES, MAPPERS];
