import { Component } from '@angular/core';
import { AlertaMensaje, AlertaService, AlertaTipo } from '../../services/alerta.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alerta',
  imports: [CommonModule],
  templateUrl: './alerta.component.html',
  styleUrl: './alerta.component.css',
})
export class AlertaComponent {
  alertas: AlertaMensaje[] = [];
  dismissible: boolean = true;

  constructor(private alertaService: AlertaService) {}

  ngOnInit(): void {
    this.alertaService.alerta$.subscribe((alerta) => {
      this.alertas = alerta;
    });
  }

  close(alerta: AlertaMensaje): void {
    this.alertaService.cerrarAlerta(alerta);
  }

  getAlertClass(alerta: AlertaMensaje): string {
    const classes: { [key in AlertaTipo]: string } = {
      success: 'alert-success',
      danger: 'alert-danger',
      warning: 'alert-warning',
      info: 'alert-info',
    };

    return classes[alerta.type];
  }
}
