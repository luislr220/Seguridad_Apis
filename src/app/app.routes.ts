import { Routes } from '@angular/router';
import { InicioComponent } from './components/inicio/inicio.component';
import { authGuard } from './guards/auth.guard';
import { InicioSesionComponent } from './components/login/inicio-sesion/inicio-sesion.component';
import { CrearClienteComponent } from './components/crudClienteModulo/crear-cliente/crear-cliente.component';
import { CrearUsuarioComponent } from './components/crudUsuarioModulo/crear-usuario/crear-usuario.component';
import { ListarClientesComponent } from './components/crudClienteModulo/listar-clientes/listar-clientes.component';
import { ListarUsuariosComponent } from './components/crudUsuarioModulo/listar-usuarios/listar-usuarios.component';
import { ActualizarClienteComponent } from './components/crudClienteModulo/actualizar-cliente/actualizar-cliente.component';
import { ActualizarUsuarioComponent } from './components/crudUsuarioModulo/actualizar-usuario/actualizar-usuario.component';
import { ResetPasswordComponent } from './components/login/reset-password/reset-password.component';
import { RecuperacionContrasenaComponent } from './components/login/recuperacion-contrasena/recuperacion-contrasena.component';
import { RegistroClientesComponent } from './components/login/registro-clientes/registro-clientes.component';

export const routes: Routes = [
  { path: '', component: InicioSesionComponent },
  { path: 'home', component: InicioComponent, canActivate: [authGuard] },
  {
    path: 'crearCliente',
    component: CrearClienteComponent,
    canActivate: [authGuard],
    data: { onlyAdmin: true },
  },
  {
    path: 'crearUsuario',
    component: CrearUsuarioComponent,
    canActivate: [authGuard],
    data: { onlyAdmin: true },
  },
  {
    path: 'listarClientes',
    component: ListarClientesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'listarUsuarios',
    component: ListarUsuariosComponent,
    canActivate: [authGuard],
    data: { onlyAdmin: true },
  },
  {
    path: 'actualizarCliente',
    component: ActualizarClienteComponent,
    canActivate: [authGuard],
    data: { onlyAdmin: true },
  },
  {
    path: 'actualizarUsuario',
    component: ActualizarUsuarioComponent,
    canActivate: [authGuard],
    data: { onlyAdmin: true },
  },
  {
    path: 'reset-password',
    component: ResetPasswordComponent,
  },
  { path: 'recuperar-contrasena', component: RecuperacionContrasenaComponent },
  { path: 'registro', component: RegistroClientesComponent },
];
