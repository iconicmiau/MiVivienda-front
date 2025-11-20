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
      // Obtener usuarios existentes
      const usuarios = this.getUsuarios();
      
      // Verificar si el correo o usuario ya existe
      if (usuarios.find(u => u.correo === this.correo || u.usuario === this.usuario)) {
        this.error = 'El correo o usuario ya está registrado.';
        return;
      }

      // Crear nuevo usuario
      const nuevoUsuario = {
        nombre: this.nombre,
        apellido: this.apellido,
        dni: this.dni,
        fechaNacimiento: this.fechaNacimiento,
        correo: this.correo,
        usuario: this.usuario,
        contrasena: this.contrasena // En producción esto debería estar encriptado
      };

      // Guardar usuario
      usuarios.push(nuevoUsuario);
      localStorage.setItem('usuarios', JSON.stringify(usuarios));

      alert('Cuenta creada con éxito');
      this.router.navigate(['/login']);
    } else {
      this.error = 'Por favor, completa todos los campos.';
    }
  }

  private getUsuarios(): any[] {
    const usuariosStr = localStorage.getItem('usuarios');
    return usuariosStr ? JSON.parse(usuariosStr) : [];
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
