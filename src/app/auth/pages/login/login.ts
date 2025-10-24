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
    if (this.email === 'demo@demo.com' && this.password === '123456') {
      localStorage.setItem('usuarioActivo', this.email);
      this.router.navigate(['/dashboard']);
    } else {
      this.error = 'Correo o contraseña incorrectos.';
    }
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
