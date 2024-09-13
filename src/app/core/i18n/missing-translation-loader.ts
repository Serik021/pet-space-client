import { MissingTranslationHandler, MissingTranslationHandlerParams } from '@ngx-translate/core';
import { LoggerService } from '@core/logger/logger.service';

export class CustomMissingTranslationHandler implements MissingTranslationHandler {
  constructor(private loggerService: LoggerService) {}

  public handle(params: MissingTranslationHandlerParams): string {
    this.loggerService.warn(`Missing translation for key: ${params.key}`);

    return params.key;
  }
}
