import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { Theme, ThemeService } from '../../../services/theme.service';
import { IniciarSesion, SesionService } from '../../../services/sesion.service';
import { FirmaService, InicioSesion } from '../../../services/firma.service';
import { AlertaService } from '../../../services/alerta.service';

@Component({
  selector: 'app-inicio-sesion',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './inicio-sesion.component.html',
  styleUrl: './inicio-sesion.component.css',
})
export class InicioSesionComponent implements OnInit, OnDestroy {
  username = '';
  password = '';
  firma = '';
  mostrarPassword = false;
  estaCargando = false;

  otp: string = '';
  usuario: string = '';
  cargando: boolean = false;
  mostrarOTP = false;

  //variables para el inicio de sesión
  rolUsu?:number;
  correoUsu?:string;
  nameUsu?:string;
  
  // Variables para el tema
  currentTheme: Theme = 'light';
  private themeSubscription: Subscription | null = null;

  constructor(
    private sesionService: SesionService,
    private router: Router,
    private firmaService: FirmaService,
    private alertService: AlertaService,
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
    if (!this.username || !this.password) {
      return;
    }

    this.estaCargando = true;

    const firmaLogin: InicioSesion = {
      usuario: this.username,
      password: this.password,
    };

    this.firmaService.generarFirmaUsuarioLogin(firmaLogin).subscribe(
      (firmaGenerada) => {
        this.firma = firmaGenerada.firma;
        console.log('Firma Generada: ', firmaGenerada);

        const sesion: IniciarSesion = {
          usuario: this.username,
          password: this.password,
          firma: this.firma,
        };
        this.sesionService.iniciarSesion(sesion).subscribe(
          (response) => {
            console.log('Datos para el inicio de sesión', sesion);
            console.log('Inicio de sesión exitoso', response);
            this.estaCargando = false;
            this.usuario = this.username; // Guardar el usuario para OTP
            this.mostrarOTP = true; // Mostrar formulario OTP
          },
          (error) => {
            this.estaCargando = false;
            //alert(error.error.mensaje); //usuario no encontrado
            console.error('Error al iniciar sesión', error);
            console.log('Datos para el inicio de sesión', sesion);
            this.alertService.mostrarAlerta({
              title: 'Error',
              message: error.error.mensaje,
              type: 'danger',
            });
          }
        );
      },
      (error) => {
        this.estaCargando = false;
        this.alertService.mostrarAlerta({
          title: 'Error',
          message: 'Ocurrio un error al procesar la solicitud',
          type: 'danger',
        });
        console.error('Error al generar la firma', error);
      }
    );
  }

  togglePassword() {
    this.mostrarPassword = !this.mostrarPassword;
  }

  limpiarFormulario() {
    this.username = '';
    this.password = '';
  }

  onVerifyOTP() {
    if (!this.otp || !this.usuario) {
      return;
    }
    this.cargando = true;
    const request = { usuario: this.usuario, otp: this.otp };

    this.sesionService.verificarOTP(request).subscribe(
      (response: any) => {
        console.log('OTP verificado', response);
        this.cargando = false;

        this.rolUsu = response.rol;
        localStorage.setItem('rolUsu', (this.rolUsu ?? '').toString());

        this.correoUsu = response.correo;
        localStorage.setItem('correoUsu', this.correoUsu ?? '');

        this.nameUsu = response.username;
        localStorage.setItem('nameUsu', this.nameUsu ?? '');

        if(this.rolUsu === 1){
          this.router.navigate(['/home']);
        }else{
          this.router.navigate(['/listarClientes']);
        }
        
      },
      (error) => {
        console.error('Error al verificar OTP', error);
        this.cargando = false;
        this.alertService.mostrarAlerta({
          title: 'Error',
          message: error.error.mensaje || 'Error en la verificación del OTP',
          type: 'danger',
        });
      }
    );
  }
}
