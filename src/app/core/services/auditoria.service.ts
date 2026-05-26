import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Auditoria } from '../models/auditoria.model';

@Injectable({
  providedIn: 'root'
})
export class AuditoriaService {
  private http = inject(HttpClient);

  getAuditorias(): Observable<Auditoria[]> {
    return this.http.get<Auditoria[]>('/auditorias');
  }

  getAuditoriaById(id: number): Observable<Auditoria> {
    return this.http.get<Auditoria>(`/auditorias/${id}`);
  }

  createAuditoria(auditoria: Partial<Auditoria>): Observable<Auditoria> {
    return this.http.post<Auditoria>('/auditorias', auditoria);
  }

  updateAuditoria(id: number, auditoria: Partial<Auditoria>): Observable<Auditoria> {
    return this.http.put<Auditoria>(`/auditorias/${id}`, auditoria);
  }

  deleteAuditoria(id: number): Observable<void> {
    return this.http.delete<void>(`/auditorias/${id}`);
  }
}
