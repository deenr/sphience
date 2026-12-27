import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, defer, delay, of, throwError } from 'rxjs';
import { LocalStorageService } from '../../local-storage.service';
import { Authentication } from '../authentication/authentication.interface';
import { DEMO_CREDENTIALS } from './demo-credentials';
import { DemoDbService } from './demo-db.service';

/** Only the demo account can log in. This protects nothing: all data lives in the visitor's own browser. */
@Injectable({
  providedIn: 'root'
})
export class LocalAuthenticationService implements Authentication {
  private readonly session: BehaviorSubject<boolean>;

  public constructor(private readonly db: DemoDbService, private readonly localStorageService: LocalStorageService) {
    this.session = new BehaviorSubject<boolean>(localStorageService.getItem(LocalStorageService.USER_ID) === DemoDbService.DEMO_USER_ID);
  }

  public getCurrentSession(): Observable<boolean> {
    return this.session.asObservable();
  }

  public signIn(email: string, password: string): Observable<string> {
    return defer(() => {
      if (email.trim().toLowerCase() !== DEMO_CREDENTIALS.email || password !== DEMO_CREDENTIALS.password) {
        return throwError(() => new Error('Incorrect email or password'));
      }

      const { id, role } = this.db.snapshot.users.find((user) => user.id === DemoDbService.DEMO_USER_ID);
      this.localStorageService.setItem(LocalStorageService.USER_ID, id);
      this.localStorageService.setItem(LocalStorageService.USER_ROLE, role);
      this.session.next(true);

      return of(id);
    }).pipe(delay(0));
  }

  public signOut(): Observable<void> {
    return defer(() => {
      this.localStorageService.removeItem(LocalStorageService.USER_ID);
      this.localStorageService.removeItem(LocalStorageService.USER_ROLE);
      this.session.next(false);

      return of(undefined);
    });
  }
}
