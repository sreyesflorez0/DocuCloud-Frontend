export interface Auditoria {
  idAuditoria: number;
  accion: string;
  entidad: string;
  idEntidad: number;
  descripcion: string;
  fechaEvento: string;
  usuarioId: number;
  usuarioNombreCompleto: string;
  organizacionId: number;
  organizacionNombre: string;
}
