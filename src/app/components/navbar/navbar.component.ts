import { Component, HostListener } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SesionService } from '../../services/sesion.service';
import { ThemeService, Theme } from '../../services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  rol?: string;
  username?: string;
  email?: string;
  showUserDropdown = false;
  showCreateDropdown = false;
  showListDropdown = false;
  currentTheme: Theme = 'light';

  constructor(
    private sesionService: SesionService,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    this.rol = localStorage.getItem('rolUsu') || '';
    this.username = localStorage.getItem('nameUsu') || '';
    this.email = localStorage.getItem('correoUsu') || '';
    
    console.log('Rol del usuario: ', this.rol);
    console.log('Nombre del usuario: ', this.username);
    
    this.themeService.currentTheme$.subscribe(theme => {
      this.currentTheme = theme;
    });
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    // Cerrar dropdown de usuario si se hace clic fuera
    const userDropdownContainer = document.querySelector('.user-dropdown-container');
    if (userDropdownContainer && !userDropdownContainer.contains(event.target as Node) && this.showUserDropdown) {
      this.showUserDropdown = false;
    }
    
    // Cerrar dropdown de crear si se hace clic fuera
    const createDropdownContainer = document.querySelector('.create-dropdown-container');
    if (createDropdownContainer && !createDropdownContainer.contains(event.target as Node) && this.showCreateDropdown) {
      this.showCreateDropdown = false;
    }
    
    // Cerrar dropdown de listar si se hace clic fuera
    const listDropdownContainer = document.querySelector('.list-dropdown-container');
    if (listDropdownContainer && !listDropdownContainer.contains(event.target as Node) && this.showListDropdown) {
      this.showListDropdown = false;
    }
  }

  cerrarSesion() {
    this.sesionService.cerrarSesion();
  }

  toggleUserDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.showUserDropdown = !this.showUserDropdown;
    // Cerrar otros dropdowns
    this.showCreateDropdown = false;
    this.showListDropdown = false;
  }
  
  toggleCreateDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.showCreateDropdown = !this.showCreateDropdown;
    // Cerrar otros dropdowns
    this.showUserDropdown = false;
    this.showListDropdown = false;
  }
  
  toggleListDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.showListDropdown = !this.showListDropdown;
    // Cerrar otros dropdowns
    this.showUserDropdown = false;
    this.showCreateDropdown = false;
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  closeDropdown(event: MouseEvent) {
    event.stopPropagation();
    this.showUserDropdown = false;
    this.showCreateDropdown = false;
    this.showListDropdown = false;
  }
}
