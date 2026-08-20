import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface AdminLoginResponse {
  success: boolean;
  token: string;
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  login(
    email: string,
    password: string
  ): Observable<AdminLoginResponse> {

    return this.http
      .post<AdminLoginResponse>(
        `${this.apiUrl}/login`,
        {
          email,
          password
        }
      )
      .pipe(
        tap(response => {

          if (
            response.success &&
            response.token
          ) {

            localStorage.setItem(
              'aaam_admin_token',
              response.token
            );

            localStorage.setItem(
              'aaam_admin',
              JSON.stringify(response.admin)
            );

          }

        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem(
      'aaam_admin_token'
    );
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {

    localStorage.removeItem(
      'aaam_admin_token'
    );

    localStorage.removeItem(
      'aaam_admin'
    );

  }
}