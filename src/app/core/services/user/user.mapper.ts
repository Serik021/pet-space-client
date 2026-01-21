import { Injectable } from '@angular/core';
import { validateSync } from 'class-validator';
import { mapErrorListToString } from '@shared/helpers/class-validator';
import { User } from '@tabs/account/models/user';
import { UserProfile } from '@tabs/account/models/user-profile.model';

@Injectable({ providedIn: 'root' })
export class UserMapper {
  public mapResponse(response: UserProfile): User {
    if (!response) {
      throw new TypeError('Not valid response type');
    }

    const user = new User(response);
    const errors = validateSync(user);

    if (errors.length) {
      throw new TypeError(mapErrorListToString(errors));
    }

    return user;
  }
}
