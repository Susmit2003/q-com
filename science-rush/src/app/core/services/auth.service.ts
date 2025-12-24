import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  
  // We check if the User Profile exists in LocalStorage to know if we are logged in.
  // (We can't check the Token anymore because it's hidden in an HttpOnly cookie)
  private loggedIn = new BehaviorSubject<boolean>(!!this.getUser());
  isLoggedIn$ = this.loggedIn.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  // --- 1. LOGIN ---
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response.status === 'success') {
          this.handleAuthSuccess(response.data.user);
        }
      })
    );
  }

  // --- 2. SIGNUP (Restored) ---
  signup(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/signup`, data).pipe(
      tap(response => {
        if (response.status === 'success') {
          this.handleAuthSuccess(response.data.user);
        }
      })
    );
  }

  // --- 3. LOGOUT ---
  logout(): void {
    // 1. Tell Backend to clear the cookie
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe();
    
    // 2. Clear Frontend Data
    localStorage.removeItem('science_rush_user');
    this.loggedIn.next(false);
    this.router.navigate(['/auth/login']);
  }

  // --- 4. HELPERS ---
  
  // Saves user profile (Token is handled by Browser Cookie automatically)
  private handleAuthSuccess(user: any) {
    localStorage.setItem('science_rush_user', JSON.stringify(user));
    this.loggedIn.next(true);
  }

  getUser(): any {
    const userStr = localStorage.getItem('science_rush_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getUser();
  }
}