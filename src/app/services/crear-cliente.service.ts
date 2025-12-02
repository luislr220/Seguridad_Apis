import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/enviroment';

export interface Cliente {
  nombre: string;
  apellido: string;
  correo_electronico: string;
  direccion: string;
  telefono: string;
  firma?: string;
}
@Injectable({
  providedIn: 'root',
})
export class CrearClienteService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  crearCliente(cliente: Cliente): Observable<any> {
    return this.http.post(`${this.apiUrl}API/v1/clientes/crear`, cliente);
  }
}
