import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../../navbar/navbar.component';
import { Theme, ThemeService } from '../../../services/theme.service';
import { FirmaService, UsuarioFirma } from '../../../services/firma.service';
import { AlertaService } from '../../../services/alerta.service';
import { CrearUsuarioService, Usuario } from '../../../services/crear-usuario.service';

@Component({
  selector: 'app-crear-usuario',
  imports: [NavbarComponent, CommonModule, FormsModule],
  templateUrl: './crear-usuario.component.html',
  styleUrl: './crear-usuario.component.css',
})
export class CrearUsuarioComponent implements OnInit, OnDestroy {
  username = '';
  password = '';
  correoElectronico = '';
  rol = '';
  firma = '';
  password1 = '';
  estaCargando = false;
  mostrarPassword = false;

  // Variables para el tema
  currentTheme: Theme = 'light';
  private themeSubscription: Subscription | null = null;

  constructor(
    private firmaService: FirmaService,
    private alertaService: AlertaService,
    private crearUsuarioService: CrearUsuarioService,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    // Suscribirse al tema actual
    this.themeSubscription = this.themeService.currentTheme$.subscribe(
      (theme) => {
        this.currentTheme = theme;
      }
    );
  }

  togglePassword() {
    this.mostrarPassword = !this.mostrarPassword;
  }

  ngOnDestroy() {
    // Cancelar suscripción al destruir el componente
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }

  onSubmit() {
    this.estaCargando = true;

    const nuevoUsuario: Usuario = {
      username: this.username,
      password: this.password,
      status: null,
      correoElectronico: this.correoElectronico,
      rol: this.rol,
      firma: this.firma,
    };

    const nuevoUsuarioFirma: UsuarioFirma = {
      username: this.username,
      newUserName: '',
      password: this.password,
      status: null,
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
