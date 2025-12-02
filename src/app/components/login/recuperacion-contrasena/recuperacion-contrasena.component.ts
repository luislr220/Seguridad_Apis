import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RecuperacionCorreoService } from '../../../services/recuperacion-correo.service';
import { AlertaService } from '../../../services/alerta.service';

@Component({
  selector: 'app-recuperacion-contrasena',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './recuperacion-contrasena.component.html',
  styleUrl: './recuperacion-contrasena.component.css',
})
export class RecuperacionContrasenaComponent {
  metodoRecuperacion: 'correo' | 'telefono' = 'correo';
  correo: string = '';
  telefono: string = '';
  estaCargando: boolean = false;
  error: string = '';
  mensajeExito: string = '';

  constructor(
    private router: Router,
    private recuperacionService: RecuperacionCorreoService,
    private alertaService: AlertaService
  ) {}

  cambiarMetodo(metodo: 'correo' | 'telefono') {
    this.metodoRecuperacion = metodo;
    this.error = '';
  }

  onSubmit() {
    if (this.metodoRecuperacion === 'correo' && !this.correo) {
      this.error = 'Por favor, ingresa tu correo electrónico';
      return;
    }

    this.estaCargando = true;

    if (this.metodoRecuperacion === 'correo') {
      this.recuperacionService.recuperarPorCorreo(this.correo).subscribe({
        next: (response) => {
          this.estaCargando = false;
          this.mensajeExito = response;
          console.log(response);
          ('Se ha enviado un correo con las instrucciones para recuperar tu contraseña');

          this.alertaService.mostrarAlerta({
            title: 'Exito!!!',
            message:
              'Se ha enviado un correo con las instrucciones para recuperar tu contraseña',
            type: 'success',
          });
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 5000);
        },
        error: (err) => {
          this.estaCargando = false;
          this.error = err.error?.mensaje || 'Error al procesar la solicitud';
          console.error('Error en recuperación:', err);

          this.alertaService.mostrarAlerta({
            title: 'Error',
            message: 'Error en la recuperación',
            type: 'danger',
          });
        },
      });
    } else {
      // Lógica para recuperación por teléfono si el hassani vergeuero lo pide
      this.estaCargando = false;
      this.error =
        'La recuperación por teléfono no está disponible en este momento';
    }
  }
}
