import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private http = inject(HttpClient);
  private currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('currentUser');
      }
    }
  }

  getCurrentUser(): Usuario | null {
    return this.currentUserSubject.value;
  }

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>('/usuarios');
  }

  getUsuarioById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`/usuarios/${id}`);
  }

  getUsuarioByCorreo(correo: string): Observable<Usuario> {
    return this.http.get<Usuario>(`/usuarios/correo?correo=${encodeURIComponent(correo)}`);
  }

  createUsuario(usuario: Partial<Usuario>): Observable<Usuario> {
    return this.http.post<Usuario>('/usuarios', usuario);
  }

  updateUsuario(id: number, usuario: Partial<Usuario>): Observable<Usuario> {
    return this.http.put<Usuario>(`/usuarios/${id}`, usuario);
  }

  deleteUsuario(id: number): Observable<void> {
    return this.http.delete<void>(`/usuarios/${id}`);
  }

  login(correo: string, contrasena: string): Observable<{token: string, usuario: Usuario}> {
    return this.http.post<{token: string, usuario: Usuario}>('/auth/login', { correo, contrasena }).pipe(
      tap(response => {
        if (response && response.usuario && response.usuario.estado) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('currentUser', JSON.stringify(response.usuario));
          this.currentUserSubject.next(response.usuario);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }
}
