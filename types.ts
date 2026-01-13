
export enum Sexo {
  Masculino = 'Masculino',
  Femenino = 'Femenino',
  Otro = 'Otro'
}

export enum EstadoEstudiante {
  Activo = 'Activo',
  Inactivo = 'Inactivo'
}

export enum EstadoActividad {
  Planificada = 'Planificada',
  Ejecutada = 'Ejecutada',
  Cancelada = 'Cancelada'
}

export interface Comunidad {
  id: string;
  nombre: string;
  sector: string;
  createdAt: string;
}

export interface Estudiante {
  id: string;
  nombre: string;
  apellido: string;
  edad: number;
  sexo: Sexo;
  comunidadId: string;
  estado: EstadoEstudiante;
  identificacion: string;
  createdAt: string;
}

export interface Actividad {
  id: string;
  nombre: string;
  fecha: string; // ISO YYYY-MM-DD
  hora: string;
  lugar: string;
  facilitador: string;
  comunidadId: string;
  estado: EstadoActividad;
  descripcion: string;
}

export interface Inscripcion {
  id: string;
  actividadId: string;
  estudianteId: string;
  enrolledAt: string;
}

export interface Asistencia {
  id: string;
  actividadId: string;
  estudianteId: string;
  attended: boolean;
  observation?: string;
  executedAt: string; // Fecha real de registro
  recordedBy: string;
}

export type View = 'HOME' | 'COMUNIDADES' | 'ESTUDIANTES' | 'ACTIVIDADES' | 'DASHBOARD' | 'REGISTRO_ESTUDIANTE' | 'DETALLE_ACTIVIDAD' | 'ASISTENCIA';
