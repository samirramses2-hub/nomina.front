import { useState, useEffect } from 'react';
import { empresasService, simAvanzadaService } from '../services/api';

const TIPOS_SIM = [
  { value: 'porcentaje', label: 'Aumento porcentual', desc: 'Ej: 10% de aumento a todos', placeholder: '10', suffix: '%' },
  { value: 'monto',      label: 'Aumento en pesos',   desc: 'Ej: $50/día más a todos',    placeholder: '50', suffix: '$/día' },
  { value: 'absoluto',   label: 'Salario fijo',        desc: 'Ej: todos ganan $500/día',   placeholder: '500', suffix: '$/día' },
];

export default function SimulacionAvanzada() {
  const [empresas, setEmpresas]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [tipoPeriodo, setTipoPeriodo] = useState(2);
  const [ejercicio, setEjercicio] = useState(2025);
  const [tipoSim, setTipoSim]     = useState('porcentaje');
  const [valor, setValor]         = useState('10');
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando]   = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const simular = async () => {
    if (!empresaId || !valor) { setError('Selecciona empresa e ingresa el valor.'); return; }
    setCargando(true); setError(''); setResultado(null);
    try {
      const res = await simAvanzadaService.simular({
        empresaId:       parseInt(empresaId),
        ejercicioFiscal: ejercicio,
        tipoPeriodo,
        tipoSimulacion:  tipoSim,
        valor:           parseFloat(valor)
      });
      setResultado(res.data);
    } catch (e) { setError(e.response?.data || 'Error al simular.'); }
    setCargando(false);
  };

  const fmt = (n) => `$${parseFloat(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtDif = (n) => {
    const num = parseFloat(n);
    const color = num > 0 ? '#ef4444' : num < 0 ? '#22c55e' : '#64748b';
    const sign  = num > 0 ? '+' : '';
    return <span style={{ color, fontWeight: 600 }}>{sign}{fmt(num)}</span>;
  };

  const tipoInfo = TIPOS_SIM.find(t => t.value === tipoSim);
  const periodoLabel = { 1: 'Semanal', 2: 'Quincenal', 3: 'Mensual' }[tipoPeriodo];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Simulación avanzada de nómina</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Simula el impacto de cambios salariales en ISR, IMSS y costo anual antes de aplicarlos.
      </p>

      {/* Configuración */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h2>Parámetros de simulación</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Empresa</label>
            <select value={empresaId} onChange={e => { setEmpresaId(e.target.value); setResultado(null); }}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Tipo de periodo</label>
            <select value={tipoPeriodo} onChange={e => setTipoPeriodo(parseInt(e.target.value))}>
              <option value={1}>Semanal (52/año)</option>
              <option value={2}>Quincenal (24/año)</option>
              <option value={3}>Mensual (12/año)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Ejercicio fiscal</label>
            <select value={ejercicio} onChange={e => setEjercicio(parseInt(e.target.value))}>
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
            </select>
          </div>
        </div>

        {/* Tipo de simulación */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 8 }}>Tipo de simulación</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {TIPOS_SIM.map(t => (
              <div key={t.value} onClick={() => setTipoSim(t.value)} style={{
                padding: 12, borderRadius: 8, cursor: 'pointer',
                border: `2px solid ${tipoSim === t.value ? '#7c3aed' : '#e2e8f0'}`,
                background: tipoSim === t.value ? '#f5f3ff' : '#f8fafc'
              }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: tipoSim === t.value ? '#7c3aed' : '#1e293b' }}>{t.label}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{t.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label>Valor ({tipoInfo?.suffix})</label>
            <input type="number" value={valor} onChange={e => setValor(e.target.value)} placeholder={tipoInfo?.placeholder} />
          </div>
          <button className="btn-primary" onClick={simular} disabled={!empresaId || cargando} style={{ padding: '10px 24px', whiteSpace: 'nowrap' }}>
            {cargando ? 'Simulando...' : 'Simular impacto'}
          </button>
        </div>
        {error && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>{error}</p>}
      </div>

      {resultado && (
        <>
          {/* Banner resumen */}
          <div style={{ background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>
              {resultado.empresa} · {periodoLabel} · {resultado.tipoSimulacion === 'porcentaje' ? `+${resultado.valor}%` : `+$${resultado.valor}`}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Costo adicional por periodo</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#f59e0b' }}>{fmt(resultado.porPeriodo.difCosto)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Costo adicional ANUAL</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#ef4444' }}>{fmt(resultado.anual.difCosto)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Aumento neto empleados (anual)</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#22c55e' }}>{fmt(resultado.anual.difNeto)}</div>
              </div>
            </div>
          </div>

          {/* KPIs comparativos por periodo */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Neto empleados', actual: resultado.porPeriodo.netoActual, nuevo: resultado.porPeriodo.netoNuevo, dif: resultado.porPeriodo.difNeto, color: '#22c55e' },
              { label: 'Costo empresa',  actual: resultado.porPeriodo.costoActual, nuevo: resultado.porPeriodo.costoNuevo, dif: resultado.porPeriodo.difCosto, color: '#ef4444' },
              { label: 'ISR retenido',   actual: resultado.porPeriodo.isrActual,  nuevo: resultado.porPeriodo.isrNuevo,  dif: resultado.porPeriodo.difISR,  color: '#f59e0b' },
              { label: 'IMSS patronal',  actual: resultado.porPeriodo.imssActual, nuevo: resultado.porPeriodo.imssNuevo, dif: resultado.porPeriodo.difIMSS, color: '#8b5cf6' },
            ].map(({ label, actual, nuevo, dif, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>{label} / periodo</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: '#94a3b8' }}>Actual</span>
                  <span style={{ fontSize: 12, color: '#64748b' }}>{fmt(actual)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 10, color: '#94a3b8' }}>Nuevo</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color }}>{ fmt(nuevo)}</span>
                </div>
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 6 }}>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Diferencia</div>
                  {fmtDif(dif)}
                </div>
              </div>
            ))}
          </div>

          {/* Impacto anual */}
          <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Proyección anual ({resultado.periodosAnio} periodos)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { label: 'Costo total empresa', actual: resultado.anual.costoActual, nuevo: resultado.anual.costoNuevo, dif: resultado.anual.difCosto },
                { label: 'Neto total empleados', actual: resultado.anual.netoActual, nuevo: resultado.anual.netoNuevo,  dif: resultado.anual.difNeto },
                { label: 'ISR total retenido',   actual: resultado.anual.isrActual,  nuevo: resultado.anual.isrNuevo,   dif: resultado.anual.difISR },
              ].map(({ label, actual, nuevo, dif }) => (
                <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: 16 }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>{label}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>Actual</span>
                    <span style={{ fontSize: 13 }}>{fmt(actual)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>Nuevo</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{fmt(nuevo)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>Diferencia anual</span>
                    {fmtDif(dif)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detalle por empleado */}
          <div className="card">
            <h2>Impacto por empleado</h2>
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th style={{ textAlign: 'right' }}>Salario actual</th>
                  <th style={{ textAlign: 'right' }}>Salario nuevo</th>
                  <th style={{ textAlign: 'right' }}>Neto actual</th>
                  <th style={{ textAlign: 'right' }}>Neto nuevo</th>
                  <th style={{ textAlign: 'right' }}>+Neto</th>
                  <th style={{ textAlign: 'right' }}>+Costo empresa</th>
                  <th style={{ textAlign: 'right' }}>+ISR</th>
                </tr>
              </thead>
              <tbody>
                {resultado.empleados.map((e, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, fontSize: 13 }}>{e.nombre}</td>
                    <td style={{ textAlign: 'right', fontSize: 12 }}>{fmt(e.salarioActual)}/día</td>
                    <td style={{ textAlign: 'right', fontSize: 12, color: '#7c3aed', fontWeight: 600 }}>{fmt(e.salarioNuevo)}/día</td>
                    <td style={{ textAlign: 'right', fontSize: 12 }}>{fmt(e.netoActual)}</td>
                    <td style={{ textAlign: 'right', fontSize: 12, color: '#22c55e', fontWeight: 600 }}>{fmt(e.netoNuevo)}</td>
                    <td style={{ textAlign: 'right' }}>{fmtDif(e.difNeto)}</td>
                    <td style={{ textAlign: 'right' }}>{fmtDif(e.difCosto)}</td>
                    <td style={{ textAlign: 'right' }}>{fmtDif(e.difISR)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                  <td>TOTALES / PERIODO</td>
                  <td></td>
                  <td></td>
                  <td style={{ textAlign: 'right' }}>{fmt(resultado.porPeriodo.netoActual)}</td>
                  <td style={{ textAlign: 'right', color: '#22c55e' }}>{fmt(resultado.porPeriodo.netoNuevo)}</td>
                  <td style={{ textAlign: 'right' }}>{fmtDif(resultado.porPeriodo.difNeto)}</td>
                  <td style={{ textAlign: 'right' }}>{fmtDif(resultado.porPeriodo.difCosto)}</td>
                  <td style={{ textAlign: 'right' }}>{fmtDif(resultado.porPeriodo.difISR)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}