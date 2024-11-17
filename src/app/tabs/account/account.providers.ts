import { PlacesService } from '@tabs/account/services/places/places.service';
import { PlacesMapper } from '@tabs/account/services/places/places.mapper';
import { UserService } from '@tabs/account/services/user/user.service';
import { UserMapper } from '@tabs/account/services/user/user.mapper';

const SERVICES = [PlacesService, UserService];
const MAPPERS = [PlacesMapper, UserMapper];

export const accountProviders = [...SERVICES, MAPPERS];
