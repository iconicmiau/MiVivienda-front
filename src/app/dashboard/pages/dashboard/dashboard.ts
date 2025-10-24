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
    alert('Ir a nueva simulación');
    // this.router.navigate(['/simulation/new']);
  }

  verSimulaciones() {
    alert('Ir a ver simulaciones');
    // this.router.navigate(['/simulation/list']);
  }

  cerrarSesion() {
    // Aquí limpiamos datos mock y redirigimos
    localStorage.removeItem('usuarioActivo');
    this.router.navigate(['/login']);
  }
}
