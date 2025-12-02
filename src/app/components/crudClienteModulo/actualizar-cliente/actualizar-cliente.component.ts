import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteFirma, FirmaService } from '../../../services/firma.service';
import { ActualizarCliente, ActualizarClienteService } from '../../../services/actualizar-cliente.service';
import { AlertaService } from '../../../services/alerta.service';
import { NavbarComponent } from '../../navbar/navbar.component';

@Component({
  selector: 'app-actualizar-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './actualizar-cliente.component.html',
  styleUrl: './actualizar-cliente.component.css',
})
export class ActualizarClienteComponent {
  correoActual = '';
  nombre = '';
  apellido = '';
  nuevoCorreo = '';
  direccion = '';
  telefono = '';
  estado?: boolean;
  firma = '';
  modalActual = '';
  estaCargando = false;

  constructor(
    private firmaService: FirmaService,
    private actualizarClienteService: ActualizarClienteService,
    private alertaService: AlertaService
  ) {}

  mostrarModal(tipo: string) {
    this.modalActual = tipo;
    if (this.correoActual) {
      this.limpiarCamposExceptoCorreo();
    }
  }

  cerrarModal() {
    this.modalActual = '';
  }
  actualizarCorreo() {
    if (!this.correoActual || !this.nuevoCorreo) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El correo actual y el nuevo correo son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      correoActual: this.correoActual,
      nuevoCorreo: this.nuevoCorreo,
    });
  }
  actualizarNombre() {
    if (!this.correoActual || !this.nombre) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El correo actual y el nuevo nombre son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      correoActual: this.correoActual,
      nombre: this.nombre,
    });
  }
  actualizarApellido() {
    if (!this.correoActual || !this.apellido) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El correo actual y el nuevo apellido son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      correoActual: this.correoActual,
      apellido: this.apellido,
    });
  }
  actualizarDireccion() {
    if (!this.correoActual || !this.direccion) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El correo actual y la nueva dirección son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      correoActual: this.correoActual,
      direccion: this.direccion,
    });
  }

  actualizarTelefono() {
    if (!this.correoActual || !this.telefono) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El correo actual y el nuevo teléfono son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      correoActual: this.correoActual,
      telefono: this.telefono,
    });
  }

  actualizarEstado() {
    if (!this.correoActual || this.estado === undefined) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El correo actual y el nuevo estado son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      correoActual: this.correoActual,
      estado: this.estado,
    });
  }
  private prepararYEnviarActualizacion(
    datosParciales: Partial<ActualizarCliente>
  ) {
    this.estaCargando = true;
    // Crear objeto para la firma
    const firmaActualizar: ClienteFirma = {
      correoActual: datosParciales.correoActual || '',
      nombre: datosParciales.nombre || '',
      apellido: datosParciales.apellido || '',
      nuevoCorreo: datosParciales.nuevoCorreo || '',
      direccion: datosParciales.direccion || '',
      telefono: datosParciales.telefono || '',
      estado: datosParciales.estado,
    };

    this.firmaService.generarFirmaCrearCliente(firmaActualizar).subscribe(
      (firmaGenerada) => {
        const actualizarCli: ActualizarCliente = {
          correoActual: datosParciales.correoActual || '',
          nombre: datosParciales.nombre || '',
          apellido: datosParciales.apellido || '',
          nuevoCorreo: datosParciales.nuevoCorreo || '',
          direccion: datosParciales.direccion || '',
          telefono: datosParciales.telefono || '',
          estado: datosParciales.estado,
          firma: firmaGenerada.firma,
        };

        console.log('Datos para actualización parcial: ', actualizarCli);

        this.actualizarClienteService
          .actualizarCliente(actualizarCli)
          .subscribe(
            (response) => {
              console.log('Cliente actualizado con éxito: ', response);
              this.estaCargando = false;
              this.alertaService.mostrarAlerta({
                title: 'Éxito',
                message: response.mensaje,
                type: 'success',
              });
              this.limpiarCamposExceptoCorreo();
              this.cerrarModal();
            },
            (error) => {
              this.manejarError(error);
              this.estaCargando = false;
            }
          );
      },
      (error) => {
        console.error('Error al generar la firma de actualización');
        this.estaCargando = false;
        this.alertaService.mostrarAlerta({
          title: 'Error en la firma',
          message: 'Error al generar la firma de actualización',
          type: 'danger',
        });
      }
    );
  }

  private limpiarCamposExceptoCorreo() {
    this.nombre = '';
    this.apellido = '';
    this.nuevoCorreo = '';
    this.direccion = '';
    this.telefono = '';
    this.estado = undefined;
  }

  private limpiarTodosCampos() {
    this.correoActual = '';
    this.limpiarCamposExceptoCorreo();
  }
  onSubmit() {
    if (!this.correoActual) {
      this.alertaService.mostrarAlerta({
        title: 'Campo requerido',
        message: 'El correo actual es obligatorio',
        type: 'warning',
      });
      return;
    }

    const actualizarCli: ActualizarCliente = {
      correoActual: this.correoActual,
      nombre: this.nombre,
      apellido: this.apellido,
      nuevoCorreo: this.nuevoCorreo,
      direccion: this.direccion,
      telefono: this.telefono,
      estado: this.estado,
      firma: this.firma,
    };

    const firmaActualizar: ClienteFirma = {
      correoActual: this.correoActual,
      nombre: this.nombre,
      apellido: this.apellido,
      nuevoCorreo: this.nuevoCorreo,
      direccion: this.direccion,
      telefono: this.telefono,
      estado: this.estado,
    };

    this.firmaService.generarFirmaCrearCliente(firmaActualizar).subscribe(
      (firmaGenerada) => {
        actualizarCli.firma = firmaGenerada.firma;

        console.log('Formulario para actualizar el cliente: ', actualizarCli);
        console.log('Formulario para firma del cliente: ', firmaActualizar);

        //Actualizar cliente
        this.actualizarClienteService
          .actualizarCliente(actualizarCli)
          .subscribe(
            (response) => {
              console.log('Cliente actualizado ', response);
              this.alertaService.mostrarAlerta({
                title: 'Éxito!!!',
                message: response.mensaje,
                type: 'success',
              });
              this.limpiarTodosCampos();
              this.cerrarModal();
            },
            (error) => this.manejarError(error)
          );
      },
      (error) => {
        console.error('Error al generar la firma de actualización');
        this.alertaService.mostrarAlerta({
          title: 'Error en la firma',
          message: 'Error al generar la firma de actualización',
          type: 'danger',
        });
      }
    );
  }

  private manejarError(error: any) {
    console.error('Error al actualizar el cliente: ', error);

    if (error.error.codigo === 400) {
      let errores = error.error.errors;

      if (errores.correoActual) {
        this.alertaService.mostrarAlerta({
          title: 'Error del correo del usuario a actualizar.',
          message: errores.correoActual,
          type: 'danger',
        });
      }

      if (errores.nombre) {
        this.alertaService.mostrarAlerta({
          title: 'Error en el nombre.',
          message: errores.nombre,
          type: 'danger',
        });
      }

      if (errores.apellido) {
        this.alertaService.mostrarAlerta({
          title: 'Error en el apellido.',
          message: errores.apellido,
          type: 'danger',
        });
      }

      if (errores.nuevoCorreo) {
        this.alertaService.mostrarAlerta({
          title: 'Error para nuevo correo.',
          message: errores.nuevoCorreo,
          type: 'danger',
        });
      }

      if (errores.direccion) {
        this.alertaService.mostrarAlerta({
          title: 'Error en la dirección.',
          message: errores.direccion,
          type: 'danger',
        });
      }

      if (errores.firma) {
        this.alertaService.mostrarAlerta({
          title: 'Error en la firma.',
          message: errores.firma,
          type: 'danger',
        });
      }
    }

    if (error.error.mensaje === 'Error en la petición') {
      //No mostrar alerta
    } else {
      this.alertaService.mostrarAlerta({
        title: 'Error',
        message: error.error.mensaje,
        type: 'danger',
      });
    }
  }
}
