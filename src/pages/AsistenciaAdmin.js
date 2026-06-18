import { useState, useEffect } from 'react';
import { asistenciaService, periodosService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, AlertTriangle, Calendar, RefreshCcw, CheckCircle, ExternalLink } from 'lucide-react';

export default function AsistenciaAdmin() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);
  const [periodos, setPeriodos] = useState([]);
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
    cargarPeriodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cargarPeriodos = async () => {
    try {
      const res = await periodosService.get();
      const perFiltrados = res.data.filter(p => p.empresaId === usuario?.empresaId || !usuario?.empresaId);
      setPeriodos(perFiltrados);
    } catch {}
  };

  const cargarDatos = async () => {
    try {
      setLoading(true);
      // Por defecto últimos 30 días
      const d = new Date(new Date().setDate(1)).toISOString().split('T')[0];
      const h = new Date().toISOString().split('T')[0];
      const res = await asistenciaService.getByEmpresa(usuario?.empresaId || 1, d, h);
      setDatos(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const convertirIncidencias = async () => {
    if (!periodoSeleccionado) return alert("Seleccione un periodo de nómina primero.");
    if (!window.confirm("Esto convertirá todas las faltas, retardos y horas extras de este periodo en incidencias para cálculo de nómina. ¿Continuar?")) return;
    
    try {
      setLoading(true);
      const res = await asistenciaService.convertirIncidencias(periodoSeleccionado);
      alert(res.data.mensaje);
    } catch (error) {
      alert(error.response?.data || "Error al convertir incidencias");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !datos) return <div style={{ color: '#fff', padding: 24 }}>Cargando asistencia...</div>;

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Clock color="#38bdf8" /> Control de Asistencia Avanzado
        </h2>
        <button 
          onClick={() => window.open('/reloj-checador', '_blank')}
          style={{ background: '#38bdf8', color: '#0f172a', border: 'none', padding: '10px 16px', borderRadius: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
        >
          Abrir Kiosko (Pantalla Completa) <ExternalLink size={18} />
        </button>
      </div>

      {/* KPIs Principales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, marginBottom: 32 }}>
        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ padding: 8, background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', borderRadius: 8 }}>
              <CheckCircle size={20} />
            </div>
            <span style={{ color: '#94a3b8', fontWeight: 500 }}>Asistencia Perfecta</span>
          </div>
          <h3 style={{ fontSize: 28, color: '#f8fafc', margin: 0 }}>{datos?.resumen?.presentes || 0}</h3>
          <span style={{ fontSize: 12, color: '#64748b' }}>Registros a tiempo</span>
        </div>

        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ padding: 8, background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', borderRadius: 8 }}>
              <AlertTriangle size={20} />
            </div>
            <span style={{ color: '#94a3b8', fontWeight: 500 }}>Retardos</span>
          </div>
          <h3 style={{ fontSize: 28, color: '#f8fafc', margin: 0 }}>{datos?.resumen?.retardos || 0}</h3>
          <span style={{ fontSize: 12, color: '#64748b' }}>Total acumulado en el periodo</span>
        </div>

        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ padding: 8, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 8 }}>
              <Calendar size={20} />
            </div>
            <span style={{ color: '#94a3b8', fontWeight: 500 }}>Faltas</span>
          </div>
          <h3 style={{ fontSize: 28, color: '#f8fafc', margin: 0 }}>{datos?.resumen?.faltas || 0}</h3>
          <span style={{ fontSize: 12, color: '#64748b' }}>Inasistencias injustificadas</span>
        </div>

        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ padding: 8, background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', borderRadius: 8 }}>
              <Clock size={20} />
            </div>
            <span style={{ color: '#94a3b8', fontWeight: 500 }}>Horas Extra</span>
          </div>
          <h3 style={{ fontSize: 28, color: '#f8fafc', margin: 0 }}>{datos?.resumen?.horasExtra || 0}</h3>
          <span style={{ fontSize: 12, color: '#64748b' }}>Hrs totales generadas</span>
        </div>
      </div>

      {/* Convertir a Nómina */}
      <div style={{ background: 'linear-gradient(to right, rgba(56, 189, 248, 0.1), transparent)', border: '1px solid rgba(56, 189, 248, 0.2)', padding: 24, borderRadius: 16, marginBottom: 32, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 300 }}>
          <h3 style={{ color: '#f8fafc', margin: '0 0 8px 0' }}>Sincronizar con Nómina</h3>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: 14 }}>
            Convierte automáticamente todos los retardos, faltas y horas extra registrados en el reloj checador en incidencias formales (deducciones y pagos) para el cálculo de nómina.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', color: '#94a3b8', marginBottom: 8, fontSize: 12 }}>Periodo a afectar</label>
            <select 
              value={periodoSeleccionado} 
              onChange={(e) => setPeriodoSeleccionado(e.target.value)}
              style={{ padding: '10px 16px', borderRadius: 8, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc' }}
            >
              <option value="">Selecciona un periodo</option>
              {periodos.map(p => (
                <option key={p.id} value={p.id}>Periodo {p.numeroPeriodo} ({new Date(p.fechaInicio).toLocaleDateString()} al {new Date(p.fechaFin).toLocaleDateString()})</option>
              ))}
            </select>
          </div>
          <button 
            onClick={convertirIncidencias}
            disabled={loading || !periodoSeleccionado}
            style={{ background: '#38bdf8', color: '#0f172a', border: 'none', padding: '10px 24px', borderRadius: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', opacity: loading || !periodoSeleccionado ? 0.5 : 1 }}
          >
            <RefreshCcw size={18} /> Generar Incidencias
          </button>
        </div>
      </div>

      {/* Tabla Detalle por Empleado */}
      <div style={{ background: '#1e293b', borderRadius: 16, border: '1px solid #334155', overflow: 'hidden' }}>
        <div style={{ padding: 20, borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ color: '#f8fafc', margin: 0 }}>Resumen por Empleado (Últimos 30 días)</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#94a3b8', fontSize: 13, textTransform: 'uppercase' }}>
                <th style={{ padding: '16px 20px', fontWeight: 600 }}>Empleado</th>
                <th style={{ padding: '16px 20px', fontWeight: 600 }}>Asistencia</th>
                <th style={{ padding: '16px 20px', fontWeight: 600 }}>Faltas</th>
                <th style={{ padding: '16px 20px', fontWeight: 600 }}>Retardos</th>
                <th style={{ padding: '16px 20px', fontWeight: 600 }}>Horas Extra</th>
                <th style={{ padding: '16px 20px', fontWeight: 600 }}>Rendimiento</th>
              </tr>
            </thead>
            <tbody>
              {datos?.empleados?.map((e, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #334155', color: '#f1f5f9' }}>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: 500 }}>{e.nombre}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>{e.codigo}</div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#22c55e', fontWeight: 600 }}>{e.presentes}</span> días
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {e.faltas > 0 ? <span style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', padding: '4px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{e.faltas} faltas</span> : '-'}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {e.retardos > 0 ? <span style={{ color: '#f59e0b', fontWeight: 500 }}>{e.retardos} ({e.minutosRetardoTotal} min)</span> : '-'}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {e.horasExtra > 0 ? <span style={{ color: '#38bdf8', fontWeight: 600 }}>{e.horasExtra} hrs</span> : '-'}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: '#334155', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${e.porcentajeAsistencia}%`, height: '100%', background: e.porcentajeAsistencia > 90 ? '#22c55e' : e.porcentajeAsistencia > 70 ? '#f59e0b' : '#ef4444' }}></div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, width: 40 }}>{e.porcentajeAsistencia}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {(!datos?.empleados || datos.empleados.length === 0) && (
                <tr>
                  <td colSpan="6" style={{ padding: 32, textAlign: 'center', color: '#64748b' }}>No hay registros de asistencia en el periodo.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
