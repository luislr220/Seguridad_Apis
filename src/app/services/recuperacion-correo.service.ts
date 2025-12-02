import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

@Injectable({
  providedIn: 'root',
})
export class RecuperacionCorreoService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  recuperarPorCorreo(email: string): Observable<string> {
    return this.http.post(
      `${this.apiUrl}API/v1/auth/forgot-password`,
      { email },
      {
        responseType: 'text',
      }
    );
  }
}
