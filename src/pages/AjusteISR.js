import { useState, useEffect } from 'react';
import { empresasService, ajusteISRService } from '../services/api';

export default function AjusteISR() {
  const [empresas, setEmpresas]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [ejercicio, setEjercicio] = useState(2025);
  const [data, setData]           = useState(null);
  const [cargando, setCargando]   = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const calcular = async () => {
    if (!empresaId) { setError('Selecciona una empresa.'); return; }
    setCargando(true); setError(''); setData(null);
    try {
      const res = await ajusteISRService.calcular(empresaId, ejercicio);
      setData(res.data);
    } catch (e) {
      setError(e.response?.data || 'Error al calcular el ajuste.');
    }
    setCargando(false);
  };

  const totales = data ? {
    devoluciones: data.resultados.filter(r => r.resultado === 'devolucion').reduce((s, r) => s + r.diferencia, 0),
    cargos:       data.resultados.filter(r => r.resultado === 'cargo').reduce((s, r) => s + r.diferencia, 0),
    correctos:    data.resultados.filter(r => r.resultado === 'correcto').length,
  } : null;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Ajuste anual de ISR</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Calcula si cada empleado tiene devolución o cargo de ISR al cierre del ejercicio fiscal.
      </p>

      <div className="card">
        <h2>Parámetros</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Empresa</label>
            <select value={empresaId} onChange={e => { setEmpresaId(e.target.value); setData(null); }}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Ejercicio fiscal</label>
            <select value={ejercicio} onChange={e => setEjercicio(parseInt(e.target.value))}>
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
            </select>
          </div>
        </div>
        {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button className="btn-primary" onClick={calcular} disabled={cargando}>
          {cargando ? 'Calculando...' : 'Calcular ajuste anual'}
        </button>
      </div>

      {data && (
        <>
          {/* Resumen */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
            <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #22c55e' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Total devoluciones</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#22c55e' }}>${totales.devoluciones.toFixed(2)}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                {data.resultados.filter(r => r.resultado === 'devolucion').length} empleado(s)
              </div>
            </div>
            <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #ef4444' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Total cargos</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ef4444' }}>${totales.cargos.toFixed(2)}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                {data.resultados.filter(r => r.resultado === 'cargo').length} empleado(s)
              </div>
            </div>
            <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: '4px solid #0ea5e9' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Periodos calculados</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#0ea5e9' }}>{data.periodos}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Ejercicio {data.ejercicio}</div>
            </div>
          </div>

          {/* Tabla de resultados */}
          <div className="card">
            <h2>Resultado por empleado</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {data.resultados.map((r, i) => {
                const color = r.resultado === 'devolucion' ? '#22c55e' :
                              r.resultado === 'cargo'      ? '#ef4444' : '#0ea5e9';
                const bg    = r.resultado === 'devolucion' ? '#f0fdf4' :
                              r.resultado === 'cargo'      ? '#fef2f2' : '#eff6ff';
                const label = r.resultado === 'devolucion' ? 'Devolución' :
                              r.resultado === 'cargo'      ? 'Cargo' : 'Correcto';

                return (
                  <div key={i} style={{ border: `1px solid ${color}33`, borderRadius: 10, overflow: 'hidden' }}>
                    {/* Header */}
                    <div style={{ background: bg, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{r.nombre}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{r.rfc} — {r.periodosContados} periodos</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{label}</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color }}>${r.diferencia.toFixed(2)}</div>
                      </div>
                    </div>

                    {/* Detalle */}
                    <div style={{ padding: '12px 16px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                      {[
                        { label: 'Ingresos anuales',   valor: r.ingresosAnuales },
                        { label: 'ISR retenido total', valor: r.isrRetenidoTotal },
                        { label: 'ISR anual real',     valor: r.isrAnualNeto },
                        { label: 'Subsidio anual',     valor: r.subsidioAnual },
                      ].map(({ label, valor }) => (
                        <div key={label} style={{ background: '#f8fafc', borderRadius: 6, padding: '8px 10px' }}>
                          <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 2 }}>{label}</div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>${parseFloat(valor).toFixed(2)}</div>
                        </div>
                      ))}
                    </div>

                    {/* Explicación */}
                    <div style={{ padding: '0 16px 12px', fontSize: 12, color: '#374151', lineHeight: 1.6 }}>
                      {r.explicacion}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}