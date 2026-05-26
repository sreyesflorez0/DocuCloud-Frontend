import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Documento } from '../models/documento.model';

@Injectable({
  providedIn: 'root'
})
export class DocumentoService {
  private http = inject(HttpClient);

  getDocumentos(): Observable<Documento[]> {
    return this.http.get<Documento[]>('/documentos');
  }

  getDocumentoById(id: number): Observable<Documento> {
    return this.http.get<Documento>(`/documentos/${id}`);
  }

  createDocumento(doc: Partial<Documento>): Observable<Documento> {
    return this.http.post<Documento>('/documentos', doc);
  }

  updateDocumento(id: number, doc: Partial<Documento>): Observable<Documento> {
    return this.http.put<Documento>(`/documentos/${id}`, doc);
  }

  deleteDocumento(id: number): Observable<void> {
    return this.http.delete<void>(`/documentos/${id}`);
  }

  countDocumentos(): Observable<number> {
    return this.http.get<number>('/documentos/count');
  }
}
