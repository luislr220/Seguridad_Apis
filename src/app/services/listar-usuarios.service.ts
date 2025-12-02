import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface ListarUsuarios {
  username: string;
  pagina: number;
  tamanoPagina: number;
  firma: string;
}

export interface EliminarUsuario {
  username: string;
  firma: string;
}

@Injectable({
  providedIn: 'root',
})
export class ListarUsuariosService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  listarUsuarios(listarUsuarios: ListarUsuarios) {
    let params = new HttpParams()
      .set('username', listarUsuarios.username)
      .set('pagina', listarUsuarios.pagina.toString())
      .set('tamanoPagina', listarUsuarios.tamanoPagina.toString())
      .set('firma', listarUsuarios.firma);

    return this.http.get<any>(
      `${this.apiUrl}API/v1/USUARIOS/crearUsuarios/listarUsers`,
      { params }
    );
  }

  eliminarUsuario(eliminarUsuario: EliminarUsuario): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/API/v1/USUARIOS/crearUsuarios/eliminarUsuario`,
      { body: eliminarUsuario }
    );
  }
}
