/* eslint-disable @typescript-eslint/no-explicit-any */
import { Observable, of } from 'rxjs';
import { tap, shareReplay } from 'rxjs/operators';

/**
 * Cache entry with expiration
 */
interface CacheEntry<T> {
  value: T;
  timestamp: number;
}

export class HttpCache {
  private static caches: Map<string, Map<string, CacheEntry<any>>> = new Map();
  private static defaultTTL = 10 * 60 * 1000; // 10 minutes default

  public static clear(namespace: string, key?: string): void {
    const namespaceCache = HttpCache.caches.get(namespace);

    if (!namespaceCache) {
      return;
    }

    if (key) {
      namespaceCache.delete(key);
      return;
    }

    HttpCache.caches.delete(namespace);
  }

  public static clearAll(): void {
    HttpCache.caches.clear();
  }

  /**
   * Decorator for caching HTTP responses
   */
  public static cache<T>(namespace: string, urlSelector: (...args: any) => string, ttl: number = HttpCache.defaultTTL) {
    return function (
      target: any,
      propertyKey: string,
      descriptor: TypedPropertyDescriptor<(...args: any[]) => Observable<T>>
    ) {
      const originalMethod = descriptor.value!;

      descriptor.value = function (...args: Parameters<typeof originalMethod>): Observable<T> {
        const url = urlSelector(...args);

        // Get or create cache for this namespace
        if (!HttpCache.caches.has(namespace)) {
          HttpCache.caches.set(namespace, new Map());
        }

        const cache = HttpCache.caches.get(namespace)!;

        // Check for cached value
        const entry = cache.get(url);

        if (entry && Date.now() - entry.timestamp < ttl) {
          return of(entry.value);
        }

        // No valid cache, call original method
        return originalMethod.apply(this, args).pipe(
          tap(response => {
            // Store in cache
            cache.set(url, {
              value: response,
              timestamp: Date.now(),
            });
          }),
          shareReplay({ bufferSize: 1, refCount: true })
        );
      };

      return descriptor;
    };
  }

  public static setCache<T>(namespace: string, url: string, response: T): void {
    if (!HttpCache.caches.has(namespace)) {
      HttpCache.caches.set(namespace, new Map());
    }

    const cache = HttpCache.caches.get(namespace);

    cache!.set(url, {
      value: response,
      timestamp: Date.now(),
    });
  }

  public static getNamespaceCache<T>(namespace: string): Map<string, CacheEntry<T>> | undefined {
    return HttpCache.caches.get(namespace);
  }

  public static getCache<T>(namespace: string, key: string): CacheEntry<T> | undefined {
    return HttpCache.caches.get(namespace)?.get(key);
  }
}
