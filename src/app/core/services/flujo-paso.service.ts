import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FlujoPaso } from '../models/flujo-paso.model';

@Injectable({
  providedIn: 'root'
})
export class FlujoPasoService {
  private http = inject(HttpClient);

  getFlujoPasos(): Observable<FlujoPaso[]> {
    return this.http.get<FlujoPaso[]>('/flujos-paso');
  }

  getFlujoPasoById(id: number): Observable<FlujoPaso> {
    return this.http.get<FlujoPaso>(`/flujos-paso/${id}`);
  }

  createFlujoPaso(paso: Partial<FlujoPaso>): Observable<FlujoPaso> {
    return this.http.post<FlujoPaso>('/flujos-paso', paso);
  }

  updateFlujoPaso(id: number, paso: Partial<FlujoPaso>): Observable<FlujoPaso> {
    return this.http.put<FlujoPaso>(`/flujos-paso/${id}`, paso);
  }

  deleteFlujoPaso(id: number): Observable<void> {
    return this.http.delete<void>(`/flujos-paso/${id}`);
  }
}
