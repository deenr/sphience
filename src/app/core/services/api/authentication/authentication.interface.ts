import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export const AUTHENTICATION = new InjectionToken<Authentication>('Authentication');

export interface Authentication {
  getCurrentSession(): Observable<boolean>;
  /** Emits the id of the signed-in user. */
  signIn(email: string, password: string): Observable<string>;
  signOut(): Observable<void>;
}
