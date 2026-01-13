
import { Estudiante, Actividad, Asistencia, Comunidad, Inscripcion, EstadoActividad } from '../types';

const KEYS = {
  ESTUDIANTES: 'mr_v3_estudiantes',
  ACTIVIDADES: 'mr_v3_actividades',
  ASISTENCIAS: 'mr_v3_asistencias',
  COMUNIDADES: 'mr_v3_comunidades',
  INSCRIPCIONES: 'mr_v3_inscripciones'
};

export const storageService = {
  init: () => {
    Object.values(KEYS).forEach(key => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify([]));
    });
  },

  // COMUNIDADES
  getComunidades: (): Comunidad[] => JSON.parse(localStorage.getItem(KEYS.COMUNIDADES) || '[]'),
  saveComunidad: (item: Comunidad) => {
    const items = storageService.getComunidades();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) items[idx] = item; else items.push(item);
    localStorage.setItem(KEYS.COMUNIDADES, JSON.stringify(items));
  },
  deleteComunidad: (id: string): boolean => {
    const students = storageService.getEstudiantes();
    if (students.some(s => s.comunidadId === id)) return false; // Restrict
    const items = storageService.getComunidades().filter(i => i.id !== id);
    localStorage.setItem(KEYS.COMUNIDADES, JSON.stringify(items));
    return true;
  },

  // ESTUDIANTES
  getEstudiantes: (): Estudiante[] => JSON.parse(localStorage.getItem(KEYS.ESTUDIANTES) || '[]'),
  saveEstudiante: (item: Estudiante) => {
    const items = storageService.getEstudiantes();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) items[idx] = item; else items.push(item);
    localStorage.setItem(KEYS.ESTUDIANTES, JSON.stringify(items));
  },
  deleteEstudiante: (id: string): boolean => {
    const ins = storageService.getInscripciones();
    if (ins.some(i => i.estudianteId === id)) return false; // Restrict
    const items = storageService.getEstudiantes().filter(i => i.id !== id);
    localStorage.setItem(KEYS.ESTUDIANTES, JSON.stringify(items));
    return true;
  },

  // ACTIVIDADES
  getActividades: (): Actividad[] => JSON.parse(localStorage.getItem(KEYS.ACTIVIDADES) || '[]'),
  saveActividad: (item: Actividad) => {
    const items = storageService.getActividades();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) items[idx] = item; else items.push(item);
    localStorage.setItem(KEYS.ACTIVIDADES, JSON.stringify(items));
  },
  deleteActividad: (id: string) => {
    // Cascada para inscripciones y asistencias (Decisión técnica: Limpieza total)
    localStorage.setItem(KEYS.ACTIVIDADES, JSON.stringify(storageService.getActividades().filter(i => i.id !== id)));
    localStorage.setItem(KEYS.INSCRIPCIONES, JSON.stringify(storageService.getInscripciones().filter(i => i.actividadId !== id)));
    localStorage.setItem(KEYS.ASISTENCIAS, JSON.stringify(storageService.getAsistencias().filter(i => i.actividadId !== id)));
  },

  // INSCRIPCIONES
  getInscripciones: (): Inscripcion[] => JSON.parse(localStorage.getItem(KEYS.INSCRIPCIONES) || '[]'),
  addInscripcion: (actId: string, estId: string) => {
    const items = storageService.getInscripciones();
    if (!items.find(i => i.actividadId === actId && i.estudianteId === estId)) {
      items.push({ id: Math.random().toString(36).substr(2, 9), actividadId: actId, estudianteId: estId, enrolledAt: new Date().toISOString() });
      localStorage.setItem(KEYS.INSCRIPCIONES, JSON.stringify(items));
    }
  },
  removeInscripcion: (actId: string, estId: string) => {
    const items = storageService.getInscripciones().filter(i => !(i.actividadId === actId && i.estudianteId === estId));
    localStorage.setItem(KEYS.INSCRIPCIONES, JSON.stringify(items));
  },

  // ASISTENCIAS
  getAsistencias: (): Asistencia[] => JSON.parse(localStorage.getItem(KEYS.ASISTENCIAS) || '[]'),
  saveAsistencia: (asist: Asistencia) => {
    const items = storageService.getAsistencias();
    const filtered = items.filter(a => !(a.actividadId === asist.actividadId && a.estudianteId === asist.estudianteId));
    filtered.push(asist);
    localStorage.setItem(KEYS.ASISTENCIAS, JSON.stringify(filtered));
  }
};
