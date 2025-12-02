import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface ActualizarUsuario {
  username: string;
  newUserName: string;
  password: string;
  status: boolean | null;
  nuevoCorreo: string;
  rol: string;
  firma?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ActualizarUsuarioService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  actualizarUsuario(actualizarUsuario: ActualizarUsuario):Observable<any> {
    return this.http.put(
      `${this.apiUrl}API/v1/USUARIOS/crearUsuarios/actualizarUsuario`,
      actualizarUsuario
    );
  }
}
