import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface ActualizarCliente {
  correoActual: string;
  nombre: string;
  apellido: string;
  nuevoCorreo: string;
  direccion: string;
  telefono: string;
  estado?: boolean;
  firma: string;
}

@Injectable({
  providedIn: 'root',
})
export class ActualizarClienteService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  actualizarCliente(actualizar: ActualizarCliente): Observable<any> {
    return this.http.put(
      `${this.apiUrl}API/v1/clientes/actualizar`,
      actualizar
    );
  }
}
