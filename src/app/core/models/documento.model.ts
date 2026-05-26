export interface Documento {
  idDocumento: number;
  titulo: string;
  descripcion: string;
  estado: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
  carpetaId: number;
  carpetaNombre: string;
  organizacionId: number;
  organizacionNombre: string;
  tipoDocumentoId: number;
  tipoDocumentoNombre: string;
}
