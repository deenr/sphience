import { Injectable } from '@angular/core';
import { UserRole } from '@shared/models/user/enums/user-role.enum';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  public constructor(private readonly localStorageService: LocalStorageService) {}

  public getCurrentRole(): UserRole {
    return this.localStorageService.getItem(LocalStorageService.USER_ROLE) as UserRole;
  }

  public hasPermission(permissions: UserRole[]): boolean {
    return permissions.includes(this.getCurrentRole());
  }
}
