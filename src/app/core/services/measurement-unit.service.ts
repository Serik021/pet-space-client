import { effect, Injectable, linkedSignal, WritableSignal } from '@angular/core';
import { MeasurementUnit, MeasurementUnitTitle } from '@shared/enums/measurements-unit.enum';
import { StorageService } from '@core/services/storage/storage.service';
import { MEASUREMENT_UNIT } from '@core/services/storage/storage-keys';

@Injectable()
export class MeasurementUnitService {
  public measurementUnit!: WritableSignal<MeasurementUnit>;
  public selectedMeasurementUnitTitle = linkedSignal(() => MeasurementUnitTitle[this.measurementUnit()]);

  constructor(private storageService: StorageService) {
    effect(() => this.storageService.set(MEASUREMENT_UNIT, this.measurementUnit()));
  }
}
