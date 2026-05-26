export interface Usuario {
  idUsuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  estado: boolean;
  fechaCreacion: string;
  ultimoAcceso: string;
  rolId: number;
  rolNombre: string;
  organizacionId: number;
  organizacionNombre: string;
}
