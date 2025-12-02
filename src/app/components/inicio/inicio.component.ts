import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SesionService } from '../../services/sesion.service';
import { CommonModule } from '@angular/common';
import { ThemeService, Theme } from '../../services/theme.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent implements OnInit, OnDestroy {
  rol?: string;
  
  // Variables para el tema
  currentTheme: Theme = 'light';
  private themeSubscription: Subscription | null = null;
  
  constructor(
    private sesionService: SesionService,
    private themeService: ThemeService
  ) {}

  cerrarSesion() {
    this.sesionService.cerrarSesion();
  }

  ngOnInit() {
    this.rol = localStorage.getItem('rolUsu') || '';
    console.log("Rol del usuario: ", this.rol);
    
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
}
