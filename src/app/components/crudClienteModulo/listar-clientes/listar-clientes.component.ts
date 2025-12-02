import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../../navbar/navbar.component';
import { EliminarCliente, ListarClientesService } from '../../../services/listar-clientes.service';
import { ClienteFirma, FirmaService } from '../../../services/firma.service';
import { AlertaService } from '../../../services/alerta.service';
import { ActualizarCliente, ActualizarClienteService } from '../../../services/actualizar-cliente.service';
import { Theme, ThemeService } from '../../../services/theme.service';

@Component({
  selector: 'app-listar-clientes',
  standalone: true,
  imports: [FormsModule, CommonModule, NavbarComponent],
  templateUrl: './listar-clientes.component.html',
  styleUrl: './listar-clientes.component.css',
})
export class ListarClientesComponent implements OnInit, OnDestroy {
  rol?: string;
  username?: string;
  email?: string;
  correoElectronico: string = '';
  fechaRegistroInicio: string | null = null;
  fechaRegistroFin: string | null = null;
  estatus: boolean = true;
  pagina: number = 0;
  tamanoPagina: number = 1;
  firma: string = '';
  clientes: any[] = [];
  totalPaginas: number = 0;
  totalElements: number = 0;
  clienteSeleccionado: any = null;
  modalVisible: boolean = false;
  clienteAEliminar: any = null;
  loading: boolean = true;
  
  // Variables para actualización de cliente
  clienteAEditar: any = null;
  modalEdicionVisible: boolean = false;
  correoActual: string = '';
  nuevoNombre: string = '';
  nuevoApellido: string = '';
  nuevoCorreo: string = '';
  nuevaDireccion: string = '';
  nuevoTelefono: string = '';
  nuevoEstado?: boolean;
  
  // Variables para el tema
  currentTheme: Theme = 'light';
  private themeSubscription: Subscription | null = null;

  constructor(
    private listarClienteService: ListarClientesService,
    private firmaService: FirmaService,
    private alertaService: AlertaService,
    private actualizarClienteService: ActualizarClienteService,
    private themeService: ThemeService
  ) {}
  
