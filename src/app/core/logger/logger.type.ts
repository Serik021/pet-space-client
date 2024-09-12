export interface LoggerTransport {
  log<T>(level: LogLevel, message: string, context?: T): void;
}

export enum LogLevel {
  log = 'log',
  info = 'info',
  warn = 'warn',
  error = 'error',
  fatal = 'fatal',
}
