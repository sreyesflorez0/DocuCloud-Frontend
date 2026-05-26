import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { VersionDocumento } from '../models/version-documento.model';

@Injectable({
  providedIn: 'root'
})
export class VersionDocumentoService {
  private http = inject(HttpClient);

  getVersionDocumentos(): Observable<VersionDocumento[]> {
    return this.http.get<VersionDocumento[]>('/versiones-documento');
  }

  getVersionDocumentoById(id: number): Observable<VersionDocumento> {
    return this.http.get<VersionDocumento>(`/versiones-documento/${id}`);
  }

  createVersionDocumento(vd: Partial<VersionDocumento>): Observable<VersionDocumento> {
    return this.http.post<VersionDocumento>('/versiones-documento', vd);
  }

  updateVersionDocumento(id: number, vd: Partial<VersionDocumento>): Observable<VersionDocumento> {
    return this.http.put<VersionDocumento>(`/versiones-documento/${id}`, vd);
  }

  deleteVersionDocumento(id: number): Observable<void> {
    return this.http.delete<void>(`/versiones-documento/${id}`);
  }
}
