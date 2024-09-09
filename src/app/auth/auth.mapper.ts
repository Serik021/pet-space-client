import { Injectable } from '@angular/core';
import { AuthSession } from '@auth/models/auth-session.model';
import { AuthResponse } from '@auth/models/auth-response.model';
import { validateSync } from 'class-validator';
import { validationErrorListToString } from '@core/helpers/class-validator';

@Injectable()
export class AuthMapper {
  public mapResponse(response: AuthResponse): AuthSession {
    if (!response) {
      throw new TypeError('Not valid response type');
    }

    const auth = new AuthSession(response);
    const errors = validateSync(auth);

    if (errors.length) {
      throw new TypeError('Validation error: ' + validationErrorListToString(errors));
    }

    return auth;
  }
}
