import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/enviroment';

export interface IniciarSesion {
  usuario: string;
  password: string;
  firma: string;
}

@Injectable({
  providedIn: 'root',
})
export class SesionService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private router: Router) {}

  iniciarSesion(sesion: IniciarSesion) {
    return this.http.post<string>(
      `${this.apiUrl}API/v1/USUARIOS/login`,
      sesion
    );
  }

  verificarOTP(otpRequest: { usuario: string; otp: string }) {
    return this.http.post(
      `${this.apiUrl}/API/v1/USUARIOS/verifyOTP`,
      otpRequest
    );
  }

  cerrarSesion() {
    localStorage.removeItem('nameUsu');
    localStorage.removeItem('correoUsu');
    localStorage.removeItem('rolUsu');
    this.router.navigate(['/']);
  }
}
