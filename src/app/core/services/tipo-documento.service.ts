import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TipoDocumento } from '../models/tipo-documento.model';

@Injectable({
  providedIn: 'root'
})
export class TipoDocumentoService {
  private http = inject(HttpClient);

  getTiposDocumento(): Observable<TipoDocumento[]> {
    return this.http.get<TipoDocumento[]>('/tipos-documento');
  }

  getTipoDocumentoById(id: number): Observable<TipoDocumento> {
    return this.http.get<TipoDocumento>(`/tipos-documento/${id}`);
  }

  createTipoDocumento(tipo: Partial<TipoDocumento>): Observable<TipoDocumento> {
    return this.http.post<TipoDocumento>('/tipos-documento', tipo);
  }

  updateTipoDocumento(id: number, tipo: Partial<TipoDocumento>): Observable<TipoDocumento> {
    return this.http.put<TipoDocumento>(`/tipos-documento/${id}`, tipo);
  }

  deleteTipoDocumento(id: number): Observable<void> {
    return this.http.delete<void>(`/tipos-documento/${id}`);
  }
}
