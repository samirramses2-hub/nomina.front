import { useState, useEffect } from 'react';
import { empresasService, empleadosService, imssMovService } from '../services/api';

const TIPOS = [
  { value: 1, label: 'Alta',                  color: '#22c55e', desc: 'Nuevo empleado o reingreso' },
  { value: 2, label: 'Baja',                  color: '#ef4444', desc: 'Fin de la relación laboral' },
  { value: 3, label: 'Modificación de salario', color: '#f59e0b', desc: 'Cambio de SBC ante el IMSS' },
  { value: 4, label: 'Reingreso por baja',    color: '#0ea5e9', desc: 'Empleado que regresa' },
  { value: 5, label: 'Ausencia sin goce',     color: '#8b5cf6', desc: 'Incapacidad o permiso largo' },
  { value: 6, label: 'Regreso de ausencia',   color: '#06b6d4', desc: 'Regresa de incapacidad' },
];

export default function MovimientosIMSS() {
  const [empresas, setEmpresas]     = useState([]);
  const [empleados, setEmpleados]   = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [alertas, setAlertas]       = useState({ pendientes: 0, alertas: [] });
  const [empresaId, setEmpresaId]   = useState('');
  const [form, setForm]             = useState({ empleadoId: '', tipoMovimiento: 1, fechaMovimiento: new Date().toISOString().split('T')[0], salarioDiarioIntegrado: '', observaciones: '' });
  const [guardando, setGuardando]   = useState(false);
  const [exito, setExito]           = useState('');
  const [error, setError]           = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setMovimientos([]); setAlertas({ pendientes: 0, alertas: [] });
    if (!id) return;
    const [emps, movs, alts] = await Promise.all([
      empleadosService.getByEmpresa(id),
      imssMovService.getByEmpresa(id),
      imssMovService.alertas(id)
    ]);
    setEmpleados(emps.data);
    setMovimientos(movs.data);
    setAlertas(alts.data);
  };

  const guardar = async () => {
    if (!form.empleadoId || !form.salarioDiarioIntegrado) { setError('Todos los campos son obligatorios.'); return; }
    setGuardando(true); setError(''); setExito('');
    try {
      await imssMovService.crear({ ...form, empleadoId: parseInt(form.empleadoId), tipoMovimiento: parseInt(form.tipoMovimiento), salarioDiarioIntegrado: parseFloat(form.salarioDiarioIntegrado) });
      setExito('Movimiento registrado correctamente.');
      setForm({ empleadoId: '', tipoMovimiento: 1, fechaMovimiento: new Date().toISOString().split('T')[0], salarioDiarioIntegrado: '', observaciones: '' });
      const [movs, alts] = await Promise.all([imssMovService.getByEmpresa(empresaId), imssMovService.alertas(empresaId)]);
      setMovimientos(movs.data); setAlertas(alts.data);
    } catch { setError('Error al registrar el movimiento.'); }
    setGuardando(false);
    setTimeout(() => setExito(''), 4000);
  };

  const descargarIDSE = async () => {
    const res = await imssMovService.generarIDSE(empresaId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a   = document.createElement('a');
    a.href = url; a.download = `IDSE_${empresaId}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    const [movs, alts] = await Promise.all([imssMovService.getByEmpresa(empresaId), imssMovService.alertas(empresaId)]);
    setMovimientos(movs.data); setAlertas(alts.data);
  };

  const tipoInfo = (tipo) => TIPOS.find(t => t.label === tipo || t.value === tipo) || TIPOS[0];
  const estadoColor = { Pendiente: '#f59e0b', Reportado: '#22c55e', Cancelado: '#ef4444' };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Movimientos afiliatorios IMSS</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Registra altas, bajas y modificaciones de salario ante el IMSS. Genera el archivo IDSE para carga en el portal.
      </p>

      <div className="form-group" style={{ marginBottom: 20, maxWidth: 400 }}>
        <label>Empresa</label>
        <select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
          <option value="">Seleccionar...</option>
          {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
        </select>
      </div>

      {empresaId && (
        <>
          {/* Alertas */}
          {alertas.alertas.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              {alertas.pendientes > 0 && (
                <div style={{ background: '#fef9c3', border: '1px solid #fde047', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#854d0e', marginBottom: 8 }}>
                  {alertas.pendientes} movimiento(s) pendientes de reportar al IMSS.
                </div>
              )}
              {alertas.alertas.map((a, i) => (
                <div key={i} style={{
                  background: a.tipo === 'danger' ? '#fef2f2' : '#fefce8',
                  border: `1px solid ${a.tipo === 'danger' ? '#fca5a5' : '#fde047'}`,
                  borderRadius: 8, padding: '8px 14px', fontSize: 12,
                  color: a.tipo === 'danger' ? '#991b1b' : '#854d0e', marginBottom: 6
                }}>
                  <strong>{a.empleado}:</strong> {a.mensaje}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20, alignItems: 'start' }}>

            {/* Formulario */}
            <div className="card">
              <h2>Nuevo movimiento</h2>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Empleado</label>
                <select value={form.empleadoId} onChange={e => setForm({ ...form, empleadoId: e.target.value })}>
                  <option value="">Seleccionar...</option>
                  {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno} — NSS: {e.nss}</option>)}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Tipo de movimiento</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                  {TIPOS.map(t => (
                    <div
                      key={t.value}
                      onClick={() => setForm({ ...form, tipoMovimiento: t.value })}
                      style={{
                        padding: '8px 12px', borderRadius: 6, cursor: 'pointer',
                        border: `1px solid ${form.tipoMovimiento === t.value ? t.color : '#e2e8f0'}`,
                        background: form.tipoMovimiento === t.value ? `${t.color}15` : '#f8fafc',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                      }}
                    >
                      <div>
                        <span style={{ fontSize: 12, fontWeight: 500, color: t.color }}>{t.label}</span>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>{t.desc}</div>
                      </div>
                      {form.tipoMovimiento === t.value && <span style={{ color: t.color }}>✓</span>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Fecha del movimiento</label>
                <input type="date" value={form.fechaMovimiento} onChange={e => setForm({ ...form, fechaMovimiento: e.target.value })} />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label>Salario Diario Integrado (SBC)</label>
                <input type="number" value={form.salarioDiarioIntegrado} onChange={e => setForm({ ...form, salarioDiarioIntegrado: e.target.value })} placeholder="365.82" />
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  SBC = Salario diario × Factor de integración
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Observaciones (opcional)</label>
                <input value={form.observaciones} onChange={e => setForm({ ...form, observaciones: e.target.value })} placeholder="Motivo del movimiento" />
              </div>

              {error  && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
              {exito  && <p style={{ color: '#22c55e', fontSize: 13, marginBottom: 12 }}>{exito}</p>}
              <button className="btn-primary" onClick={guardar} disabled={guardando} style={{ width: '100%' }}>
                {guardando ? 'Registrando...' : 'Registrar movimiento'}
              </button>
            </div>

            {/* Lista de movimientos */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2>Movimientos registrados</h2>
                {movimientos.length > 0 && (
                  <button
                    onClick={descargarIDSE}
                    style={{
                      padding: '6px 14px', borderRadius: 6, border: 'none',
                      background: '#7c3aed', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 500
                    }}
                  >
                    Descargar archivo IDSE
                  </button>
                )}
              </div>

              {movimientos.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: 13 }}>Sin movimientos registrados.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {movimientos.map((m, i) => {
                    const tipo = tipoInfo(m.tipoMovimiento);
                    return (
                      <div key={i} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '10px 14px', borderRadius: 8,
                        background: '#f8fafc', border: '1px solid #e2e8f0'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                            <span style={{ fontSize: 13, fontWeight: 500 }}>{m.nombreEmpleado}</span>
                            <span style={{
                              fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20,
                              background: `${tipo.color}20`, color: tipo.color
                            }}>
                              {m.tipoMovimiento}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>
                            NSS: {m.nss} · Fecha: {m.fechaMovimiento} · SBC: ${m.salarioDiarioIntegrado.toFixed(2)}
                          </div>
                          {m.observaciones && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{m.observaciones}</div>}
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{
                            fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20,
                            background: `${estadoColor[m.estado]}20`, color: estadoColor[m.estado]
                          }}>
                            {m.estado}
                          </span>
                          <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>{m.fechaCreacion}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}