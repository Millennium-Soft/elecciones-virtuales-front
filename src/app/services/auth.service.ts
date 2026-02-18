import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private loggedIn$ = new BehaviorSubject<boolean>(this.hasToken());

  constructor() {}

  private hasToken(): boolean {
    return !!localStorage.getItem('admin_session');
  }

  isLoggedIn$(): Observable<boolean> {
    return this.loggedIn$.asObservable();
  }

  login(usuario: string, clave: string): boolean {
    if (usuario === 'admon' && clave === 'elecciones2026') {
      localStorage.setItem('admin_session', 'true');
      this.loggedIn$.next(true);
      return true;
    }
    return false;
  }

  logout(): void {
    localStorage.removeItem('admin_session');
    this.loggedIn$.next(false);
  }
}
