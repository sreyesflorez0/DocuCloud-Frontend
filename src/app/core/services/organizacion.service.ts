import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Organizacion } from '../models/organizacion.model';

@Injectable({
  providedIn: 'root'
})
export class OrganizacionService {
  private http = inject(HttpClient);

  getOrganizaciones(): Observable<Organizacion[]> {
    return this.http.get<Organizacion[]>('/organizaciones');
  }

  getOrganizacionById(id: number): Observable<Organizacion> {
    return this.http.get<Organizacion>(`/organizaciones/${id}`);
  }

  createOrganizacion(org: Partial<Organizacion>): Observable<Organizacion> {
    return this.http.post<Organizacion>('/organizaciones', org);
  }

  updateOrganizacion(id: number, org: Partial<Organizacion>): Observable<Organizacion> {
    return this.http.put<Organizacion>(`/organizaciones/${id}`, org);
  }

  deleteOrganizacion(id: number): Observable<void> {
    return this.http.delete<void>(`/organizaciones/${id}`);
  }
}
