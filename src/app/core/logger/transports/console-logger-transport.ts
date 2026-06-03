/* eslint-disable no-console */
import { LoggerTransport, LogLevel } from '@core/logger/logger.type';

export class ConsoleLoggerTransport implements LoggerTransport {
  public log<T>(level: LogLevel, message: string, context?: T): void {
    const logArguments = context === undefined ? [message] : [message, context];

    switch (level) {
      case LogLevel.log:
        console.log(...logArguments);
        break;
      case LogLevel.info:
        console.info(...logArguments);
        break;
      case LogLevel.warn:
        console.warn(...logArguments);
        break;
      case LogLevel.error:
        console.error(...logArguments);
        break;
      case LogLevel.fatal:
        console.error(...(context === undefined ? ['[FATAL]: ' + message] : ['[FATAL]: ' + message, context]));
        break;
    }
  }
}
