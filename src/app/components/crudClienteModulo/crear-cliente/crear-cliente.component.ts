import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../../navbar/navbar.component';
import { Theme, ThemeService } from '../../../services/theme.service';
import { Cliente, CrearClienteService } from '../../../services/crear-cliente.service';
import { ClienteFirma, FirmaService } from '../../../services/firma.service';
import { AlertaService } from '../../../services/alerta.service';

@Component({
  selector: 'app-crear-cliente',
  standalone: true,
  imports: [FormsModule, CommonModule, NavbarComponent],
  templateUrl: './crear-cliente.component.html',
  styleUrl: './crear-cliente.component.css',
})
export class CrearClienteComponent implements OnInit, OnDestroy {
  nombre = '';
  apellido = '';
  correoElectronico = '';
  direccion = '';
  telefono = '';
  firma = '';

  estaCargando = false;
  
  // Variables para el tema
  currentTheme: Theme = 'light';
  private themeSubscription: Subscription | null = null;

  constructor(
    private crearClienteService: CrearClienteService,
    private firmaService: FirmaService,
    private alertaService: AlertaService,
    private themeService: ThemeService
  ) {}
  
  ngOnInit() {
    // Suscribirse al tema actual
    this.themeSubscription = this.themeService.currentTheme$.subscribe(theme => {
      this.currentTheme = theme;
    });
  }
  
  ngOnDestroy() {
    // Cancelar suscripción al destruir el componente
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }

  onSubmit() {
    this.estaCargando = true;

    const nuevoCliente: Cliente = {
      nombre: this.nombre,
      apellido: this.apellido,
      correo_electronico: this.correoElectronico,
      direccion: this.direccion,
      telefono: this.telefono,
      firma: this.firma,
    };

    const nuevoClienteFirma: ClienteFirma = {
      correoActual: this.correoElectronico,
      nombre: this.nombre,
      apellido: this.apellido,
      nuevoCorreo: '',
      direccion: this.direccion,
      telefono: this.telefono,
      estado: null,
    };

    //Generar firma del cliente
    this.firmaService.generarFirmaCrearCliente(nuevoClienteFirma).subscribe(
      (firmaGenerada) => {
        nuevoCliente.firma = firmaGenerada.firma;
        console.log('Datos para la firma: ', nuevoClienteFirma);
        console.log('Firma Generada: ', firmaGenerada);

        //Crear el cliente
        this.crearClienteService.crearCliente(nuevoCliente).subscribe(
          (response) => {
            console.log('Cliente creado:', response);
            console.log('Interfaz cliente: ', nuevoCliente);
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
            if (error.error.codigo === 400) {
              const errores = error.error.errors;
              if (errores.nombre) {
                //alert(`Error en el nombre: ${errores.nombre}`);
                this.alertaService.mostrarAlerta({
                  title: 'Error',
                  message: errores.nombre,
                  type: 'danger',
                });
              }

              if (errores.apellido) {
                //alert(`Error en el apellido: ${errores.apellido}`);
                this.alertaService.mostrarAlerta({
                  title: 'Error',
                  message: errores.apellido,
                  type: 'danger',
                });
              }

              if (errores.correo_electronico) {
                //alert(`Error en el correo: ${errores.correo_electronico}`);
                this.alertaService.mostrarAlerta({
                  title: 'Error',
                  message: errores.correo_electronico,
                  type: 'danger',
                });
              }

              if (errores.direccion) {
                //alert(`Error en la dirección: ${errores.direccion}`);
                this.alertaService.mostrarAlerta({
                  title: 'Error',
                  message: errores.direccion,
                  type: 'danger',
                });
              }

              if (errores.telefono) {
                //alert(`Error en el teléfono: ${errores.telefono}`);
                this.alertaService.mostrarAlerta({
                  title: 'Error',
                  message: errores.telefono,
                  type: 'danger',
                });
              }
            }
            console.error('Error al crear el cliente:', error);

            if (error.error.mensaje === 'Error en la petición') {
              //No mostrar alerta
            } else {
              this.alertaService.mostrarAlerta({
                title: 'Error',
                message: error.error.mensaje,
                type: 'danger',
              });
            }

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
    this.correoElectronico = '';
    this.nombre = '';
    this.apellido = '';
    this.direccion = '';
    this.telefono = '';
  }
}
