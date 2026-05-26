import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TareaFlujo } from '../models/tarea-flujo.model';

@Injectable({
  providedIn: 'root'
})
export class TareaFlujoService {
  private http = inject(HttpClient);

  getTareaFlujos(): Observable<TareaFlujo[]> {
    return this.http.get<TareaFlujo[]>('/tareas-flujo');
  }

  getTareaFlujoById(id: number): Observable<TareaFlujo> {
    return this.http.get<TareaFlujo>(`/tareas-flujo/${id}`);
  }

  createTareaFlujo(tf: Partial<TareaFlujo>): Observable<TareaFlujo> {
    return this.http.post<TareaFlujo>('/tareas-flujo', tf);
  }

  updateTareaFlujo(id: number, tf: Partial<TareaFlujo>): Observable<TareaFlujo> {
    return this.http.put<TareaFlujo>(`/tareas-flujo/${id}`, tf);
  }

  deleteTareaFlujo(id: number): Observable<void> {
    return this.http.delete<void>(`/tareas-flujo/${id}`);
  }
}
