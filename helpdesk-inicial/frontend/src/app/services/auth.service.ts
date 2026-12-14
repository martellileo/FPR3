import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  // private router = inject(Router)

  login(email: string, senha: string) {
    return this.http
      .post<{
        access_token: string;
      }>(`${environment.apiUrl}/auth/login`, { email, senha })
      .pipe(tap((res) => localStorage.setItem('token', res.access_token)));
  }

  logout() {
    localStorage.removeItem('token')
  }
}
