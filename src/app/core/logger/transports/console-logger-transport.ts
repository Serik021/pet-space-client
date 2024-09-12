/* eslint-disable no-console */
import { LoggerTransport, LogLevel } from '@core/logger/logger.type';

export class ConsoleLoggerTransport implements LoggerTransport {
  public log<T>(level: LogLevel, message: string, context?: T): void {
    switch (level) {
      case LogLevel.log:
        console.log(message, context);
        break;
      case LogLevel.info:
        console.info(message, context);
        break;
      case LogLevel.warn:
        console.warn(message, context);
        break;
      case LogLevel.error:
        console.error(message, context);
        break;
      case LogLevel.fatal:
        console.error('[FATAL]: ' + message, context);
        break;
    }
  }
}
