import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Carpeta } from '../models/carpeta.model';

@Injectable({
  providedIn: 'root'
})
export class CarpetaService {
  private http = inject(HttpClient);

  getCarpetas(): Observable<Carpeta[]> {
    return this.http.get<Carpeta[]>('/carpetas');
  }

  getCarpetaById(id: number): Observable<Carpeta> {
    return this.http.get<Carpeta>(`/carpetas/${id}`);
  }

  createCarpeta(carpeta: Partial<Carpeta>): Observable<Carpeta> {
    return this.http.post<Carpeta>('/carpetas', carpeta);
  }

  updateCarpeta(id: number, carpeta: Partial<Carpeta>): Observable<Carpeta> {
    return this.http.put<Carpeta>(`/carpetas/${id}`, carpeta);
  }

  deleteCarpeta(id: number): Observable<void> {
    return this.http.delete<void>(`/carpetas/${id}`);
  }
}
