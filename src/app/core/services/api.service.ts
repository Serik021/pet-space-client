/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { retry } from 'rxjs/operators';
import { environment } from '@environment';
import { buildQueryParams } from '@shared/helpers/query-params';

interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffFactor: number;
  retryableStatusCodes: number[];
}

interface RetryOptions {
  count: number;
  delay: (error: HttpErrorResponse, retryCount: number) => Observable<number>;
  resetOnSuccess?: boolean;
}

interface HttpOptions {
  params?: HttpParams;
  headers?: HttpHeaders;
  body: any | null;
}

interface HttpRequestOptions {
  params?: HttpParams | Record<string, string | number | boolean | ReadonlyArray<string | number | boolean>>;
  headers?: Record<string, string>;
  responseType?: 'arraybuffer' | 'blob' | 'json' | 'text';
  body?: any | null;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  private readonly defaultRetryConfig: RetryConfig = {
    maxRetries: 3,
    initialDelayMs: 1000,
    maxDelayMs: 30000,
    backoffFactor: 3,
    // 408	| Request Timeout
    // 429	| Too Many Requests
    // 500	| Internal Server Error
    // 502	| Bad Gateway
    // 503	| Service Unavailable
    // 504	| Gateway Timeout
    retryableStatusCodes: [408, 429, 500, 502, 503, 504],
  };

  /**
   * List of URL patterns for which retry should be skipped
   * Can be full URLs or partial URL patterns
   */
  private noRetryUrls: string[] = [environment.auth.revokeToken, environment.auth.refreshToken];

  /**
   * Check if a URL should skip retry logic
   * @param url URL to check
   * @returns boolean indicating if retry should be skipped
   */
  private shouldSkipRetry(url: string): boolean {
    return this.noRetryUrls.some(pattern => url.includes(pattern));
  }

  /**
   * Creates retry options with exponential backoff strategy
   * @param url The URL being requested
   * @param config Retry configuration
   * @returns RetryOptions for use with retry operator
   */
  private createRetryOptions(url: string, config: RetryConfig = this.defaultRetryConfig): RetryOptions {
    return {
      count: config.maxRetries,
      resetOnSuccess: true,
      delay: (error: HttpErrorResponse, retryAttempt: number): Observable<number> => {
        // Check if URL is in no-retry list
        if (this.shouldSkipRetry(url)) {
          return throwError(() => error);
        }

        // Check if status code is in retryable list
        if (error.status && !config.retryableStatusCodes.includes(error.status)) {
          return throwError(() => error);
        }

        // Calculate delay with exponential backoff
        const delayMs = Math.min(
          config.initialDelayMs * Math.pow(config.backoffFactor, retryAttempt - 1),
          config.maxDelayMs
        );

        // `Retry attempt ${retryAttempt} for ${url} after ${delayMs}ms`;
        return timer(delayMs);
      },
    };
  }

  private transformRequestOptions(options?: HttpRequestOptions): HttpOptions {
    const params = options?.params
      ? options.params instanceof HttpParams
        ? options.params
        : buildQueryParams(options.params)
      : undefined;
    const headers = new HttpHeaders(options?.headers || {});
    const body = options?.body || null;

    return {
      ...options,
      params,
      headers,
      body,
    };
  }

  public get<T>(url: string, options: HttpRequestOptions = {}, retryConfig?: RetryConfig): Observable<T> {
    return this.http
      .get<T>(url, this.transformRequestOptions(options))
      .pipe(retry(this.createRetryOptions(url, retryConfig)));
  }

  public getArrayBuffer(
    url: string,
    options: HttpRequestOptions = {},
    retryConfig?: RetryConfig
  ): Observable<ArrayBuffer> {
    return this.http
      .get(url, { ...this.transformRequestOptions(options), responseType: 'arraybuffer' })
      .pipe(retry(this.createRetryOptions(url, retryConfig)));
  }

  public post<T>(url: string, body: any = {}, options: HttpRequestOptions = {}): Observable<T> {
    return this.http.post<T>(url, body, this.transformRequestOptions(options));
  }

  public put<T>(url: string, body: any = {}, options: HttpRequestOptions = {}): Observable<T> {
    return this.http.put<T>(url, body, this.transformRequestOptions(options));
  }

  public delete<T>(url: string, options: HttpRequestOptions = {}): Observable<T> {
    return this.http.delete<T>(url, this.transformRequestOptions(options));
  }
}
