import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../../navbar/navbar.component';
import { Theme, ThemeService } from '../../../services/theme.service';
import { EliminarUsuario, ListarUsuarios, ListarUsuariosService } from '../../../services/listar-usuarios.service';
import { CrearFirmaListarUsuarios, FirmaService, UsuarioFirma } from '../../../services/firma.service';
import { AlertaService } from '../../../services/alerta.service';
import { ActualizarUsuario, ActualizarUsuarioService } from '../../../services/actualizar-usuario.service';

@Component({
  selector: 'app-listar-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './listar-usuarios.component.html',
  styleUrl: './listar-usuarios.component.css',
})
export class ListarUsuariosComponent implements OnInit, OnDestroy {
  correoElectronico: string = '';
  username: string = '';
  pagina: number = 0;
  tamanoPagina: number = 1;
  firma: string = '';

  usuarios: any[] = [];
  totalPaginas: number = 0;
  totalElements: number = 0;
  usuarioSeleccionado: any = null;
  modalVisible: boolean = false;
  usuarioAEliminar: any = null;
  loading: boolean = true;
  
  // Variables para actualización de usuario
  usuarioAEditar: any = null;
  modalEdicionVisible: boolean = false;
  usernameActual: string = '';
  nuevoUsername: string = '';
  nuevoPassword: string = '';
  nuevoCorreo: string = '';
  nuevoEstado: boolean = true;
  nuevoRol: string = '';
  
  // Variables para el tema
  currentTheme: Theme = 'light';
  private themeSubscription: Subscription | null = null;

