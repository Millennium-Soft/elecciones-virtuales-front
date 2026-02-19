import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  usuario = '';
  clave = '';
  anioActual = new Date().getFullYear();

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  onLogin() {
    if (this.authService.login(this.usuario, this.clave)) {
      this.router.navigate(['/dashboard']);
    } else {
      Swal.fire({
        title: 'Acceso Denegado',
        text: 'Usuario o contraseña incorrectos',
        icon: 'error',
        confirmButtonColor: '#D32F2F',
      });
    }
  }
}
