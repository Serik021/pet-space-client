import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UnauthorizedService {
  private httpBackend = inject(HttpBackend);
  public http = new HttpClient(this.httpBackend);
}
