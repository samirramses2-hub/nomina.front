import { useState, useEffect } from 'react';
import { empresasService, periodosService, reportesService } from '../services/api';

export default function Reportes() {
  const [empresas, setEmpresas]   = useState([]);
  const [periodos, setPeriodos]   = useState([]);
  const [reporte, setReporte]     = useState(null);
  const [empresaId, setEmpresaId] = useState('');
  const [periodoId, setPeriodoId] = useState('');
  const [cargando, setCargando]   = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => {
      setEmpresas(r.data);
      if (r.data.length > 0) seleccionarEmpresa(r.data[0].id);
    }).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setReporte(null);
    if (!id) return;
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data);
  };

  const generarReporte = async () => {
    if (!periodoId) { setError('Selecciona un periodo.'); return; }
    setCargando(true); setError('');
    try {
      const res = await reportesService.getNomina(periodoId);
      setReporte(res.data);
    } catch { setError('Error al generar reporte.'); }
    setCargando(false);
  };

  const estados = ['', 'Abierto', 'Calculado', 'Cerrado'];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Reportes</h1>

      <div className="card">
        <h2>Selección</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Empresa</label>
            <select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Periodo</label>
            <select value={periodoId} onChange={e => { setPeriodoId(e.target.value); setReporte(null); }} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {periodos.map(p => (
                <option key={p.id} value={p.id}>
                  {new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')} ({estados[p.estado]})
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button className="btn-primary" onClick={generarReporte} disabled={cargando}>
          {cargando ? 'Generando...' : 'Generar reporte'}
        </button>
      </div>

      {reporte && (
        <>
          {/* Resumen */}
          <div className="card">
            <h2>{reporte.empresaRazonSocial} — {reporte.periodoDescripcion}</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'Total percepciones', monto: reporte.totalPercepciones, color: '#22c55e' },
                { label: 'Total deducciones',  monto: reporte.totalDeducciones,  color: '#ef4444' },
                { label: 'Total neto a pagar', monto: reporte.totalNeto,         color: '#0ea5e9' },
              ].map(({ label, monto, color }) => (
                <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: 16, borderLeft: `4px solid ${color}` }}>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color }}>${monto.toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                { label: 'IMSS obrero total',    monto: reporte.totalIMSSObrero,   color: '#8b5cf6' },
                { label: 'IMSS patronal total',  monto: reporte.totalIMSSPatronal, color: '#f59e0b' },
                { label: 'Costo total empresa',  monto: reporte.costoTotalEmpresa, color: '#dc2626' },
              ].map(({ label, monto, color }) => (
                <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: 16, borderLeft: `4px solid ${color}` }}>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color }}>${monto.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Detalle por empleado */}
          <div className="card">
            <h2>Detalle por empleado ({reporte.totalEmpleados} empleados)</h2>
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th>RFC</th>
                  <th style={{ textAlign: 'right' }}>Percepciones</th>
                  <th style={{ textAlign: 'right' }}>Deducciones</th>
                  <th style={{ textAlign: 'right' }}>Neto</th>
                  <th style={{ textAlign: 'right' }}>IMSS Patronal</th>
                  <th style={{ textAlign: 'right' }}>Costo total</th>
                </tr>
              </thead>
              <tbody>
                {reporte.empleados.map((e, i) => (
                  <tr key={i}>
                    <td>{e.nombreCompleto}</td>
                    <td><code>{e.rfc}</code></td>
                    <td style={{ textAlign: 'right', color: '#22c55e', fontWeight: 500 }}>${e.percepciones.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#ef4444', fontWeight: 500 }}>${e.deducciones.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#0ea5e9', fontWeight: 500 }}>${e.neto.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#f59e0b', fontWeight: 500 }}>${e.imssPatronal.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#dc2626', fontWeight: 700 }}>${e.costoEmpleado.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                  <td colSpan={2}>TOTALES</td>
                  <td style={{ textAlign: 'right', color: '#22c55e' }}>${reporte.totalPercepciones.toFixed(2)}</td>
                  <td style={{ textAlign: 'right', color: '#ef4444' }}>${reporte.totalDeducciones.toFixed(2)}</td>
                  <td style={{ textAlign: 'right', color: '#0ea5e9' }}>${reporte.totalNeto.toFixed(2)}</td>
                  <td style={{ textAlign: 'right', color: '#f59e0b' }}>${reporte.totalIMSSPatronal.toFixed(2)}</td>
                  <td style={{ textAlign: 'right', color: '#dc2626' }}>${reporte.costoTotalEmpresa.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}