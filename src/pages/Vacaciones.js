import { useState, useEffect } from 'react';
import { empresasService, vacacionesService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';

export default function Vacaciones() {
  const navigate = useNavigate();
  const [empresas, setEmpresas]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [data, setData]           = useState(null);
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando]   = useState(false);
  const [filtro, setFiltro]       = useState('todos');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const cargar = async (id) => {
    setEmpresaId(id); setData(null); setSolicitudes([]);
    if (!id) return;
    setCargando(true);
    try {
      const res = await vacacionesService.getByEmpresa(id);
      setData(res.data);
      const resSol = await vacacionesService.getSolicitudes(id);
      setSolicitudes(resSol.data);
    } catch {}
    setCargando(false);
  };

  const resolverSolicitud = async (id, aprobar) => {
    try {
      await vacacionesService.resolver(id, { aprobar, comentariosRRHH: '' });
      const resSol = await vacacionesService.getSolicitudes(empresaId);
      setSolicitudes(resSol.data);
      const res = await vacacionesService.getByEmpresa(empresaId);
      setData(res.data);
    } catch (e) {
      alert('Error al resolver la solicitud.');
    }
  };

  const alertaConfig = {
    agotado: { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', label: 'Sin días' },
    critico:  { color: '#d97706', bg: '#fffbeb', border: '#fde68a', label: 'Crítico' },
    bajo:     { color: '#ca8a04', bg: '#fefce8', border: '#fef08a', label: 'Bajo' },
    ok:       { color: '#16a34a', bg: '#f0fdf4', border: '#86efac', label: 'OK' },
  };

  const empleadosFiltrados = data?.empleados.filter(e => {
    if (filtro === 'todos') return true;
    if (filtro === 'alertas') return e.alerta !== 'ok';
    return e.alerta === filtro;
  }) || [];

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Control de vacaciones</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Días disponibles por empleado según LFT y antigüedad. Actualizado automáticamente.
      </p>

      <div style={{ maxWidth: 400, marginBottom: 24 }}>
        <FormGroup label="Empresa">
          <Select value={empresaId} onChange={e => cargar(e.target.value)}>
            <option value="">Seleccionar...</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
          </Select>
        </FormGroup>
      </div>

      {cargando && <div style={{ color: '#94a3b8', fontSize: 14 }}>Calculando...</div>}

      {data && (
        <>
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total empleados', valor: data.totalEmpleados, color: '#0ea5e9' },
              { label: 'Con alertas',     valor: data.alertas,        color: '#ef4444' },
              { label: 'Sin alertas',     valor: data.totalEmpleados - data.alertas, color: '#22c55e' },
              { label: 'Promedio días disp.', valor: data.empleados.length > 0 ? Math.round(data.empleados.reduce((s, e) => s + e.diasDisponibles, 0) / data.empleados.length) : 0, color: '#8b5cf6' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color }}>{valor}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {[
              { key: 'todos',   label: 'Todos' },
              { key: 'alertas', label: 'Con alertas' },
              { key: 'agotado', label: 'Sin días' },
              { key: 'critico', label: 'Crítico (≤3)' },
              { key: 'bajo',    label: 'Bajo (≤6)' },
              { key: 'ok',      label: 'OK' },
            ].map(f => (
              <button key={f.key} onClick={() => setFiltro(f.key)} style={{
                padding: '8px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
                background: filtro === f.key ? '#1e293b' : '#f1f5f9',
                color: filtro === f.key ? '#fff' : '#475569',
                boxShadow: filtro === f.key ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
              }}>
                {f.label}
              </button>
            ))}
          </div>

          {/* Panel de Solicitudes de Vacaciones */}
          {solicitudes.length > 0 && (
            <Card title="Solicitudes Pendientes" style={{ marginBottom: 24, borderLeft: '4px solid #f59e0b' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {solicitudes.filter(s => s.estado === 'Pendiente').map(s => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fffbeb', padding: 16, borderRadius: 12, border: '1px solid #fde68a' }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: '#92400e' }}>{s.empleado}</div>
                      <div style={{ fontSize: 13, color: '#b45309', marginTop: 4 }}>Del {s.fechaInicio} al {s.fechaFin} ({s.diasSolicitados} días)</div>
                      {s.comentariosEmpleado && <div style={{ fontSize: 12, color: '#92400e', marginTop: 4, fontStyle: 'italic' }}>"{s.comentariosEmpleado}"</div>}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => resolverSolicitud(s.id, false)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
                        Rechazar
                      </button>
                      <button onClick={() => resolverSolicitud(s.id, true)} style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
                        Aprobar
                      </button>
                    </div>
                  </div>
                ))}
                {solicitudes.filter(s => s.estado === 'Pendiente').length === 0 && (
                  <div style={{ fontSize: 14, color: '#64748b' }}>No hay solicitudes pendientes.</div>
                )}
              </div>
            </Card>
          )}

          {/* Tabla de empleados */}
          <Card title="Saldo de vacaciones por empleado">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {empleadosFiltrados.map((emp, i) => {
                const cfg = alertaConfig[emp.alerta];
                const pct = Math.min(100, emp.porcentajeUsado);
                return (
                  <div key={i} style={{
                    border: `1px solid ${cfg.border}`,
                    borderRadius: 12, overflow: 'hidden',
                    background: cfg.bg
                  }}>
                    <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                          <span
                            onClick={() => navigate(`/empleados/${emp.empleadoId}`)}
                            style={{ fontSize: 15, fontWeight: 600, color: '#0ea5e9', cursor: 'pointer' }}
                          >
                            {emp.nombre}
                          </span>
                          <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' }}>{emp.codigoEmpleado}</span>
                          <span style={{
                            fontSize: 11, fontWeight: 600, padding: '2px 10px', borderRadius: 20,
                            background: cfg.color + '20', color: cfg.color
                          }}>
                            {cfg.label}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>
                          Ingreso: {emp.fechaIngreso} · {emp.anosCompletos} año(s) · Próximo aumento: {emp.proximoAumento} ({emp.diasProximoAnio} días)
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.08)', borderRadius: 20, height: 6, overflow: 'hidden' }}>
                          <div style={{
                            background: cfg.color, height: '100%', borderRadius: 20,
                            width: `${pct}%`, transition: 'width 0.5s ease'
                          }} />
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
                          {emp.diasTomados} de {emp.diasCorresponden} días usados ({emp.porcentajeUsado}%)
                        </div>
                      </div>
                      <div style={{ textAlign: 'center', minWidth: 80 }}>
                        <div style={{ fontSize: 36, fontWeight: 700, color: cfg.color, lineHeight: 1 }}>
                          {emp.diasDisponibles}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>días disponibles</div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {empleadosFiltrados.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: 14, textAlign: 'center', padding: 32 }}>
                  No hay empleados con este filtro.
                </p>
              )}
            </div>
          </Card>

          {/* Tabla LFT */}
          <div style={{ marginTop: 24 }}>
            <Card title="Días de vacaciones según LFT 2023">
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                      <th style={{ padding: '12px 8px' }}>Años de antigüedad</th>
                      <th style={{ padding: '12px 8px', textAlign: 'center' }}>Días de vacaciones</th>
                      <th style={{ padding: '12px 8px' }}>Fundamento legal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['1 año',         12, 'LFT Art. 76'],
                      ['2 años',        14, 'LFT Art. 76'],
                      ['3 años',        16, 'LFT Art. 76'],
                      ['4 años',        18, 'LFT Art. 76'],
                      ['5 a 9 años',    20, 'LFT Art. 76 (reforma 2023)'],
                      ['10 a 14 años',  22, 'LFT Art. 76 (reforma 2023)'],
                      ['15 a 19 años',  24, 'LFT Art. 76 (reforma 2023)'],
                      ['20 a 24 años',  26, 'LFT Art. 76 (reforma 2023)'],
                      ['25+ años',      28, 'LFT Art. 76 (reforma 2023)'],
                    ].map(([anios, dias, fundamento]) => (
                      <tr key={anios} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 8px', fontWeight: 500, color: '#1e293b' }}>{anios}</td>
                        <td style={{ padding: '12px 8px', textAlign: 'center', color: '#0ea5e9', fontWeight: 700 }}>{dias}</td>
                        <td style={{ padding: '12px 8px', fontSize: 12, color: '#64748b' }}>{fundamento}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}