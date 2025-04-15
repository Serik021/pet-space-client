import { WritableSignal } from '@angular/core';
import { ElementRef } from '@angular/core';

export function mockSignal<T>(initial: T): WritableSignal<T> {
  let value = initial;

  const mock = (): T => value;

  mock.set = jasmine.createSpy('set').and.callFake((newValue: T) => {
    value = newValue;
  });

  mock.update = jasmine.createSpy('update').and.callFake((fn: (val: T) => T) => {
    value = fn(value);
  });

  mock.mutate = jasmine.createSpy('mutate').and.callFake((fn: (val: T) => void) => {
    fn(value);
  });

  return mock as unknown as WritableSignal<T>;
}

export function mockElementRef<T>(element: Partial<T>): ElementRef<T> {
  return {
    nativeElement: element,
  } as ElementRef<T>;
}
