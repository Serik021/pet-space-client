import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  constructor(private storage: Storage) {}

  public get<T>(key: string): Promise<T> {
    return this.storage?.get(key) ?? Promise.resolve(null);
  }

  public set<T>(key: string, value: T): Promise<T> {
    return this.storage?.set(key, value) ?? Promise.resolve(null);
  }

  public remove(key: string): Promise<unknown> {
    return this.storage?.remove(key) ?? Promise.resolve(null);
  }

  public clear(): Promise<void> {
    return this.storage?.clear() ?? Promise.resolve();
  }
}
