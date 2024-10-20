import { Injectable } from '@angular/core';
import { AuthResponse } from '@auth/models/auth-response.model';
import { AuthSession } from '@auth/models/auth-session.model';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';

@Injectable({
  providedIn: 'root',
})
export class AuthMapper {
  public mapResponse(response: AuthResponse): AuthSession {
    if (!response) {
      throw new TypeError('Not valid response type');
    }

    const auth = new AuthSession(response);
    const errors = validateSync(auth);

    if (errors.length) {
      throw new TypeError(mapErrorListToString(errors));
    }

    return auth;
  }
}
