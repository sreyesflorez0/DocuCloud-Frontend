import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const router = inject(Router);
  const usuarioService = inject(UsuarioService);

  let requestToForward = req;

  // Add the token to the Authorization header if it exists
  if (token) {
    requestToForward = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(requestToForward).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!req.url.includes('/auth/login')) {
        if (error.status === 401) {
          console.warn('Sesión expirada o token inválido. Redirigiendo al login...');
          usuarioService.logout();
          router.navigate(['/login'], { queryParams: { expired: true } });
        } else if (error.status === 403) {
          console.warn('Acceso denegado. No tienes permisos para este recurso.');
          // Do not logout, just notify the user (you could use a toast/snackbar here)
          // For now, we will let the component handle the error or just log it
          alert('No tienes permisos para acceder a este recurso.');
        }
      }
      return throwError(() => error);
    })
  );
};
