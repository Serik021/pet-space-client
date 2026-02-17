import { effect, Injectable, linkedSignal, WritableSignal, inject } from '@angular/core';
import { MeasurementUnit, MeasurementUnitTitle } from '@shared/enums/measurements-unit.enum';
import { StorageService } from '@core/services/storage/storage.service';
import { StorageKeys } from '@core/services/storage/storage-keys';

@Injectable({ providedIn: 'root' })
export class MeasurementUnitService {
  private storageService = inject(StorageService);

  public measurementUnit!: WritableSignal<MeasurementUnit>;
  public selectedMeasurementUnitTitle = linkedSignal(() => MeasurementUnitTitle[this.measurementUnit()]);

  constructor() {
    effect(() => this.storageService.set(StorageKeys.MeasurementUnit, this.measurementUnit()));
  }
}
