import { PlacesService } from '@tabs/account/services/places/places.service';
import { PlacesMapper } from '@tabs/account/services/places/places.mapper';

const SERVICES = [PlacesService];
const MAPPERS = [PlacesMapper];

export const accountProviders = [...SERVICES, MAPPERS];
