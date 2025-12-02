import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface ListarClientes {
  correoElectronico: string;
  fechaRegistroInicio: string | null;
  fechaRegistroFin: string | null;
  estatus: boolean;
  pagina: number;
  tamanoPagina: number;
  firma: string;
}

export interface EliminarCliente {
  correo_electronico: string;
  firma: string;
}

@Injectable({
  providedIn: 'root',
})
export class ListarClientesService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  listarCliente(listarCliente: ListarClientes): Observable<any> {
    let params = new HttpParams()
      .set('correoElectronico', listarCliente.correoElectronico)
      .set('fechaRegistroInicio', listarCliente.fechaRegistroInicio ?? '')
      .set('fechaRegistroFin', listarCliente.fechaRegistroFin ?? '')
      .set('estatus', listarCliente.estatus.toString())
      .set('pagina', listarCliente.pagina.toString())
      .set('tamanoPagina', listarCliente.tamanoPagina.toString())
      .set('firma', listarCliente.firma);
    return this.http.get<any>(`${this.apiUrl}API/v1/clientes/listarClientes`, {
      params,
    });
  }

  eliminarCliente(eliminarCliente: EliminarCliente): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}API/v1/clientes/eliminar`, {
      body: eliminarCliente,
    });
  }
}
