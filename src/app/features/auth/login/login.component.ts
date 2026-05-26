import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsuarioService } from '../../../core/services/usuario.service';
import { CardComponent } from '../../../shared/atoms/card/card.component';
import { InputComponent } from '../../../shared/atoms/input/input.component';
import { ButtonComponent } from '../../../shared/atoms/button/button.component';
import { IconComponent } from '../../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CardComponent, InputComponent, ButtonComponent, IconComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private usuarioService = inject(UsuarioService);

  loginForm: FormGroup;
  loading: boolean = false;
  errorMessage?: string;

  constructor() {
    this.loginForm = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.route.queryParams.subscribe(params => {
      if (params['expired'] === 'true') {
        this.errorMessage = 'Su sesión ha expirado. Por favor inicie sesión nuevamente.';
      }
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = undefined;

    const correoVal = this.loginForm.value.correo;
    const contrasenaVal = this.loginForm.value.contrasena;

    this.usuarioService.login(correoVal, contrasenaVal).subscribe({
      next: (response) => {
        this.loading = false;
        // The service already handles token storage and status check,
        // but we can check the status just in case.
        if (response.usuario && response.usuario.estado) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = 'El usuario está inactivo. Contacte al administrador.';
          this.usuarioService.logout();
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('Error de login:', err);
        
        if (err.status === 401) {
          this.errorMessage = 'Credenciales inválidas. Verifique su correo y contraseña.';
        } else if (err.status === 403) {
          this.errorMessage = 'Acceso denegado o usuario inactivo.';
        } else {
          this.errorMessage = 'Error al intentar iniciar sesión. Por favor, intente más tarde.';
        }
      }
    });
  }
}
