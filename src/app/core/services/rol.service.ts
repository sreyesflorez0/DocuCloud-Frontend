import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rol } from '../models/rol.model';

@Injectable({
  providedIn: 'root'
})
export class RolService {
  private http = inject(HttpClient);

  getRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>('/roles');
  }

  getRolById(id: number): Observable<Rol> {
    return this.http.get<Rol>(`/roles/${id}`);
  }

  createRol(rol: Partial<Rol>): Observable<Rol> {
    return this.http.post<Rol>('/roles', rol);
  }

  updateRol(id: number, rol: Partial<Rol>): Observable<Rol> {
    return this.http.put<Rol>(`/roles/${id}`, rol);
  }

  deleteRol(id: number): Observable<void> {
    return this.http.delete<void>(`/roles/${id}`);
  }
}
