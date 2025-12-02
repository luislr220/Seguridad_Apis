import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FirmaService, UsuarioFirma } from '../../../services/firma.service';
import { AlertaService } from '../../../services/alerta.service';
import { CrearUsuarioService, Usuario } from '../../../services/crear-usuario.service';

@Component({
  selector: 'app-registro-clientes',
  imports: [FormsModule, CommonModule],
  templateUrl: './registro-clientes.component.html',
  styleUrl: './registro-clientes.component.css',
})
export class RegistroClientesComponent {
  username = '';
  password1 = '';
  password = '';
  correoElectronico = '';
  rol = '2';
  firma = '';
  mostrarPassword1 = false;

  estaCargando = false;

  constructor(
    private firmaService: FirmaService,
    private alertaService: AlertaService,
    private crearUsuarioService: CrearUsuarioService,
    private router: Router
  ) {}

  togglePassword1() {
    this.mostrarPassword1 = !this.mostrarPassword1;
  }

  onSubmit() {
    this.estaCargando = true;

    const nuevoUsuario: Usuario = {
      username: this.username,
      password: this.password,
      status: true,
      correoElectronico: this.correoElectronico,
      rol: this.rol,
      firma: this.firma,
    };

    const nuevoUsuarioFirma: UsuarioFirma = {
      username: this.username,
      newUserName: '',
      password: this.password,
      status: true,
      correoElectronico: this.correoElectronico,
      nuevoCorreo: '',
      rol: this.rol,
    };

    if (this.password !== this.password1) {
      this.alertaService.mostrarAlerta({
        title: 'Error',
        message: 'Las contraseñas no coinciden',
        type: 'danger',
      });
      this.estaCargando = false;
      return;
    }

    //Generar firma del cliente
    this.firmaService.generarFirmaUsuario(nuevoUsuarioFirma).subscribe(
      (firmaGenerada) => {
        nuevoUsuario.firma = firmaGenerada.firma;
        console.log('Datos para la firma: ', nuevoUsuarioFirma);
        console.log('Firma Generada: ', firmaGenerada);

        //Crear el cliente
        this.crearUsuarioService.crearUsuario(nuevoUsuario).subscribe(
          (response) => {
            console.log('Usuario creado:', response);
            console.log('Interfaz usuario: ', nuevoUsuario);
            this.limpiaFormulario();
            //alert('Cliente creado con exito');
            this.alertaService.mostrarAlerta({
              title: 'Exito!!!',
              message: response.mensaje,
              type: 'success',
            });

            this.estaCargando = false;

            setTimeout(() => {
              this.router.navigate(['/']);
            }, 5000);
          },
          (error) => {
            this.estaCargando = false;
            if (error.status === 400 && error.error?.errors) {
              const errores = error.error.errors;
              for (const campo in errores) {
                if (errores.hasOwnProperty(campo)) {
                  this.alertaService.mostrarAlerta({
                    title: 'Error',
                    message: errores[campo],
                    type: 'danger',
                  });
                }
              }
            } else {
              this.alertaService.mostrarAlerta({
                title: 'Error',
                message:
                  error.error?.mensaje ||
                  'Error inesperado al crear el usuario',
                type: 'danger',
              });
            }
            console.error('Error al crear el cliente:', error);

            /*               if (error.error.mensaje === 'Error en la petición') {
              //No mostrar alerta
            } else {
              this.alertaService.mostrarAlerta({
                title: 'Error',
                message: error.error.mensaje,
                type: 'danger',
              });
            } */

            //alert('Error al crear cliente');
          }
        );
      },
      (error) => {
        this.estaCargando = false;
        console.error('Error al generar la firma:', error);
        //alert('Error al generar firma');
        this.alertaService.mostrarAlerta({
          title: 'Error',
          message: 'Error al firmar el usuario',
          type: 'danger',
        });
      }
    );
  }

  limpiaFormulario() {
    this.username = '';
    this.password = '';
    this.correoElectronico = '';
    this.rol = '';
  }
}
