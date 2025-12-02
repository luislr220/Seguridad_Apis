import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../navbar/navbar.component';
import { FirmaService, UsuarioFirma } from '../../../services/firma.service';
import { ActualizarUsuario, ActualizarUsuarioService } from '../../../services/actualizar-usuario.service';
import { AlertaService } from '../../../services/alerta.service';

@Component({
  selector: 'app-actualizar-usuario',
  imports: [NavbarComponent, FormsModule, CommonModule],
  templateUrl: './actualizar-usuario.component.html',
  styleUrl: './actualizar-usuario.component.css',
})
export class ActualizarUsuarioComponent {
  username = '';
  newUserName = '';
  password = '';
  status = true;
  nuevoCorreo = '';
  rol = '';
  firma = '';

  modalActual = '';
  estaCargando = false;

  constructor(
    private firmaService: FirmaService,
    private actualizarUsuarioService: ActualizarUsuarioService,
    private alertaService: AlertaService
  ) {}


  mostrarModal(tipo: string) {
    this.modalActual = tipo;
    if (this.username) {
      this.limpiarCamposExceptoCorreo();
    }
  }


  cerrarModal() {
    this.modalActual = '';
  }


  actualizarCorreo() {
    if (!this.username || !this.nuevoCorreo) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El nombre de usuario y el nuevo correo son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      username: this.username,
      nuevoCorreo: this.nuevoCorreo,
    });
  }


  actualizarNombre() {
    if (!this.username || !this.newUserName) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message:
          'El nombre de usuario actual y el nuevo nombre son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      username: this.username,
      newUserName: this.newUserName,
    });
  }

  actualizarRol() {
    if (!this.username || !this.rol) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El nombre de usuario actual y el nuevo rol son obligatorios',
        type: 'warning',
      });
      return;
    }
    this.prepararYEnviarActualizacion({
      username: this.username,
      rol: this.rol,
    });
  }
  actualizarEstado() {
    if (!this.username || this.status === undefined) {
      this.alertaService.mostrarAlerta({
        title: 'Campos requeridos',
        message: 'El nombre de usuario y el nuevo estado son obligatorios',
        type: 'warning',
      });
      return;
    }

    this.prepararYEnviarActualizacion({
      username: this.username,
      status: this.status,
    });
  }

  private prepararYEnviarActualizacion(
    datosParciales: Partial<ActualizarUsuario>
  ) {
    this.estaCargando = true;
    // Crear objeto para la firma
    const firmaActualizar: UsuarioFirma = {
      username: datosParciales.username || '',
      newUserName: datosParciales.newUserName || '',
      password: datosParciales.password || '',
      status: datosParciales.status !== undefined ? datosParciales.status : null,
      correoElectronico: '',
      nuevoCorreo: datosParciales.nuevoCorreo || '',
      rol: datosParciales.rol !== undefined ? datosParciales.rol : '',
    };

    this.firmaService.generarFirmaUsuario(firmaActualizar).subscribe(
      (firmaGenerada) => {
        const actualizarUsu: ActualizarUsuario = {
          username: datosParciales.username || '',
          newUserName: datosParciales.newUserName || '',
          password: datosParciales.password || '',
          status: datosParciales.status !== undefined ? datosParciales.status : null,
          nuevoCorreo: datosParciales.nuevoCorreo || '',
          rol: datosParciales.rol !== undefined ? datosParciales.rol : '',
          firma: firmaGenerada.firma,
        };

        console.log('Datos para actualización parcial: ', actualizarUsu);

        this.actualizarUsuarioService
          .actualizarUsuario(actualizarUsu)
          .subscribe(
            (response) => {
              console.log('Usuario actualizado con éxito: ', response);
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
    this.username = '';
    this.newUserName = '';
    this.nuevoCorreo = '';
    this.password = '';
    this.rol = '';
  }


  private limpiarTodosCampos() {
    this.username = '';
    this.limpiarCamposExceptoCorreo();
  }


  onSubmit() {
    if (!this.username) {
      this.alertaService.mostrarAlerta({
        title: 'Campo requerido',
        message: 'El nombre de usuario es obligatorio',
        type: 'warning',
      });
      return;
    }

    const actualizarUsu: ActualizarUsuario = {
      username: this.username,
      newUserName: this.newUserName,
      password: this.password,
      status: this.status,
      nuevoCorreo: this.nuevoCorreo,
      rol: this.rol,
      firma: this.firma,
    };

    const firmaActualizar: UsuarioFirma = {
      username: this.username,
      newUserName: this.newUserName,
      password: this.password,
      status: this.status,
      correoElectronico: '',
      nuevoCorreo: this.nuevoCorreo,
      rol: this.rol,
    };

    this.firmaService.generarFirmaUsuario(firmaActualizar).subscribe(
      (firmaGenerada) => {
        actualizarUsu.firma = firmaGenerada.firma;

        console.log('Formulario para actualizar el cliente: ', actualizarUsu);
        console.log('Formulario para firma del cliente: ', firmaActualizar);

        //Actualizar cliente
        this.actualizarUsuarioService
          .actualizarUsuario(actualizarUsu)
          .subscribe(
            (response) => {
              console.log('Usuario actualizado ', response);
              this.alertaService.mostrarAlerta({
                title: 'Éxito!!!',
                message: response.mensaje,
                type: 'success',
              });
              this.limpiarTodosCampos();
              this.cerrarModal();
            },
            (error) => {
              this.manejarError(error);
              console.log('Error al actualizar el usuario: ', error);
            }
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
    console.error('Error al actualizar el usuario: ', error);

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
