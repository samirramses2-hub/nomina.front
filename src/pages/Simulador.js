import { useState, useEffect, useCallback } from 'react';
import { simuladorService } from '../services/api';
const UMA_2025 = 108.57;
const SALARIO_MINIMO = 248.93;


export default function Simulador() {
  const [form, setForm] = useState({
    salarioDiario: 350,
    diasPeriodo: 15,
    ejercicioFiscal: 2025,
    faltasInjustificadas: 0,
    faltasJustificadas: 0,
    horasExtraSimples: 0,
    horasExtraDobles: 0,
    bonos: 0,
    diasVacaciones: 0,
    diasPrimaDominical: 0,
  });

  const [resultado, setResultado] = useState(null);
  const [calculando, setCalculando] = useState(false);

  const calcular = useCallback(async (datos) => {
    setCalculando(true);
    try {
      const res = await simuladorService.calcular(datos);
      setResultado(res.data);
    } catch {}
    setCalculando(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => calcular(form), 400);
    return () => clearTimeout(timer);
  }, [form, calcular]);

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: parseFloat(val) || 0 }));

  const salarioVsMinimo = ((form.salarioDiario / SALARIO_MINIMO) * 100).toFixed(0);
  const salarioVsUMA = ((form.salarioDiario / UMA_2025) * 100).toFixed(1);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Simulador de nómina</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Ajusta los parámetros y ve el resultado en tiempo real antes de procesar.
      </p>

      <div style={{ 
  display: 'grid', 
  gridTemplateColumns: window.innerWidth < 900 ? '1fr' : 'minmax(300px, 380px) 1fr', 
  gap: 20, 
  alignItems: 'start' 
}}>

        {/* Panel izquierdo — controles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Salario */}
          <div className="card">
            <h2>Salario</h2>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 12, color: '#64748b' }}>Salario diario ($)</label>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>${form.salarioDiario}</span>
              </div>
              <input
                type="range" min="248" max="5000" step="10"
                value={form.salarioDiario}
                onChange={e => f('salarioDiario', e.target.value)}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94a3b8', marginTop: 4 }}>
                <span>$248 mín</span>
                <span>$5,000</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {[248.93, 350, 500, 800, 1200].map(v => (
                <button key={v} onClick={() => f('salarioDiario', v)}
                  style={{
                    flex: 1, padding: '4px 0', fontSize: 11, borderRadius: 4,
                    border: '1px solid #e2e8f0', cursor: 'pointer',
                    background: form.salarioDiario === v ? '#0ea5e9' : '#f8fafc',
                    color: form.salarioDiario === v ? '#fff' : '#475569'
                  }}>
                  ${v}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1, background: '#f0fdf4', borderRadius: 6, padding: '8px 10px' }}>
                <div style={{ fontSize: 10, color: '#16a34a' }}>vs salario mínimo</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#15803d' }}>{salarioVsMinimo}%</div>
              </div>
              <div style={{ flex: 1, background: '#eff6ff', borderRadius: 6, padding: '8px 10px' }}>
                <div style={{ fontSize: 10, color: '#1d4ed8' }}>UMAs diarias</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#1e40af' }}>{salarioVsUMA}</div>
              </div>
            </div>
          </div>

          {/* Periodo */}
          <div className="card">
            <h2>Periodo</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Días del periodo</label>
                <select value={form.diasPeriodo} onChange={e => f('diasPeriodo', e.target.value)}>
                  <option value={7}>7 — Semanal</option>
                  <option value={15}>15 — Quincenal</option>
                  <option value={30}>30 — Mensual</option>
                </select>
              </div>
              <div className="form-group">
                <label>Ejercicio fiscal</label>
                <select value={form.ejercicioFiscal} onChange={e => f('ejercicioFiscal', e.target.value)}>
                  <option value={2024}>2024</option>
                  <option value={2025}>2025</option>
                </select>
              </div>
            </div>
          </div>

          {/* Incidencias */}
          <div className="card">
            <h2>Incidencias</h2>
            {[
              { key: 'faltasInjustificadas', label: 'Faltas injustificadas', max: 15, unidad: 'días' },
              { key: 'faltasJustificadas',   label: 'Faltas justificadas',   max: 15, unidad: 'días' },
              { key: 'horasExtraSimples',    label: 'Horas extra simples',   max: 24, unidad: 'hrs' },
              { key: 'horasExtraDobles',     label: 'Horas extra dobles',    max: 24, unidad: 'hrs' },
              { key: 'diasVacaciones',       label: 'Días de vacaciones',    max: 15, unidad: 'días' },
              { key: 'diasPrimaDominical',   label: 'Prima dominical',       max: 4,  unidad: 'días' },
            ].map(({ key, label, max, unidad }) => (
              <div key={key} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, color: '#64748b' }}>{label}</label>
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#1e293b' }}>
                    {form[key]} {unidad}
                  </span>
                </div>
                <input
                  type="range" min="0" max={max} step="0.5"
                  value={form[key]}
                  onChange={e => f(key, e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
            ))}

            <div className="form-group" style={{ marginTop: 8 }}>
              <label>Bono ($)</label>
              <input
                type="number" min="0" value={form.bonos}
                onChange={e => f('bonos', e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Panel derecho — resultado */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {calculando && (
            <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <p style={{ color: '#94a3b8', fontSize: 13 }}>Calculando...</p>
            </div>
          )}

          {resultado && !calculando && (
            <>
              {/* Resumen ejecutivo */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                {[
                  { label: 'Neto a pagar',       valor: resultado.calculo.netoPagar,       color: '#22c55e' },
                  { label: 'Total deducciones',  valor: resultado.calculo.totalDeducciones, color: '#ef4444' },
                  { label: 'Costo para empresa', valor: resultado.costoTotalEmpresa,        color: '#f59e0b' },
                ].map(({ label, valor, color }) => (
                  <div key={label} style={{
                    background: '#fff', borderRadius: 10, padding: 16,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    borderLeft: `4px solid ${color}`
                  }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color }}>${parseFloat(valor).toFixed(2)}</div>
                  </div>
                ))}
              </div>

              {/* Salario mensual estimado */}
              <div style={{
                background: '#1e293b', borderRadius: 10, padding: 16,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Salario neto mensual estimado</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                    Proyección basada en {form.diasPeriodo} días × 30/{form.diasPeriodo} periodos
                  </div>
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, color: '#38bdf8' }}>
                  ${resultado.salarioMensualEstimado.toFixed(2)}
                </div>
              </div>

              {/* Percepciones y deducciones */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                  <h3 style={{ fontSize: 13, fontWeight: 600, color: '#166534', marginBottom: 12 }}>Percepciones</h3>
                  {resultado.calculo.percepciones.map((p, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 8, marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 12, color: '#374151' }}>{p.concepto}</span>
                        <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 600 }}>${parseFloat(p.monto).toFixed(2)}</span>
                      </div>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{p.explicacion}</div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13, paddingTop: 4 }}>
                    <span>Total</span>
                    <span style={{ color: '#22c55e' }}>${resultado.calculo.totalPercepciones.toFixed(2)}</span>
                  </div>
                </div>

                <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                  <h3 style={{ fontSize: 13, fontWeight: 600, color: '#991b1b', marginBottom: 12 }}>Deducciones</h3>
                  {resultado.calculo.deducciones.map((d, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 8, marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 12, color: '#374151' }}>{d.concepto}</span>
                        <span style={{ fontSize: 12, color: '#ef4444', fontWeight: 600 }}>${parseFloat(d.monto).toFixed(2)}</span>
                      </div>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{d.explicacion}</div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13, paddingTop: 4 }}>
                    <span>Total</span>
                    <span style={{ color: '#ef4444' }}>${resultado.calculo.totalDeducciones.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Detalle ISR */}
              <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 8 }}>Detalle ISR</h3>
                <p style={{ fontSize: 12, color: '#374151', lineHeight: 1.6 }}>
                  {resultado.calculo.detalleISR.explicacion}
                </p>
              </div>

              {/* IMSS */}
              <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 12 }}>Cuotas IMSS</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>OBRERO</div>
                    {[
                      { label: 'Enf. y maternidad', v: resultado.imss.enfermedadMaternidadObrero },
                      { label: 'Invalidez y vida',  v: resultado.imss.invalidezVidaObrero },
                      { label: 'Cesantía y vejez',  v: resultado.imss.cesantiaVejezObrero },
                      { label: 'OOMF',              v: resultado.imss.oomfObrero },
                    ].map(({ label, v }) => (
                      <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                        <span style={{ color: '#374151' }}>{label}</span>
                        <span>${parseFloat(v).toFixed(2)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, borderTop: '1px solid #e2e8f0', paddingTop: 4, marginTop: 4 }}>
                      <span>Total obrero</span>
                      <span style={{ color: '#1e40af' }}>${resultado.imss.totalObrero.toFixed(2)}</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>PATRONAL</div>
                    {[
                      { label: 'Enf. y maternidad', v: resultado.imss.enfermedadMaternidadPatron },
                      { label: 'Invalidez y vida',  v: resultado.imss.invalidezVidaPatron },
                      { label: 'Guarderías',        v: resultado.imss.guarderiasPrestaciones },
                      { label: 'Riesgo de trabajo', v: resultado.imss.riesgoTrabajo },
                      { label: 'Retiro SAR',        v: resultado.imss.retiroSAR },
                      { label: 'Cesantía y vejez',  v: resultado.imss.cesantiaVejezPatron },
                      { label: 'INFONAVIT',         v: resultado.imss.infonavit },
                    ].map(({ label, v }) => (
                      <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                        <span style={{ color: '#374151' }}>{label}</span>
                        <span>${parseFloat(v).toFixed(2)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, borderTop: '1px solid #e2e8f0', paddingTop: 4, marginTop: 4 }}>
                      <span>Total patronal</span>
                      <span style={{ color: '#dc2626' }}>${resultado.imss.totalPatronal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: 12, fontSize: 11, color: '#6b7280' }}>{resultado.imss.explicacion}</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}