import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface Usuario {
  username: string;
  password: string;
  status: boolean | null;
  correoElectronico: string;
  rol: string;
  firma?: string;
}



@Injectable({
  providedIn: 'root',
})
export class CrearUsuarioService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  crearUsuario(usuario: Usuario): Observable<any> {
    return this.http.post(
      `${this.apiUrl}API/v1/USUARIOS/crearUsuarios/crearUsuario`,
      usuario
    );
  }
}
