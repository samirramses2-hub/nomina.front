import { useState, useEffect, useCallback } from 'react';
import { simuladorService } from '../services/api';

export default function CalculadoraInversa() {
  const [form, setForm] = useState({
    sueldoNetoDeseado: 20000,
    diasPeriodo: 30,
    ejercicioFiscal: 2025
  });

  const [resultado, setResultado] = useState(null);
  const [calculando, setCalculando] = useState(false);

  const calcular = useCallback(async (datos) => {
    setCalculando(true);
    try {
      const res = await simuladorService.calcularInverso(datos);
      setResultado(res.data);
    } catch {}
    setCalculando(false);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const timer = setTimeout(() => calcular(form), 400);
    return () => clearTimeout(timer);
  }, [form]);

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: parseFloat(val) || 0 }));

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Calculadora de Costo Empresa</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Ingresa el <strong>Sueldo Neto Mensual</strong> que deseas ofrecer a un candidato. 
        El sistema aplicará ingeniería inversa para decirte cuánto sueldo bruto necesitas registrar y el costo total real de la vacante.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth < 900 ? '1fr' : 'minmax(300px, 400px) 1fr', gap: 24, alignItems: 'start' }}>
        
        {/* Panel izquierdo — Controles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h2 style={{ color: '#0ea5e9' }}>Oferta Laboral (Neta)</h2>
            <div style={{ marginBottom: 16, marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 13, color: '#64748b' }}>Sueldo Libre Mensual</label>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#0ea5e9' }}>${form.sueldoNetoDeseado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
              </div>
              <input
                type="range" min="8000" max="150000" step="500"
                value={form.sueldoNetoDeseado}
                onChange={e => f('sueldoNetoDeseado', e.target.value)}
                style={{ width: '100%', cursor: 'pointer', accentColor: '#0ea5e9' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                <span>$8,000</span>
                <span>$150,000+</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {[15000, 20000, 30000, 50000].map(v => (
                <button key={v} onClick={() => f('sueldoNetoDeseado', v)}
                  style={{
                    flex: 1, padding: '6px 0', fontSize: 12, borderRadius: 6, fontWeight: 500,
                    border: '1px solid #e2e8f0', cursor: 'pointer', transition: 'all 0.2s',
                    background: form.sueldoNetoDeseado === v ? '#0ea5e9' : '#f8fafc',
                    color: form.sueldoNetoDeseado === v ? '#fff' : '#475569'
                  }}>
                  ${v / 1000}k
                </button>
              ))}
            </div>

            <div className="form-group">
              <label>Periodo de Nómina de la Empresa</label>
              <select value={form.diasPeriodo} onChange={e => f('diasPeriodo', e.target.value)}>
                <option value={7}>Semanal (7 días)</option>
                <option value={15}>Quincenal (15 días)</option>
                <option value={30}>Mensual (30 días)</option>
              </select>
              <span style={{ fontSize: 11, color: '#94a3b8', display: 'block', marginTop: 4 }}>
                El simulador calculará la meta mensual basada en este periodo.
              </span>
            </div>
          </div>
        </div>

        {/* Panel derecho — Resultados */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {calculando && (
            <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <p style={{ color: '#94a3b8', fontSize: 14, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, border: '2px solid #e2e8f0', borderTopColor: '#0ea5e9', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                Calculando ingeniería inversa...
              </p>
            </div>
          )}

          {resultado && !calculando && (
            <>
              {/* Tarjetas Principales */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                
                <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', borderLeft: '4px solid #10b981' }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Oferta Neta Mensual</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#10b981' }}>
                    ${form.sueldoNetoDeseado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>Lo que el candidato recibe libres al mes.</div>
                </div>

                <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sueldo Bruto (Registrar)</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#f59e0b' }}>
                    ${resultado.salarioMensualBrutoRequerido.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>Sueldo diario: ${(resultado.salarioDiarioBrutoRequerido).toFixed(2)}</div>
                </div>

                <div style={{ background: '#0f172a', borderRadius: 12, padding: 20, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', borderLeft: '4px solid #3b82f6' }}>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Costo Real Empresa / Mes</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#38bdf8' }}>
                    ${resultado.costoTotalEmpresaMensual.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 6 }}>Incluye IMSS patronal e ISN.</div>
                </div>

              </div>

              {/* Detalle por periodo */}
              <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                  <span>Desglose por Periodo de Pago ({form.diasPeriodo} días)</span>
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                  <div>
                    <h4 style={{ fontSize: 13, color: '#10b981', marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>Percepciones y Retenciones</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                      <span style={{ color: '#475569' }}>Salario Bruto del Periodo</span>
                      <span style={{ fontWeight: 600 }}>${resultado.calculo.totalPercepciones.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                    </div>
                    {resultado.calculo.deducciones.map((d, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                        <span style={{ color: '#ef4444' }}>[-] {d.concepto}</span>
                        <span style={{ color: '#ef4444', fontWeight: 600 }}>${d.monto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', marginTop: 8, borderTop: '2px dashed #e2e8f0', fontSize: 14, fontWeight: 700 }}>
                      <span style={{ color: '#1e293b' }}>Neto a Pagar al Empleado</span>
                      <span style={{ color: '#10b981' }}>${resultado.calculo.netoPagar.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <div>
                    <h4 style={{ fontSize: 13, color: '#3b82f6', marginBottom: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>Costo Patronal</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                      <span style={{ color: '#475569' }}>IMSS Patronal (Cuotas completas)</span>
                      <span style={{ fontWeight: 600 }}>${resultado.imss.totalPatronal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                    </div>
                    {/* El ISN es típicamente el 3% sobre el salario base de cotización o el sueldo bruto, para la demo simplificamos al 3% bruto */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                      <span style={{ color: '#475569' }}>ISN (Impuesto Estatal 3% est.)</span>
                      <span style={{ fontWeight: 600 }}>${(resultado.calculo.totalPercepciones * 0.03).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', marginTop: 8, borderTop: '2px dashed #e2e8f0', fontSize: 14, fontWeight: 700 }}>
                      <span style={{ color: '#1e293b' }}>Costo Total del Periodo</span>
                      <span style={{ color: '#3b82f6' }}>
                        ${(resultado.calculo.totalPercepciones + resultado.imss.totalPatronal + (resultado.calculo.totalPercepciones * 0.03)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 24, background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
                  <strong>Nota:</strong> Los costos mostrados son por el periodo de {form.diasPeriodo} días. 
                  El <strong>Costo Real Empresa / Mes</strong> (tarjeta azul oscura) es la proyección mensualizada de estos gastos. 
                  No incluye provisiones de aguinaldo o prima vacacional.
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
