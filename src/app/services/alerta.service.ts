import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export type AlertaTipo = 'success' | 'info' | 'warning' | 'danger';

export interface AlertaMensaje {
  title: string;
  message: string;
  type: AlertaTipo;
}

@Injectable({
  providedIn: 'root',
})
export class AlertaService {
  private alertaSubject = new Subject<AlertaMensaje[]>();
  private alertas: AlertaMensaje[] = [];

  get alerta$(): Observable<AlertaMensaje[]> {
    return this.alertaSubject.asObservable();
  }

  mostrarAlerta(alerta: AlertaMensaje) {
    this.alertas.push(alerta);
    this.alertaSubject.next([...this.alertas]);
    console.log("Alerta mostrada")
    setTimeout(() => {
      this.cerrarAlerta(alerta);
    }, 10000);
  }

  cerrarAlerta(alerta: AlertaMensaje): void {
    this.alertas = this.alertas.filter((a) => a !== alerta);
    this.alertaSubject.next([...this.alertas]);
  }
}
