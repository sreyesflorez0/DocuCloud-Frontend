export interface TareaFlujo {
  idTareaFlujo: number;
  estadoTarea: boolean;
  fechaAsignacion: string;
  fechaResolucion: string;
  comentario: string;
  documentoFlujoId: number;
  flujoPasoId: number;
  flujoPasoNombre: string;
  usuarioId: number;
  usuarioNombreCompleto: string;
}
