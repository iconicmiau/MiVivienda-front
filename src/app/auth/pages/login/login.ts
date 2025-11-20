import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  error: string = '';

  constructor(private router: Router) {}

  onLogin() {
    // Primero verificar credenciales hardcodeadas (para demo)
    if (this.email === 'demo@demo.com' && this.password === '123456') {
      localStorage.setItem('usuarioActivo', this.email);
      this.router.navigate(['/dashboard']);
      return;
    }

    // Luego verificar usuarios registrados
    const usuarios = this.getUsuarios();
    const usuario = usuarios.find(
      u => (u.correo === this.email || u.usuario === this.email) && 
           u.contrasena === this.password
    );

    if (usuario) {
      localStorage.setItem('usuarioActivo', usuario.correo);
      localStorage.setItem('usuarioNombre', usuario.nombre);
      this.router.navigate(['/dashboard']);
    } else {
      this.error = 'Correo o contraseña incorrectos.';
    }
  }

  private getUsuarios(): any[] {
    const usuariosStr = localStorage.getItem('usuarios');
    return usuariosStr ? JSON.parse(usuariosStr) : [];
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
