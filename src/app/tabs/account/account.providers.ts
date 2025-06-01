import { PlacesService } from '@tabs/account/services/places/places.service';
import { PlacesMapper } from '@tabs/account/services/places/places.mapper';
import { PlacesApiService } from '@tabs/account/services/places/places-api.service';

const API_SERVICES = [PlacesApiService];
const SERVICES = [PlacesService];
const MAPPERS = [PlacesMapper];

export const accountProviders = [...API_SERVICES, ...SERVICES, MAPPERS];
