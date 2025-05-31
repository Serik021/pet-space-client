import { EnvironmentProviders, Provider } from '@angular/core';
import { INITIALIZERS } from '@core/initializers';
import { INTERCEPTORS } from '@core/interceptors';
import { UserService } from '@core/services/user/user.service';
import { UserMapper } from '@core/services/user/user.mapper';
import { AuthService } from '@core/services/auth/auth.service';
import { AuthMapper } from '@core/services/auth/auth.mapper';
import { LoggerService } from '@core/logger/logger.service';
import { PlatformService } from '@core/services/platform.service';
import { StorageService } from '@core/services/storage/storage.service';
import { I18nService } from '@core/i18n/i18n.service';
import { I18nResolver } from '@core/i18n/i18n.resolver';
import { ApiService } from '@core/services/api.service';
import { ModalService } from '@core/services/modal.service';
import { ModalAnimationService } from '@shared/modals/modal-animation.service';
import { UnauthorizedService } from '@core/services/unauthorized.service';
import { ThemeService } from '@core/services/theme.service';
import { AlertService } from '@core/services/alert-service';
import { LayoutService } from '@core/services/layout.service';
import { ImagesService } from '@core/services/images.service';
import { MeasurementUnitService } from '@core/services/measurement-unit.service';

const SERVICES = [
  ApiService,
  AuthService,
  UnauthorizedService,
  UserService,
  LoggerService,
  PlatformService,
  StorageService,
  I18nService,
  ModalService,
  ModalAnimationService,
  ThemeService,
  AlertService,
  LayoutService,
  ImagesService,
  MeasurementUnitService,
];

const MAPPERS = [AuthMapper, UserMapper];
const RESOLVERS = [I18nResolver];

export function provideCore(): (EnvironmentProviders | Provider)[] {
  return [...INITIALIZERS, ...INTERCEPTORS, ...SERVICES, ...MAPPERS, ...RESOLVERS];
}