  ngOnInit() {
    this.rol = localStorage.getItem('rolUsu') || '';
    this.username = localStorage.getItem('nameUsu') || '';
    this.email = localStorage.getItem('correoUsu') || '';
    
    console.log('Rol del usuario: ', this.rol);
    console.log('Nombre del usuario: ', this.username);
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

  confirmarEliminacion(cliente: any) {
    this.clienteAEliminar = cliente;
  }

  // Método para formatear la fecha a "YYYY-MM-DD HH:mm:ss"
  formatFecha(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  onFilter() {
    this.loading = true;
    this.clientes = []; // Limpiar el arreglo de clientes antes de hacer una nueva solicitud
    
    // Formatear las fechas antes de enviarlas
    const formattedFechaRegistroInicio = this.fechaRegistroInicio
      ? this.formatFecha(this.fechaRegistroInicio)
      : null;
    const formattedFechaRegistroFin = this.fechaRegistroFin
      ? this.formatFecha(this.fechaRegistroFin)
      : null;

    const filtro = {
      correoElectronico: this.correoElectronico,
      fechaRegistroInicio: formattedFechaRegistroInicio,
      fechaRegistroFin: formattedFechaRegistroFin,
      estatus: this.estatus,
      pagina: this.pagina,
      tamanoPagina: this.tamanoPagina,
      firma: this.firma,
    };

    const FirmaListar = {
      correoElectronico: this.correoElectronico,
      fechaRegistroInicio: formattedFechaRegistroInicio,
      fechaRegistroFin: formattedFechaRegistroFin,
      estatus: this.estatus,
      pagina: this.pagina,
      tamanoPagina: this.tamanoPagina,
    };

    //Generar firma
    this.firmaService.generarFirmaListarCliente(FirmaListar).subscribe(
      (firmaGenerada) => {
        filtro.firma = firmaGenerada.firma;

        console.log("Datos para la firma: ", FirmaListar)
        console.log("Firma: ",firmaGenerada);

        //Listar
        this.listarClienteService.listarCliente(filtro).subscribe(
          (response) => {
            this.loading = false;
            if (response.codigo === 0) {
              this.clientes = response.clientes || [];
              this.totalPaginas = response.totalPaginas || 0;
              this.totalElements = response.totalElements || 0;
              
              // Verificar si no hay clientes o la página actual está fuera de rango
              if (this.clientes.length === 0) {
                if (this.pagina > 0 && this.totalPaginas > 0) {
                  this.pagina = Math.min(this.pagina - 1, this.totalPaginas - 1);
                  this.onFilter();
                  return;
                }
                
                this.alertaService.mostrarAlerta({
                  title: 'Aviso.',
                  message: 'No se encontraron clientes',
                  type: 'warning',
                });
              } else {
                if (
                  response.mensaje ===
                    'El rango de fechas es inválido.La fecha inicial es más grande que la fecha final. Mostrando todos los clientes.' ||
                  response.mensaje ===
                    'No se encontraron clientes con el correo especificado. Mostrando todos los clientes.'
                ) {
                  this.alertaService.mostrarAlerta({
                    title: 'Aviso.',
                    message: response.mensaje,
                    type: 'warning',
                  });
                } else {
                  this.alertaService.mostrarAlerta({
                    title: 'Éxito!!!',
                    message: response.mensaje,
                    type: 'success',
                  });
                }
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

  abrirModal(cliente: any) {
    this.clienteSeleccionado = cliente;
    this.modalVisible = true;
  }

  cerrarModal() {
    this.modalVisible = false;
  }

  eliminarCliente() {
    if (!this.clienteAEliminar) return;

    const eliminarCliente: EliminarCliente = {
      correo_electronico: this.clienteAEliminar.correoElectronico,
      firma: '',
    };

    const firmaElimar: ClienteFirma = {
      correoActual: this.clienteAEliminar.correoElectronico,
      nombre: '',
      apellido: '',
      nuevoCorreo: '',
      direccion: '',
      telefono: '',
      estado: null,
    };

    this.loading = true; 

    this.firmaService.generarFirmaCrearCliente(firmaElimar).subscribe(
      (firmaGenerada) => {
        eliminarCliente.firma = firmaGenerada.firma;
        console.log('Firma generada de eliminar: ', firmaGenerada);
        console.log('Datos para la firma: ', firmaElimar);

        this.listarClienteService.eliminarCliente(eliminarCliente).subscribe(
          (response) => {
            this.alertaService.mostrarAlerta({
              title: 'Éxito!!!',
              message: response.mensaje,
              type: 'success',
            });

            const clienteEliminado = this.clienteAEliminar;
            this.clienteAEliminar = null;

            // Si es el último cliente de la página actual
            if (this.clientes.length === 1) {
              // Si es la primera página y era el único cliente, simplemente vaciar la lista
              if (this.pagina === 0) {
                this.clientes = [];
                this.totalElements = 0;
                this.totalPaginas = 0;
                this.loading = false;
              } else {
                // Si no es la primera página, volvemos a la página anterior
                this.pagina = Math.max(0, this.pagina - 1);
                this.onFilter();
              }
            } else {
              this.clientes = this.clientes.filter(
                (cliente) => cliente.correoElectronico !== clienteEliminado.correoElectronico
              );
              this.totalElements--;
              
              if (this.tamanoPagina > 0) {
                this.totalPaginas = Math.max(1, Math.ceil(this.totalElements / this.tamanoPagina));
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
    if (nuevaPagina < 0 || (this.totalPaginas && nuevaPagina >= this.totalPaginas)) {
      return;
    }
    this.pagina = nuevaPagina;
    this.onFilter();
  }

  // Método para resetear los filtros y mostrar todos los clientes
  resetearFiltros() {
    this.correoElectronico = '';
    this.fechaRegistroInicio = null;
    this.fechaRegistroFin = null;
    this.estatus = true;
    this.pagina = 0;
    this.tamanoPagina = 5;
    
    this.onFilter();
  }

  abrirModalEdicion(cliente: any) {
    this.clienteAEditar = cliente;
    this.modalEdicionVisible = true;
    
    this.correoActual = cliente.correoElectronico;
    this.nuevoNombre = cliente.nombre;
    this.nuevoApellido = cliente.apellido;
    this.nuevoCorreo = cliente.correoElectronico;
    this.nuevaDireccion = cliente.direccion;
    this.nuevoTelefono = cliente.telefono;
    this.nuevoEstado = cliente.estado;
  }

  cerrarModalEdicion() {
    this.modalEdicionVisible = false;
    this.clienteAEditar = null;
  }
  
  actualizarCliente() {
    if (!this.clienteAEditar) return;
    
    this.loading = true;
    
    const actualizarCli: Partial<ActualizarCliente> = {
      correoActual: this.correoActual,
      firma: ''
    };
    
    const firmaActualizar: Partial<ClienteFirma> = {
      correoActual: this.correoActual
    };
    
    // Sólo agregar nombre si ha cambiado
    if (this.nuevoNombre && this.nuevoNombre !== this.clienteAEditar.nombre) {
      actualizarCli.nombre = this.nuevoNombre;
      firmaActualizar.nombre = this.nuevoNombre;
    }
    
    // Sólo agregar apellido si ha cambiado
    if (this.nuevoApellido && this.nuevoApellido !== this.clienteAEditar.apellido) {
      actualizarCli.apellido = this.nuevoApellido;
      firmaActualizar.apellido = this.nuevoApellido;
    }
    
    // Sólo agregar correo si ha cambiado
    if (this.nuevoCorreo && this.nuevoCorreo !== this.correoActual) {
      actualizarCli.nuevoCorreo = this.nuevoCorreo;
      firmaActualizar.nuevoCorreo = this.nuevoCorreo;
    }
    
    // Sólo agregar dirección si ha cambiado
    if (this.nuevaDireccion && this.nuevaDireccion !== this.clienteAEditar.direccion) {
      actualizarCli.direccion = this.nuevaDireccion;
      firmaActualizar.direccion = this.nuevaDireccion;
    }
    
    // Sólo agregar teléfono si ha cambiado
    if (this.nuevoTelefono && this.nuevoTelefono !== this.clienteAEditar.telefono) {
      actualizarCli.telefono = this.nuevoTelefono;
      firmaActualizar.telefono = this.nuevoTelefono;
    }
    
    actualizarCli.estado = this.nuevoEstado;
    firmaActualizar.estado = this.nuevoEstado;
    
    console.log('Datos para actualización: ', actualizarCli);
    
    this.firmaService.generarFirmaCrearCliente(firmaActualizar as ClienteFirma).subscribe(
      (firmaGenerada) => {
        actualizarCli.firma = firmaGenerada.firma;
        
        this.actualizarClienteService.actualizarCliente(actualizarCli as ActualizarCliente).subscribe(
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
            console.error('Error al actualizar cliente', error);
            
            if (error.error && error.error.codigo === 400) {
              let errores = error.error.errors;
              
              for (const campo in errores) {
                if (errores.hasOwnProperty(campo)) {
                  this.alertaService.mostrarAlerta({
                    title: `Error`,
                    message: errores[campo],
                    type: 'danger'
                  });
                }
              }
            } else {
              this.alertaService.mostrarAlerta({
                title: 'Error',
                message: error.error?.mensaje || 'Error al actualizar el cliente',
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
          message: 'Error al generar la firma para actualizar el cliente',
          type: 'danger'
        });
      }
    );
  }
}
