interface CacheEntry<T> {
  value: T;
  timestamp: number;
}

export class TimeBasedCache<T> {
  private cache: Map<string, CacheEntry<T>> = new Map();
  private cacheTTL = 10 * 60 * 1000; // 10 minutes in milliseconds

  public set(key: string, params: string, value: T): void {
    this.cache.set(`${key}:${params}`, {
      value,
      timestamp: Date.now(),
    });
  }

  public get(key: string, params: string): T | undefined {
    const entry = this.cache.get(key + params);

    if (!entry) {
      return undefined;
    }

    const isExpired = Date.now() - entry.timestamp > this.cacheTTL;

    if (isExpired) {
      this.cache.delete(key + params);
      return undefined;
    }

    return entry.value;
  }
}
