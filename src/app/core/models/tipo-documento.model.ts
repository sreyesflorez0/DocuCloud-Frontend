export interface TipoDocumento {
  idTipoDocumento: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
  requiereAprobacion: boolean;
  organizacionId: number;
  organizacionNombre: string;
  flujoId: number;
  flujoNombre: string;
}
