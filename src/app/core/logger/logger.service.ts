import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { LogLevel, LoggerTransport } from '@core/logger/logger.type';
import { environment } from '@environment';
import { ConsoleLoggerTransport } from '@core/logger/transports/console-logger-transport';

@Injectable({
  providedIn: 'root',
})
export class LoggerService {
  private readonly transports: LoggerTransport[] = [];

  public setLoggerTransports(): void {
    if (environment.featureFlags.enableConsoleLogger) {
      this.addTransport(new ConsoleLoggerTransport());
    }
  }

  private addTransport(transport: LoggerTransport): void {
    this.transports.push(transport);
  }

  private baseLog(level: LogLevel, message: string, context?: unknown): void {
    this.transports.forEach(transport => transport.log(level, message, context));
  }

  public log(message: string, context?: unknown): void {
    this.baseLog(LogLevel.log, message, context);
  }

  public info(message: string, context?: unknown): void {
    this.baseLog(LogLevel.info, message, context);
  }

  public warn(message: string, context?: unknown): void {
    this.baseLog(LogLevel.warn, message, context);
  }

  public error(message: string, context?: unknown): void {
    this.baseLog(LogLevel.error, message, context);
  }

  public fatal(message: string, context?: unknown): void {
    this.baseLog(LogLevel.fatal, message, context);
  }

  public httpFatal(message: string, error: Error): void {
    if (this.isClientError(error)) {
      return this.warn(message, error);
    }

    return this.fatal(message, error);
  }

  private isClientError(error: Error): boolean {
    return error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500;
  }
}
