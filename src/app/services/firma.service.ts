import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface CrearFirmaListarClientes {
  correoElectronico: string;
  fechaRegistroInicio: string | null;
  fechaRegistroFin: string | null;
  estatus: boolean;
  pagina: number;
  tamanoPagina: number;
}

export interface CrearFirmaListarUsuarios {
  username: string;
  pagina: number;
  tamanoPagina: number;
}

export interface ClienteFirma {
  correoActual: string;
  nombre: string;
  apellido: string;
  nuevoCorreo: string;
  direccion: string;
  telefono: string;
  estado?: boolean | null;
}

export interface InicioSesion {
  usuario: string;
  password: string;
}

export interface UsuarioFirma {
  username: string;
  newUserName: string;
  password: string;
  status?: boolean | null;
  correoElectronico: string;
  nuevoCorreo: string;
  rol: string;
}

@Injectable({
  providedIn: 'root',
})
export class FirmaService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  generarFirmaListarCliente(
    listaFirma: CrearFirmaListarClientes
  ): Observable<any> {
    return this.http.post<string>(
      `${this.apiUrl}firma/generar-firma-paginado`,
      listaFirma
    );
  }

  generarFirmaListarUsuarios(
    listaUsuFirma: CrearFirmaListarUsuarios
  ): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}firma-usuario/generar-firma-paginado-usuarios`,
      listaUsuFirma
    );
  }

  generarFirmaCrearCliente(clienteFirma: ClienteFirma): Observable<any> {
    return this.http.post<string>(
      `${this.apiUrl}firma/generar-firma`,
      clienteFirma
    );
  }

  generarFirmaUsuarioLogin(firmaLogin: InicioSesion): Observable<any> {
    return this.http.post<string>(
      `${this.apiUrl}firma-usuario/generar-firma-login`,
      firmaLogin
    );
  }

  generarFirmaUsuario(usuarioFirma: UsuarioFirma): Observable<any> {
    return this.http.post(
      `${this.apiUrl}firma-usuario/generar-firma`,
      usuarioFirma
    );
  }
}
