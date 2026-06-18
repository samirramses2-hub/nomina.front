import { useState, useEffect } from 'react';
import { empresasService, empleadosService, finiquitoService } from '../services/api';

export default function Finiquito() {
  const [empresas, setEmpresas]         = useState([]);
  const [empleados, setEmpleados]       = useState([]);
  const [empresaId, setEmpresaId]       = useState('');
  const [empleadoId, setEmpleadoId]     = useState('');
  const [fechaBaja, setFechaBaja]       = useState('');
  const [tipoSeparacion, setTipo]       = useState('renuncia');
  const [sdi, setSdi]                   = useState('');
  const [resultado, setResultado]       = useState(null);
  const [cargando, setCargando]         = useState(false);
  const [error, setError]               = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setEmpleadoId(''); setResultado(null);
    if (!id) return;
    const res = await empleadosService.getByEmpresa(id);
    setEmpleados(res.data);
  };

  const calcular = async () => {
    if (!empleadoId || !fechaBaja) { setError('Selecciona empleado y fecha de baja.'); return; }
    setCargando(true); setError(''); setResultado(null);
    try {
      const res = await finiquitoService.calcular(empleadoId, fechaBaja, tipoSeparacion, sdi || null);
      setResultado(res.data);
    } catch (e) {
      setError(e.response?.data || 'Error al calcular.');
    }
    setCargando(false);
  };

  const colorTipo = { finiquito: '#0ea5e9', liquidacion: '#ef4444' };
  const bgTipo    = { finiquito: '#e0f2fe', liquidacion: '#fef2f2' };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Finiquito y liquidación</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Calcula el monto total a pagar al empleado al terminar la relación laboral con su tratamiento fiscal correcto.
      </p>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2>Datos de la separación</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Empresa</label>
            <select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Empleado</label>
            <select value={empleadoId} onChange={e => { setEmpleadoId(e.target.value); setResultado(null); }} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno} — ${e.salarioDiario}/día</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Fecha de baja</label>
            <input type="date" value={fechaBaja} onChange={e => { setFechaBaja(e.target.value); setResultado(null); }} />
          </div>
          <div className="form-group">
            <label>SDI (opcional — si difiere del salario base)</label>
            <input type="number" value={sdi} onChange={e => setSdi(e.target.value)} placeholder="Salario diario integrado" />
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Tipo de separación</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 6 }}>
              {[
                { value: 'renuncia', label: 'Renuncia voluntaria', desc: 'El empleado renuncia — solo finiquito (prima antigüedad si tiene 15+ años)', icon: '🤝' },
                { value: 'despido',  label: 'Despido injustificado', desc: 'La empresa despide — finiquito + 3 meses + 20 días/año + prima antigüedad', icon: '⚠️' },
              ].map(t => (
                <div
                  key={t.value}
                  onClick={() => setTipo(t.value)}
                  style={{
                    padding: 14, borderRadius: 8, cursor: 'pointer',
                    border: `2px solid ${tipoSeparacion === t.value ? colorTipo[t.value] : '#e2e8f0'}`,
                    background: tipoSeparacion === t.value ? bgTipo[t.value] : '#f8fafc'
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{t.icon} {t.label}</div>
                  <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>{t.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button className="btn-primary" onClick={calcular} disabled={cargando}>
          {cargando ? 'Calculando...' : 'Calcular finiquito'}
        </button>
      </div>

      {resultado && (
        <>
          {/* Header empleado */}
          <div style={{ background: '#1e293b', borderRadius: 10, padding: 20, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{resultado.empleado.nombre}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                {resultado.empleado.empresa} · RFC: {resultado.empleado.rfc}
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                Ingreso: {resultado.empleado.fechaIngreso} → Baja: {resultado.empleado.fechaBaja}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>Antigüedad</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: '#38bdf8' }}>{resultado.empleado.antiguedadTexto}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                SDI: ${resultado.empleado.sdi.toFixed(2)}/día
              </div>
            </div>
          </div>

          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'Total bruto',   valor: resultado.resumen.totalBruto,   color: '#7c3aed' },
              { label: 'Total exento',  valor: resultado.resumen.totalExento,  color: '#0ea5e9' },
              { label: 'ISR estimado',  valor: resultado.resumen.isr,          color: '#ef4444' },
              { label: 'Total neto',    valor: resultado.resumen.totalNeto,    color: '#22c55e' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color }}>${valor.toFixed(2)}</div>
              </div>
            ))}
          </div>

          {/* Conceptos */}
          <div className="card">
            <h2>Desglose de conceptos</h2>

            {['finiquito', 'liquidacion'].map(tipo => {
              const items = resultado.conceptos.filter(c => c.tipo === tipo);
              if (!items.length) return null;
              return (
                <div key={tipo} style={{ marginBottom: 20 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 600, color: colorTipo[tipo],
                    background: bgTipo[tipo], borderRadius: 6,
                    padding: '6px 12px', marginBottom: 10, display: 'inline-block'
                  }}>
                    {tipo === 'finiquito' ? 'FINIQUITO' : 'LIQUIDACIÓN'}
                  </div>
                  <table style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th>Concepto</th>
                        <th style={{ textAlign: 'right' }}>Días</th>
                        <th style={{ textAlign: 'right' }}>Monto</th>
                        <th style={{ textAlign: 'right' }}>Exento</th>
                        <th style={{ textAlign: 'right' }}>Gravado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((c, i) => (
                        <tr key={i}>
                          <td>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{c.concepto}</div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>{c.explicacion}</div>
                          </td>
                          <td style={{ textAlign: 'right', fontSize: 12 }}>{c.dias.toFixed(2)}</td>
                          <td style={{ textAlign: 'right', fontSize: 13, fontWeight: 600, color: '#7c3aed' }}>${c.monto.toFixed(2)}</td>
                          <td style={{ textAlign: 'right', fontSize: 12, color: '#0ea5e9' }}>${c.exento.toFixed(2)}</td>
                          <td style={{ textAlign: 'right', fontSize: 12, color: '#ef4444' }}>${c.gravado.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}

            <div style={{ background: '#f0fdf4', borderRadius: 8, padding: 12, marginTop: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginBottom: 4 }}>ISR sobre indemnización</div>
              <div style={{ fontSize: 12, color: '#374151' }}>{resultado.resumen.explicacionISR}</div>
            </div>

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ background: '#1e293b', borderRadius: 8, padding: '12px 24px', textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>TOTAL A PAGAR AL EMPLEADO</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#22c55e' }}>${resultado.resumen.totalNeto.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}