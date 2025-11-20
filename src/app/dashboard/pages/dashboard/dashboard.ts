import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent {
  constructor(private router: Router) {}

  nuevaSimulacion() {
    this.router.navigate(['/credit-simulation']);
  }

  verSimulaciones() {
    this.router.navigate(['/simulations-list']);
  }

  cerrarSesion() {
    // Aquí limpiamos datos mock y redirigimos
    localStorage.removeItem('usuarioActivo');
    this.router.navigate(['/login']);
  }
}
