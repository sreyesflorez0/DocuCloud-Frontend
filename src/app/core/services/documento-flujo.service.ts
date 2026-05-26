import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DocumentoFlujo } from '../models/documento-flujo.model';

@Injectable({
  providedIn: 'root'
})
export class DocumentoFlujoService {
  private http = inject(HttpClient);

  getDocumentoFlujos(): Observable<DocumentoFlujo[]> {
    return this.http.get<DocumentoFlujo[]>('/documentos-flujo');
  }

  getDocumentoFlujoById(id: number): Observable<DocumentoFlujo> {
    return this.http.get<DocumentoFlujo>(`/documentos-flujo/${id}`);
  }

  createDocumentoFlujo(df: Partial<DocumentoFlujo>): Observable<DocumentoFlujo> {
    return this.http.post<DocumentoFlujo>('/documentos-flujo', df);
  }

  updateDocumentoFlujo(id: number, df: Partial<DocumentoFlujo>): Observable<DocumentoFlujo> {
    return this.http.put<DocumentoFlujo>(`/documentos-flujo/${id}`, df);
  }

  deleteDocumentoFlujo(id: number): Observable<void> {
    return this.http.delete<void>(`/documentos-flujo/${id}`);
  }
}
