import { useState, useEffect, useRef } from 'react';
import { empresasService, periodosService, colaService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import { Clock, Settings, CheckCircle2, XCircle, AlertCircle, CalendarClock, Ban, RefreshCw, Play, FastForward } from 'lucide-react';

const ESTADO_CONFIG = {
  Pendiente:   { color: '#d97706', bg: '#fffbeb', border: '#fcd34d', icon: <Clock size={16} />, label: 'Pendiente' },
  Procesando:  { color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd', icon: <Settings size={16} className="spin-slow" />, label: 'Procesando' },
  Completado:  { color: '#166534', bg: '#f0fdf4', border: '#bbf7d0', icon: <CheckCircle2 size={16} />,  label: 'Completado' },
  Error:       { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', icon: <XCircle size={16} />,  label: 'Error' },
  Diferido:    { color: '#6d28d9', bg: '#f5f3ff', border: '#ddd6fe', icon: <CalendarClock size={16} />, label: 'Diferido' },
  Cancelado:   { color: '#475569', bg: '#f8fafc', border: '#e2e8f0', icon: <Ban size={16} />,  label: 'Cancelado' },
};

export default function ColaTimbrado() {
  const [empresas, setEmpresas]     = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [periodoId, setPeriodoId]   = useState('');
  const [estado, setEstado]         = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [diferido, setDiferido]     = useState(false);
  const [fechaDif, setFechaDif]     = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [filtro, setFiltro]         = useState('todos');
  const intervalRef = useRef(null);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (autoRefresh && periodoId) {
      intervalRef.current = setInterval(() => cargarEstado(periodoId), 3000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [autoRefresh, periodoId]);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setEstado(null);
    if (!id) {
      setPeriodos([]);
      return;
    }
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data);
  };

  const cargarEstado = async (pid) => {
    if (!pid) return;
    try {
      const res = await colaService.getEstado(pid);
      setEstado(res.data);
      if (res.data.procesando === 0 && res.data.pendientes === 0)
        setAutoRefresh(false);
    } catch {}
  };

  const encolar = async () => {
    if (!periodoId) return;
    await colaService.encolar(periodoId, diferido, fechaDif || null);
    await cargarEstado(periodoId);
  };

  const procesar = async () => {
    if (!periodoId) return;
    setProcesando(true);
    setAutoRefresh(true);
    try {
      await colaService.procesar(periodoId);
      await cargarEstado(periodoId);
    } catch {}
    setProcesando(false);
  };

  const reintentar = async (itemId) => {
    await colaService.reintentar(itemId);
    await cargarEstado(periodoId);
  };

  const cancelarItem = async (itemId) => {
    await colaService.cancelar(itemId);
    await cargarEstado(periodoId);
  };

  const itemsFiltrados = estado?.items?.filter(i =>
    filtro === 'todos' || i.estado === filtro
  ) || [];

  const pct = estado
    ? Math.round((estado.completados / (estado.totalEncolados || 1)) * 100)
    : 0;

  return (
    <div>
      <style>{`
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
        Cola Inteligente de Timbrado
      </h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Gestión asíncrona de CFDIs. Soporta reintentos automáticos, diferimiento de procesos y monitoreo en tiempo real.
      </p>

      {/* Configuración */}
      <Card title="Configuración de la cola" style={{ marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <FormGroup label="Empresa">
            <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Periodo a timbrar">
            <Select value={periodoId} onChange={e => { setPeriodoId(e.target.value); cargarEstado(e.target.value); }} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {periodos.map(p => (
                <option key={p.id} value={p.id}>
                  {p.descripcion} ({new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')})
                </option>
              ))}
            </Select>
          </FormGroup>
        </div>

        {/* Modo diferido */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, background: '#f8fafc', padding: '16px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="checkbox" id="diferido" checked={diferido}
              onChange={e => setDiferido(e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#7c3aed' }} />
            <label htmlFor="diferido" style={{ fontSize: 14, fontWeight: 500, color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CalendarClock size={18} color="#64748b" />
              Modo diferido (programar timbrado)
            </label>
          </div>
          {diferido && (
            <input type="datetime-local" value={fechaDif}
              onChange={e => setFechaDif(e.target.value)}
              style={{ fontSize: 14, padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', outline: 'none', fontFamily: 'inherit' }} />
          )}
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Button variant="primary" onClick={encolar} disabled={!periodoId}>
            <FastForward size={16} style={{ marginRight: 8 }} />
            Encolar empleados
          </Button>
          <Button
            variant="primary"
            onClick={procesar}
            disabled={!periodoId || procesando || !estado?.pendientes}
            style={{
              background: estado?.pendientes > 0 ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : '#e2e8f0',
              color: estado?.pendientes > 0 ? '#fff' : '#94a3b8',
              border: 'none'
            }}
          >
            <Play size={16} style={{ marginRight: 8 }} />
            {procesando ? 'Procesando cola...' : 'Iniciar procesamiento de cola'}
          </Button>
          <Button
            variant="outline"
            onClick={() => setAutoRefresh(!autoRefresh)}
            style={{
              background: autoRefresh ? '#f0fdf4' : '#fff',
              borderColor: autoRefresh ? '#bbf7d0' : '#e2e8f0',
              color: autoRefresh ? '#166534' : '#475569'
            }}
          >
            <RefreshCw size={16} style={{ marginRight: 8, animation: autoRefresh ? 'spin-slow 2s linear infinite' : 'none' }} />
            {autoRefresh ? 'Auto-actualizando...' : 'Auto-actualizar'}
          </Button>
        </div>
      </Card>

      {estado && (
        <>
          {/* Barra de progreso */}
          <Card style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                Progreso: {estado.empresa} — {estado.periodo}
              </span>
              <span style={{ fontSize: 18, fontWeight: 800, color: pct === 100 ? '#16a34a' : '#0ea5e9' }}>{pct}%</span>
            </div>
            <div style={{ background: '#f1f5f9', borderRadius: 20, height: 12, overflow: 'hidden', marginBottom: 20 }}>
              <div style={{
                height: '100%', borderRadius: 20,
                background: pct === 100 ? 'linear-gradient(90deg, #22c55e, #4ade80)' : 'linear-gradient(90deg, #0ea5e9, #38bdf8)',
                width: `${pct}%`, transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
              }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 }}>
              {[
                { label: 'Total Encolados', valor: estado.totalEncolados, color: '#475569', bg: '#f1f5f9', border: '#e2e8f0' },
                { label: 'Pendientes',      valor: estado.pendientes,     color: '#d97706', bg: '#fffbeb', border: '#fcd34d' },
                { label: 'Procesando',      valor: estado.procesando,     color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
                { label: 'Completados',     valor: estado.completados,    color: '#166534', bg: '#f0fdf4', border: '#bbf7d0' },
                { label: 'Errores',         valor: estado.errores,        color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
                { label: 'Diferidos',       valor: estado.diferidos,      color: '#6d28d9', bg: '#f5f3ff', border: '#ddd6fe' },
              ].map(({ label, valor, color, bg, border }) => (
                <div key={label} style={{ textAlign: 'center', background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: '12px 8px' }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color }}>{valor}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Filtros */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', padding: '0 4px' }}>
            {['todos', 'Pendiente', 'Procesando', 'Completado', 'Error', 'Diferido', 'Cancelado'].map(f => (
              <button key={f} onClick={() => setFiltro(f)} style={{
                padding: '8px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                background: filtro === f ? '#0f172a' : '#f1f5f9',
                color: filtro === f ? '#fff' : '#475569',
                boxShadow: filtro === f ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none'
              }}>
                {f === 'todos' ? 'Todos los items' : f}
              </button>
            ))}
          </div>

          {/* Lista de items */}
          <Card title={`Detalle de la cola (${itemsFiltrados.length})`}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {itemsFiltrados.map((item, i) => {
                const cfg = ESTADO_CONFIG[item.estado] || ESTADO_CONFIG.Pendiente;
                return (
                  <div key={i} style={{
                    background: cfg.bg, border: `1px solid ${cfg.border}`,
                    borderRadius: 10, padding: '16px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    gap: 16, transition: 'all 0.2s',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <span style={{ color: cfg.color, display: 'flex' }}>{cfg.icon}</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{item.empleado}</span>
                        <span style={{
                          fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20,
                          background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30`,
                          textTransform: 'uppercase', letterSpacing: '0.5px'
                        }}>
                          {cfg.label}
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 500, color: '#64748b', background: '#e2e8f0', padding: '2px 8px', borderRadius: 12 }}>
                          Intento {item.intentos}/{item.maxIntentos}
                        </span>
                      </div>

                      {item.uuid && (
                        <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#15803d', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <CheckCircle2 size={14} /> UUID: {item.uuid}
                        </div>
                      )}
                      {item.ultimoError && (
                        <div style={{ fontSize: 12, color: '#dc2626', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <AlertCircle size={14} /> Error: {item.ultimoError}
                        </div>
                      )}
                      {item.proximoIntento && item.estado === 'Error' && (
                        <div style={{ fontSize: 12, color: '#d97706', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Clock size={14} /> Próximo intento: {item.proximoIntento}
                        </div>
                      )}
                      {item.fechaDiferido && item.estado === 'Diferido' && (
                        <div style={{ fontSize: 12, color: '#6d28d9', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <CalendarClock size={14} /> Programado para: {item.fechaDiferido}
                        </div>
                      )}
                      {item.fechaCompletado && (
                        <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <CheckCircle2 size={14} /> Completado: {item.fechaCompletado}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      {item.estado === 'Error' && item.intentos < item.maxIntentos && (
                        <Button variant="primary" onClick={() => reintentar(item.id)} style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '8px 16px' }}>
                          <RefreshCw size={14} style={{ marginRight: 6 }} /> Reintentar
                        </Button>
                      )}
                      {(item.estado === 'Pendiente' || item.estado === 'Error' || item.estado === 'Diferido') && (
                        <Button variant="outline" onClick={() => cancelarItem(item.id)} style={{ color: '#dc2626', borderColor: '#fca5a5', background: '#fff', padding: '8px 16px' }}>
                          <Ban size={14} style={{ marginRight: 6 }} /> Cancelar
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
              {itemsFiltrados.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
                  <Clock size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
                  <p style={{ color: '#64748b', fontSize: 14, margin: 0, fontWeight: 500 }}>
                    No hay items en la cola con este filtro.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}