import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Flujo } from '../models/flujo.model';

@Injectable({
  providedIn: 'root'
})
export class FlujoService {
  private http = inject(HttpClient);

  getFlujos(): Observable<Flujo[]> {
    return this.http.get<Flujo[]>('/flujos');
  }

  getFlujoById(id: number): Observable<Flujo> {
    return this.http.get<Flujo>(`/flujos/${id}`);
  }

  createFlujo(flujo: Partial<Flujo>): Observable<Flujo> {
    return this.http.post<Flujo>('/flujos', flujo);
  }

  updateFlujo(id: number, flujo: Partial<Flujo>): Observable<Flujo> {
    return this.http.put<Flujo>(`/flujos/${id}`, flujo);
  }

  deleteFlujo(id: number): Observable<void> {
    return this.http.delete<void>(`/flujos/${id}`);
  }
}
