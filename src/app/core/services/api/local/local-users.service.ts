import { Injectable } from '@angular/core';
import { UserStatus } from '@shared/models/user/enums/user-status.enum';
import { User, UserOverview, UserUnsensitive } from '@shared/models/user/interfaces/user.interface';
import { Observable } from 'rxjs';
import { Users } from '../users/users.interface';
import { DemoDbService, DemoUser } from './demo-db.service';

/** The demo account can never be removed or locked out, or nobody could log in again. */
@Injectable({
  providedIn: 'root'
})
export class LocalUsersService implements Users {
  public constructor(private readonly db: DemoDbService) {}

  public getAll(): Observable<User[]> {
    return this.db.select((data) => data.users.map((user) => this.toUser(user)));
  }

  public getOverview(): Observable<UserOverview[]> {
    return this.getAll();
  }

  public getAllUnsensitive(): Observable<UserUnsensitive[]> {
    return this.db.select((data) => data.users.filter((user) => user.firstName && user.lastName).map(({ id, firstName, lastName }) => ({ id, firstName, lastName })));
  }

  public getById(id: string): Observable<User> {
    return this.db.select((data) => {
      const user = data.users.find((item) => item.id === id);
      return user ? this.toUser(user) : null;
    });
  }

  public add(user: User): Observable<string> {
    return this.db.mutate((data) => {
      data.users.push({ ...user, joined: this.toDateString(user.joined ?? new Date()) });
      return user.id;
    });
  }

  public update(user: Partial<User>): Observable<string> {
    return this.db.mutate((data) => {
      const { role, status, joined, ...details } = user;
      const stored = data.users.find((item) => item.id === user.id);
      Object.assign(stored, details);

      if (stored.id !== DemoDbService.DEMO_USER_ID) {
        if (role) stored.role = role;
        if (status) stored.status = status;
      }
      if (joined) stored.joined = this.toDateString(joined);

      return stored.id;
    });
  }

  public updateStatus(id: string, status: UserStatus): Observable<string> {
    return this.db.mutate((data) => {
      if (id !== DemoDbService.DEMO_USER_ID) {
        data.users.find((item) => item.id === id).status = status;
      }
      return id;
    });
  }

  public delete(id: string): Observable<string> {
    return this.db.mutate((data) => {
      if (id !== DemoDbService.DEMO_USER_ID) {
        data.users = data.users.filter((item) => item.id !== id);
      }
      return id;
    });
  }

  private toUser({ joined, ...user }: DemoUser): User {
    return { ...user, joined: new Date(joined) };
  }

  private toDateString(date: Date): string {
    return new Date(date).toISOString().slice(0, 10);
  }
}