  constructor(
    private listarUsuarioService: ListarUsuariosService,
    private firmaService: FirmaService,
    private alertaService: AlertaService,
    private actualizarUsuarioService: ActualizarUsuarioService,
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

  confirmarEliminacion(usuario: any) {
    this.usuarioAEliminar = usuario;
  }

  onFilter() {
    this.loading = true;
    this.usuarios = [];

    const filtro: ListarUsuarios = {
      username: this.username,
      pagina: this.pagina,
      tamanoPagina: this.tamanoPagina,
      firma: this.firma,
    };

    const FirmaListar: CrearFirmaListarUsuarios = {
      username: this.username,
      pagina: this.pagina,
      tamanoPagina: this.tamanoPagina,
    };

    //Generar firma
    this.firmaService.generarFirmaListarUsuarios(FirmaListar).subscribe(
      (firmaGenerada) => {
        filtro.firma = firmaGenerada.firma;

        console.log('Datos para la firma: ', FirmaListar);
        console.log('Firma: ', firmaGenerada);

        //Listar
        this.listarUsuarioService.listarUsuarios(filtro).subscribe(
          (response) => {
            this.loading = false;
            if (response.codigo === 0) {
              this.usuarios = response.usuarios || [];
              this.totalPaginas = response.totalPaginas || 0;
              this.totalElements = response.totalElements || 0;

              this.alertaService.mostrarAlerta({
                title:'Exito!!!',
                message:'Usuarios listados correctamente',
                type:'success'
              })

              // Verificar si no hay clientes o la página actual está fuera de rango
              if (this.usuarios.length === 0) {
                if (this.pagina > 0 && this.totalPaginas > 0) {
                  // Si estamos en una página que ya no tiene elementos pero hay páginas anteriores,
                  // volvemos a la página anterior
                  this.pagina = Math.min(
                    this.pagina - 1,
                    this.totalPaginas - 1
                  );
                  this.onFilter();
                  return;
                }

                this.alertaService.mostrarAlerta({
                  title: 'Aviso.',
                  message: 'No se encontraron usuarios',
                  type: 'warning',
                });
              }
            }

            console.log('Paginado: ', response);
          },
          (error) => {
            this.loading = false;
            console.error('Error al paginar', error);

            this.alertaService.mostrarAlerta({
              title: 'Error',
              message: 'Error al obtener los clientes',
              type: 'danger',
            });
          }
        );
      },
      (error) => {
        this.loading = false;
        console.error('No se pudo firmar: ', error);

        this.alertaService.mostrarAlerta({
          title: 'Error',
          message: 'Error al generar la firma',
          type: 'danger',
        });
      }
    );
  }

  abrirModal(usuario: any) {
    this.usuarioSeleccionado = usuario;
    this.modalVisible = true;
  }

  cerrarModal() {
    this.modalVisible = false;
  }

  eliminarCliente() {
    if (!this.usuarioAEliminar) return;

    const eliminarUsuario: EliminarUsuario = {
      username: this.usuarioAEliminar.username,
      firma: '',
    };

    const firmaElimar: UsuarioFirma = {
      username: this.usuarioAEliminar.username,
      newUserName: '',
      password: '',
      status: null,
      correoElectronico: '',
      nuevoCorreo: '',
      rol: '',
    };

    this.loading = true;

    this.firmaService.generarFirmaUsuario(firmaElimar).subscribe(
      (firmaGenerada) => {
        eliminarUsuario.firma = firmaGenerada.firma;
        console.log('Firma generada de eliminar: ', firmaGenerada);
        console.log('Datos para la firma: ', firmaElimar);

        this.listarUsuarioService.eliminarUsuario(eliminarUsuario).subscribe(
          (response) => {
            this.alertaService.mostrarAlerta({
              title: 'Éxito!!!',
              message: response.mensaje,
              type: 'success',
            });

            const usuarioEliminado = this.usuarioAEliminar;
            this.usuarioAEliminar = null;

            // Si es el último usuario de la página actual
            if (this.usuarios.length === 1) {
              // Si es la primera página y era el único usuario, simplemente vaciar la lista
              if (this.pagina === 0) {
                this.usuarios = [];
                this.totalElements = 0;
                this.totalPaginas = 0;
                this.loading = false;
              } else {
                // Si no es la primera página, volvemos a la página anterior
                this.pagina = Math.max(0, this.pagina - 1);
                this.onFilter();
              }
            } else {
              this.usuarios = this.usuarios.filter(
                (usuario) => usuario.username !== usuarioEliminado.username
              );
              this.totalElements--;
              if (this.tamanoPagina > 0) {
                this.totalPaginas = Math.max(
                  1,
                  Math.ceil(this.totalElements / this.tamanoPagina)
                );
              }

              this.loading = false;
            }
          },
          (error) => {
            this.loading = false;
            console.error('Error al eliminar cliente', error);
            this.alertaService.mostrarAlerta({
              title: 'Error',
              message: 'Error al eliminar al cliente',
              type: 'danger',
            });
          }
        );
      },
      (error) => {
        this.loading = false;
        console.error('Ocurrio un error al eliminar', error);
        this.alertaService.mostrarAlerta({
          title: 'Error',
          message: 'Error al generar la firma del cliente',
          type: 'danger',
        });
      }
    );
  }

  // Método para cambiar de página
  cambiarPagina(nuevaPagina: number) {
    if (
      nuevaPagina < 0 ||
      (this.totalPaginas && nuevaPagina >= this.totalPaginas)
    ) {
      return;
    }
    this.pagina = nuevaPagina;
    this.onFilter();
  }

  resetearFiltros() {
    this.correoElectronico = '';
    this.pagina = 0;
    this.tamanoPagina = 5;
    this.onFilter();
  }


  abrirModalEdicion(usuario: any) {
    this.usuarioAEditar = usuario;
    this.modalEdicionVisible = true;
    this.usernameActual = usuario.username;
    this.nuevoUsername = usuario.username;
    this.nuevoPassword = '';
    this.nuevoCorreo = usuario.correoElectronico;
    this.nuevoEstado = usuario.status;
    this.nuevoRol = usuario.rol;
  }
  
  cerrarModalEdicion() {
    this.modalEdicionVisible = false;
    this.usuarioAEditar = null;
  }
  
  actualizarUsuario() {
    if (!this.usuarioAEditar) return;
    
    this.loading = true;
    
    // Crear objetos con propiedades básicas
    const actualizarUsu: Partial<ActualizarUsuario> = {
      username: this.usernameActual,
      firma: '',
      password: this.nuevoPassword || ''
    };
    
    const firmaActualizar: Partial<UsuarioFirma> = {
      username: this.usernameActual,
      correoElectronico: '',
      password: this.nuevoPassword || ''
    };
    
    // Sólo agregar nombre de usuario si realmente ha cambiado
    if (this.nuevoUsername && this.nuevoUsername !== this.usernameActual) {
      actualizarUsu.newUserName = this.nuevoUsername;
      firmaActualizar.newUserName = this.nuevoUsername;
    }

        
    // Agregar contraseña sólo si se ha proporcionado una
    if (this.nuevoPassword && this.nuevoPassword.trim() !== '') {
      actualizarUsu.password = this.nuevoPassword;
      firmaActualizar.password = this.nuevoPassword;
    }

    
    
    // Agregar correo sólo si es diferente del correo actual
    if (this.nuevoCorreo && this.nuevoCorreo !== this.usuarioAEditar.correoElectronico) {
      actualizarUsu.nuevoCorreo = this.nuevoCorreo;
      firmaActualizar.nuevoCorreo = this.nuevoCorreo;
    }
    
    actualizarUsu.status = this.nuevoEstado;
    firmaActualizar.status = this.nuevoEstado;
    actualizarUsu.rol = this.nuevoRol;
    firmaActualizar.rol = this.nuevoRol;
    
    console.log('Datos para actualización: ', actualizarUsu);
    
    this.firmaService.generarFirmaUsuario(firmaActualizar as UsuarioFirma).subscribe(
      (firmaGenerada) => {
        actualizarUsu.firma = firmaGenerada.firma;
        
        this.actualizarUsuarioService.actualizarUsuario(actualizarUsu as ActualizarUsuario).subscribe(
          (response) => {
            this.cerrarModalEdicion();
            this.alertaService.mostrarAlerta({
              title: 'Éxito!!!',
              message: response.mensaje,
              type: 'success'
            });
            this.onFilter();
          },
          (error) => {
            this.loading = false;
            console.error('Error al actualizar usuario', error);
            
            if (error.error && error.error.codigo === 400) {
              let errores = error.error.errors;
              
              for (const campo in errores) {
                if (errores.hasOwnProperty(campo)) {
                  this.alertaService.mostrarAlerta({
                    title: `Error en ${campo}`,
                    message: errores[campo],
                    type: 'danger'
                  });
                }
              }
            } else {
              this.alertaService.mostrarAlerta({
                title: 'Error',
                message: error.error?.mensaje || 'Error al actualizar el usuario',
                type: 'danger'
              });
            }
          }
        );
      },
      (error) => {
        this.loading = false;
        console.error('Error al generar la firma', error);
        this.alertaService.mostrarAlerta({
          title: 'Error',
          message: 'Error al generar la firma para actualizar el usuario',
          type: 'danger'
        });
      }
    );
  }
}
