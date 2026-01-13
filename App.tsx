
import React, { useState, useEffect, useMemo } from 'react';
import { View, Estudiante, Actividad, Asistencia, Comunidad, Inscripcion, Sexo, EstadoEstudiante, EstadoActividad } from './types';
import { storageService } from './services/storageService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const App = () => {
  const [view, setView] = useState<View>('HOME');
  const [selectedAct, setSelectedAct] = useState<Actividad | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  useEffect(() => {
    storageService.init();
  }, []);

  const triggerRefresh = () => setRefresh(prev => prev + 1);

  // --- COMPONENTES UI ---
  const ErrorModal = () => errorModal ? (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl space-y-4 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl">
          <i className="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 className="text-xl font-bold text-slate-800">Error de Registro</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{errorModal}</p>
        <button 
          onClick={() => setErrorModal(null)} 
          className="w-full py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-colors"
        >
          Entendido
        </button>
      </div>
    </div>
  ) : null;

  const Sidebar = () => (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t md:relative md:flex-col md:h-screen md:w-64 md:border-r p-2 flex justify-around md:justify-start gap-2 z-50">
      <div className="hidden md:block p-4 mb-4 border-b">
        <h1 className="text-xl font-bold flex items-center gap-2 text-slate-900"><i className="fa-solid fa-brain text-blue-600"></i> MenteRural</h1>
      </div>
      {[
        { id: 'HOME', label: 'Inicio', icon: 'fa-house' },
        { id: 'COMUNIDADES', label: 'Comunidades', icon: 'fa-map' },
        { id: 'ESTUDIANTES', label: 'Estudiantes', icon: 'fa-users' },
        { id: 'ACTIVIDADES', label: 'Actividades', icon: 'fa-calendar-days' },
        { id: 'DASHBOARD', label: 'Reportes', icon: 'fa-chart-line' },
      ].map(item => (
        <button key={item.id} onClick={() => setView(item.id as View)} className={`p-3 rounded-xl flex flex-col md:flex-row items-center gap-3 transition-all ${view === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}>
          <i className={`fa-solid ${item.icon}`}></i>
          <span className="text-[10px] md:text-sm font-bold">{item.label}</span>
        </button>
      ))}
    </nav>
  );

  const exportToCSV = (data: any[], fileName: string, periodInfo: string) => {
    if (data.length === 0) return alert('No hay datos para exportar');
    const headers = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(`"SISTEMA MENTERURAL - GESTIÓN PSICOLÓGICA"`);
    csvRows.push(`"REPORTE:","${fileName.toUpperCase()}"`);
    csvRows.push(`"PERIODO:","${periodInfo}"`);
    csvRows.push(`"GENERADO:","${new Date().toLocaleString()}"`);
    csvRows.push('');
    csvRows.push(headers.map(h => `"${h.toUpperCase()}"`).join(','));
    data.forEach(row => {
      const values = headers.map(header => `"${row[header]?.toString().replace(/"/g, '""') || ''}"`);
      csvRows.push(values.join(','));
    });
    const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${fileName.replace(/\s+/g, '_')}.csv`;
    link.click();
  };

  const HomeView = () => {
    const actividades = storageService.getActividades();
    const estudiantes = storageService.getEstudiantes();
    const asistencias = storageService.getAsistencias();
    const inscripciones = storageService.getInscripciones();
    const agendaSemanal = useMemo(() => {
      const hoy = new Date();
      return Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(); d.setDate(hoy.getDate() + i);
        const iso = d.toISOString().split('T')[0];
        return { fecha: iso, label: d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }), actividades: actividades.filter(a => a.fecha === iso) };
      });
    }, [actividades]);

    return (
      <div className="p-6 space-y-8 animate-in fade-in duration-500">
        <header className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Agenda y Resumen</h2>
            <p className="text-sm text-slate-500 font-medium">Panel de control psicológico en campo</p>
          </div>
          <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600"><i className="fa-solid fa-user-doctor"></i></div>
        </header>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Estudiantes</p><span className="text-2xl font-black">{estudiantes.length}</span></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Actividades</p><span className="text-2xl font-black text-blue-600">{actividades.length}</span></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 border-l-4 border-emerald-500"><p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Asistencias</p><span className="text-2xl font-black text-emerald-600">{asistencias.filter(a => a.attended).length}</span></div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tasa Global</p><span className="text-2xl font-black text-slate-700">{inscripciones.length > 0 ? ((asistencias.filter(a => a.attended).length / inscripciones.length) * 100).toFixed(0) : '--'}%</span></div>
        </div>
        <section className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><i className="fa-solid fa-calendar-week text-blue-500"></i> Vista Semanal</h3>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {agendaSemanal.map(dia => (
              <div key={dia.fecha} className="min-w-[140px] bg-slate-50 p-4 rounded-2xl border flex flex-col items-center">
                <span className="text-xs font-bold text-slate-400 uppercase">{dia.label.split(' ')[0]}</span>
                <span className="text-xl font-black text-slate-800 mb-2">{dia.label.split(' ')[1]}</span>
                <div className="flex flex-col gap-1 w-full">
                  {dia.actividades.map(a => (
                    <div key={a.id} onClick={() => { setSelectedAct(a); setView('DETALLE_ACTIVIDAD'); }} className="text-[10px] bg-blue-100 text-blue-700 p-2 rounded-xl font-bold cursor-pointer hover:bg-blue-600 hover:text-white transition-all truncate text-center">{a.nombre}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  const ComunidadesView = () => {
    const [nombre, setNombre] = useState('');
    const items = storageService.getComunidades();
    const handleSave = () => {
      if (!nombre) return;
      if (items.some(i => i.nombre.toLowerCase() === nombre.toLowerCase())) return setErrorModal("Ya existe una comunidad con este nombre.");
      storageService.saveComunidad({ id: Math.random().toString(36).substr(2, 9), nombre, sector: 'Rural', createdAt: new Date().toISOString() });
      setNombre(''); triggerRefresh();
    };
    return (
      <div className="p-6 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Comunidades</h2>
        <div className="flex gap-3 bg-white p-2 rounded-2xl border shadow-sm">
          <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre comunidad..." className="flex-1 p-3 bg-slate-50 rounded-xl outline-none text-sm" />
          <button onClick={handleSave} className="bg-blue-600 text-white px-6 rounded-xl font-bold">Añadir</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map(c => (
            <div key={c.id} className="bg-white p-4 rounded-2xl border flex justify-between items-center">
              <span className="font-bold text-slate-700">{c.nombre}</span>
              <button onClick={() => { if(storageService.deleteComunidad(c.id)) triggerRefresh(); else setErrorModal("No se puede eliminar: existen estudiantes vinculados."); }} className="text-slate-300 hover:text-red-500"><i className="fa-solid fa-trash-can"></i></button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const EstudiantesView = () => {
    const [form, setForm] = useState<Partial<Estudiante>>({ sexo: Sexo.Femenino, estado: EstadoEstudiante.Activo });
    const items = storageService.getEstudiantes();
    const comunidades = storageService.getComunidades();
    const handleSave = () => {
      if (!form.nombre || !form.apellido || !form.identificacion || !form.comunidadId) return setErrorModal("Por favor complete todos los campos obligatorios.");
      if (items.some(e => e.identificacion === form.identificacion)) return setErrorModal("Ya existe un estudiante con esta identificación.");
      storageService.saveEstudiante({ ...form, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() } as Estudiante);
      setForm({ sexo: Sexo.Femenino, estado: EstadoEstudiante.Activo }); triggerRefresh();
    };
    return (
      <div className="p-6 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Registro Estudiantil</h2>
        <div className="bg-white p-6 rounded-3xl border space-y-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={form.nombre || ''} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Nombres" className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <input value={form.apellido || ''} onChange={e => setForm({...form, apellido: e.target.value})} placeholder="Apellidos" className="p-3 bg-slate-50 border rounded-xl outline-none" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={form.identificacion || ''} onChange={e => setForm({...form, identificacion: e.target.value})} placeholder="N° Identificación" className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <select value={form.comunidadId || ''} onChange={e => setForm({...form, comunidadId: e.target.value})} className="p-3 bg-slate-50 border rounded-xl outline-none">
              <option value="">Comunidad...</option>
              {comunidades.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <button onClick={handleSave} className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg hover:bg-blue-700 transition-all">Guardar Registro Estudiantil</button>
        </div>
        <div className="grid gap-3">
          {items.map(e => (
            <div key={e.id} className="bg-white p-4 rounded-2xl border flex justify-between items-center shadow-sm">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 text-xs font-bold uppercase">{e.nombre[0]}{e.apellido[0]}</div>
                <div>
                  <p className="font-bold text-slate-800">{e.nombre} {e.apellido}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">ID: {e.identificacion} • {comunidades.find(c => c.id === e.comunidadId)?.nombre}</p>
                </div>
              </div>
              <button onClick={() => { if(storageService.deleteEstudiante(e.id)) triggerRefresh(); else setErrorModal("Error: El estudiante tiene histórico de sesiones."); }} className="text-slate-300 hover:text-red-500"><i className="fa-solid fa-trash-can"></i></button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const ActividadesView = () => {
    const items = storageService.getActividades();
    const comunidades = storageService.getComunidades();
    const [f, setF] = useState<Partial<Actividad>>({ estado: EstadoActividad.Planificada });
    const handleSave = () => {
      if (!f.nombre || !f.fecha || !f.comunidadId) return setErrorModal("El nombre, fecha y comunidad son obligatorios.");
      storageService.saveActividad({ ...f, id: Math.random().toString(36).substr(2, 9), hora: '08:00', facilitador: 'Especialista' } as Actividad);
      setF({ estado: EstadoActividad.Planificada }); triggerRefresh();
    };
    return (
      <div className="p-6 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Plan de Trabajo</h2>
        <div className="bg-white p-6 rounded-3xl border space-y-4 shadow-sm">
          <input value={f.nombre || ''} onChange={e => setF({...f, nombre: e.target.value})} placeholder="Título de la sesión" className="w-full p-3 bg-slate-50 border rounded-xl outline-none" />
          <textarea value={f.descripcion || ''} onChange={e => setF({...f, descripcion: e.target.value})} placeholder="Descripción del taller..." className="w-full p-3 bg-slate-50 border rounded-xl h-24 outline-none text-sm resize-none" />
          <div className="grid grid-cols-2 gap-4">
            <input type="date" value={f.fecha || ''} onChange={e => setF({...f, fecha: e.target.value})} className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <select value={f.comunidadId || ''} onChange={e => setF({...f, comunidadId: e.target.value})} className="p-3 bg-slate-50 border rounded-xl outline-none">
              <option value="">Comunidad...</option>
              {comunidades.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
          <button onClick={handleSave} className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all">Planificar Actividad</button>
        </div>
        <div className="grid gap-3">
          {items.map(a => (
            <div key={a.id} onClick={() => { setSelectedAct(a); setView('DETALLE_ACTIVIDAD'); }} className="bg-white p-4 rounded-xl border flex justify-between items-center cursor-pointer hover:border-blue-500 shadow-sm transition-all group">
              <div>
                <h4 className="font-bold group-hover:text-blue-600">{a.nombre}</h4>
                <p className="text-xs text-slate-500">{a.fecha} • {comunidades.find(c => c.id === a.comunidadId)?.nombre}</p>
              </div>
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${a.estado === EstadoActividad.Ejecutada ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.estado}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const DetalleActividadView = ({ act }: { act: Actividad }) => {
    const [tab, setTab] = useState<'INSCRIPCION' | 'DETALLE'>('INSCRIPCION');
    const allEsts = storageService.getEstudiantes();
    const inscripciones = storageService.getInscripciones();
    const inscritosIds = inscripciones.filter(i => i.actividadId === act.id).map(i => i.estudianteId);
    const inscritos = allEsts.filter(e => inscritosIds.includes(e.id));
    const noInscritos = allEsts.filter(e => !inscritosIds.includes(e.id) && e.comunidadId === act.comunidadId);
    return (
      <div className="p-6 space-y-6">
        <header className="flex items-center gap-4">
          <button onClick={() => setView('ACTIVIDADES')} className="text-slate-400 hover:text-slate-900"><i className="fa-solid fa-arrow-left"></i></button>
          <h2 className="text-xl font-bold">{act.nombre}</h2>
        </header>
        <div className="bg-white p-6 rounded-3xl border shadow-sm">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Descripción</p>
          <p className="text-sm text-slate-600 italic">{act.descripcion || "Sin descripción proporcionada."}</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-2xl">
          <button onClick={() => setTab('INSCRIPCION')} className={`flex-1 py-3 font-bold text-sm rounded-xl transition-all ${tab === 'INSCRIPCION' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}>Inscritos ({inscritos.length})</button>
          <button onClick={() => setTab('DETALLE')} className={`flex-1 py-3 font-bold text-sm rounded-xl transition-all ${tab === 'DETALLE' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}>Gestión</button>
        </div>
        {tab === 'INSCRIPCION' ? (
          <div className="space-y-6">
            <div className="grid gap-2">
              {inscritos.map(e => (
                <div key={e.id} className="bg-white p-3 rounded-xl border flex justify-between items-center shadow-sm">
                  <span className="text-sm font-bold">{e.nombre} {e.apellido}</span>
                  <button onClick={() => { storageService.removeInscripcion(act.id, e.id); triggerRefresh(); }} className="text-red-400"><i className="fa-solid fa-user-minus"></i></button>
                </div>
              ))}
              {inscritos.length === 0 && <p className="text-center py-6 text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-dashed">No hay inscritos.</p>}
            </div>
            <div className="grid gap-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Disponibles en Comunidad</h4>
              {noInscritos.map(e => (
                <div key={e.id} className="bg-white p-3 rounded-xl border flex justify-between items-center opacity-70 hover:opacity-100">
                  <span className="text-sm">{e.nombre} {e.apellido}</span>
                  <button onClick={() => { storageService.addInscripcion(act.id, e.id); triggerRefresh(); }} className="text-blue-500"><i className="fa-solid fa-user-plus"></i></button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button onClick={() => setView('ASISTENCIA')} disabled={act.estado === EstadoActividad.Ejecutada} className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg disabled:opacity-50">
              {act.estado === EstadoActividad.Ejecutada ? 'Actividad Ejecutada' : 'Tomar Asistencia'}
            </button>
            <button onClick={() => { storageService.deleteActividad(act.id); setView('ACTIVIDADES'); }} className="w-full py-4 text-red-500 font-bold border-2 border-red-50 rounded-2xl">Eliminar Actividad Permanentemente</button>
          </div>
        )}
      </div>
    );
  };

  const AsistenciaView = ({ act }: { act: Actividad }) => {
    const allEsts = storageService.getEstudiantes();
    const inscritosIds = storageService.getInscripciones().filter(i => i.actividadId === act.id).map(i => i.estudianteId);
    const inscritos = allEsts.filter(e => inscritosIds.includes(e.id));
    const [currentAsist, setCurrentAsist] = useState<Record<string, boolean>>({});
    const handleConfirmar = () => {
      inscritos.forEach(e => storageService.saveAsistencia({
        id: `${act.id}-${e.id}`, actividadId: act.id, estudianteId: e.id, attended: currentAsist[e.id] || false, executedAt: new Date().toISOString(), recordedBy: 'Especialista'
      }));
      storageService.saveActividad({ ...act, estado: EstadoActividad.Ejecutada });
      setView('ACTIVIDADES');
    };
    return (
      <div className="p-6 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Pasar Lista</h2>
        <div className="grid gap-3">
          {inscritos.map(e => (
            <div key={e.id} onClick={() => setCurrentAsist(p => ({...p, [e.id]: !p[e.id]}))} className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center ${currentAsist[e.id] ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-slate-100'}`}>
              <span className="font-bold text-slate-800">{e.nombre} {e.apellido}</span>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${currentAsist[e.id] ? 'bg-emerald-600 text-white' : 'border-2'}`}>
                {currentAsist[e.id] && <i className="fa-solid fa-check"></i>}
              </div>
            </div>
          ))}
        </div>
        <button onClick={handleConfirmar} className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-xl hover:bg-emerald-700">Guardar Ejecución Real</button>
      </div>
    );
  };

  const DashboardView = () => {
    const [reportType, setReportType] = useState<'GENERAL' | 'ESTUDIANTE'>('GENERAL');
    const [viewMode, setViewMode] = useState<'mensual' | 'anual'>('mensual');
    const [selMonth, setSelMonth] = useState(new Date().toISOString().substring(0, 7));
    const [selYear, setSelYear] = useState(new Date().getFullYear().toString());
    const [selectedStudentId, setSelectedStudentId] = useState('');

    const allEsts = storageService.getEstudiantes();
    const allActs = storageService.getActividades();
    const allAsist = storageService.getAsistencias();
    const allInsc = storageService.getInscripciones();
    const comunidades = storageService.getComunidades();

    const filteredActs = useMemo(() => {
      return allActs.filter(a => viewMode === 'mensual' ? a.fecha.startsWith(selMonth) : a.fecha.startsWith(selYear));
    }, [allActs, viewMode, selMonth, selYear]);

    const stats = useMemo(() => {
      const executed = filteredActs.filter(a => a.estado === EstadoActividad.Ejecutada);
      const ids = executed.map(a => a.id);
      const asistencias = allAsist.filter(a => ids.includes(a.actividadId) && a.attended);
      const inscritos = allInsc.filter(i => ids.includes(i.actividadId));
      return { executed, asistencias, inscritos };
    }, [filteredActs, allAsist, allInsc]);

    const studentHistory = useMemo(() => {
      if (!selectedStudentId) return [];
      return allActs
        .filter(a => a.estado === EstadoActividad.Ejecutada)
        .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
        .map(a => ({
          fecha: a.fecha,
          actividad: a.nombre,
          asistio: allAsist.find(as => as.actividadId === a.id && as.estudianteId === selectedStudentId)?.attended ? 1 : 0
        }));
    }, [selectedStudentId, allActs, allAsist]);

    const chartData = useMemo(() => {
      return stats.executed.map(a => ({
        name: a.nombre.length > 12 ? a.nombre.substring(0, 10) + '...' : a.nombre,
        asistentes: allAsist.filter(as => as.actividadId === a.id && as.attended).length,
        inscritos: allInsc.filter(i => i.actividadId === a.id).length
      }));
    }, [stats.executed, allAsist, allInsc]);

    const handleExportGeneral = () => {
      const data = stats.executed.map((actItem, idx) => ({
        COD_REPORTE: `T-${actItem.fecha.replace(/-/g, '')}-${idx + 1}`,
        NOMBRE: actItem.nombre,
        FECHA: actItem.fecha,
        COMUNIDAD: comunidades.find(c => c.id === actItem.comunidadId)?.nombre || 'N/A',
        INSCRITOS: allInsc.filter(i => i.actividadId === actItem.id).length,
        ASISTENTES: allAsist.filter(as => as.actividadId === actItem.id && as.attended).length,
        PORCENTAJE: allInsc.filter(i => i.actividadId === actItem.id).length > 0 
          ? ((allAsist.filter(as => as.actividadId === actItem.id && as.attended).length / allInsc.filter(i => i.actividadId === actItem.id).length) * 100).toFixed(0) + '%'
          : '0%'
      }));
      exportToCSV(data, 'Reporte_General', viewMode === 'mensual' ? selMonth : selYear);
    };

    const handleExportStudent = () => {
      const student = allEsts.find(e => e.id === selectedStudentId);
      if (!student) return;
      const data = studentHistory.map(h => ({ FECHA: h.fecha, ACTIVIDAD: h.actividad, ASISTENCIA: h.asistio ? 'PRESENTE' : 'AUSENTE' }));
      exportToCSV(data, `Paciente_${student.nombre}_${student.apellido}`, "Historial Clínico");
    };

    return (
      <div className="p-6 space-y-6 animate-in fade-in duration-500">
        <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Reportes de Análisis</h2>
            <div className="flex bg-slate-200 p-1 rounded-full mt-3 w-fit">
              <button onClick={() => setReportType('GENERAL')} className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${reportType === 'GENERAL' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>General</button>
              <button onClick={() => setReportType('ESTUDIANTE')} className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${reportType === 'ESTUDIANTE' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>Estudiante</button>
            </div>
          </div>
          <div className="flex items-center bg-white p-1.5 rounded-2xl border shadow-sm self-start">
            <button onClick={() => setViewMode('mensual')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'mensual' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500'}`}>Mensual</button>
            <button onClick={() => setViewMode('anual')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${viewMode === 'anual' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500'}`}>Anual</button>
            <div className="w-px h-6 bg-slate-100 mx-3"></div>
            {viewMode === 'mensual' ? (
              <input type="month" value={selMonth} onChange={e => setSelMonth(e.target.value)} className="bg-slate-50 border-none outline-none text-xs font-bold px-3 py-1.5 rounded-xl text-blue-600 cursor-pointer" />
            ) : (
              <select value={selYear} onChange={e => setSelYear(e.target.value)} className="bg-slate-50 border-none outline-none text-xs font-bold px-3 py-1.5 rounded-xl text-blue-600 cursor-pointer">
                {['2025','2026','2027','2028','2029','2030'].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            )}
          </div>
        </header>

        {reportType === 'GENERAL' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-3xl border shadow-sm"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Talleres Ejecutados</p><span className="text-3xl font-black">{stats.executed.length}</span></div>
              <div className="bg-white p-6 rounded-3xl border shadow-sm"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Asistentes</p><span className="text-3xl font-black text-emerald-600">{stats.asistencias.length}</span></div>
              <button onClick={handleExportGeneral} className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl hover:bg-slate-800 transition-all flex flex-col items-center justify-center gap-2"><i className="fa-solid fa-file-csv text-2xl"></i><span className="text-sm font-bold">Descargar Reporte</span></button>
            </div>
            <div className="bg-white p-6 rounded-3xl border shadow-sm">
              <h4 className="font-bold text-slate-700 mb-6 tracking-tight">Participación por Taller (Inscritos vs Asistentes)</h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis 
                      fontSize={10} 
                      axisLine={false} 
                      tickLine={false} 
                      allowDecimals={false}
                    />
                    <Tooltip 
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} 
                      itemStyle={{fontSize: '11px', fontWeight: 'bold'}}
                    />
                    <Legend iconType="circle" wrapperStyle={{paddingTop: '20px', fontSize: '12px'}} />
                    <Bar dataKey="inscritos" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Estudiantes Inscritos" />
                    <Bar dataKey="asistentes" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Asistentes Reales" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border shadow-sm">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block px-1">Seguimiento Individual</label>
              <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm">
                <option value="">Buscar estudiante...</option>
                {allEsts.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellido} ({e.identificacion})</option>)}
              </select>
            </div>
            {selectedStudentId && (
              <div className="animate-in slide-in-from-bottom duration-500 space-y-6">
                <div className="bg-white p-6 rounded-3xl border shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <h4 className="font-bold text-slate-800 text-lg">Curva de Progreso</h4>
                    <button onClick={handleExportStudent} className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all flex items-center gap-2"><i className="fa-solid fa-download"></i> CSV</button>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={studentHistory}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="fecha" fontSize={10} axisLine={false} tickLine={false} />
                        <YAxis hide domain={[0, 1.2]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="asistio" stroke="#3b82f6" strokeWidth={4} dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="grid gap-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Histórico Personal</p>
                  {studentHistory.slice().reverse().map((h, i) => (
                    <div key={i} className="bg-white p-4 rounded-2xl border flex justify-between items-center">
                      <div><p className="font-bold text-slate-800 text-sm">{h.actividad}</p><p className="text-[10px] text-slate-400">{h.fecha}</p></div>
                      <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${h.asistio ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{h.asistio ? 'Asistió' : 'Ausente'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    switch (view) {
      case 'HOME': return <HomeView />;
      case 'COMUNIDADES': return <ComunidadesView />;
      case 'ESTUDIANTES': return <EstudiantesView />;
      case 'ACTIVIDADES': return <ActividadesView />;
      case 'DETALLE_ACTIVIDAD': return selectedAct ? <DetalleActividadView act={selectedAct} /> : <ActividadesView />;
      case 'ASISTENCIA': return selectedAct ? <AsistenciaView act={selectedAct} /> : <ActividadesView />;
      case 'DASHBOARD': return <DashboardView />;
      default: return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pb-20 md:pb-0 font-sans selection:bg-blue-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full max-w-5xl mx-auto scroll-smooth">
        {renderContent()}
      </main>
      <ErrorModal />
    </div>
  );
};

export default App;
