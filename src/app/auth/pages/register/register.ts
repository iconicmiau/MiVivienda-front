import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  imports: [
    NgIf,
    FormsModule
  ],
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  nombre = '';
  apellido = '';
  dni = '';
  fechaNacimiento = '';
  correo = '';
  usuario = '';
  contrasena = '';
  error = '';

  constructor(private router: Router) {}

  onRegister(): void {
    if (
      this.nombre &&
      this.apellido &&
      this.dni &&
      this.fechaNacimiento &&
      this.correo &&
      this.usuario &&
      this.contrasena
    ) {
      alert('Cuenta creada con éxito');
      this.router.navigate(['/login']);
    } else {
      this.error = 'Por favor, completa todos los campos.';
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
