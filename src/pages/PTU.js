import { useState, useEffect } from 'react';
import { empresasService, ptuService } from '../services/api';

export default function PTU() {
  const [empresas, setEmpresas]       = useState([]);
  const [empresaId, setEmpresaId]     = useState('');
  const [ejercicio, setEjercicio]     = useState(2025);
  const [utilidad, setUtilidad]       = useState('');
  const [resultado, setResultado]     = useState(null);
  const [cargando, setCargando]       = useState(false);
  const [error, setError]             = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const calcular = async () => {
    if (!empresaId || !utilidad) { setError('Selecciona empresa e ingresa la utilidad fiscal.'); return; }
    setCargando(true); setError(''); setResultado(null);
    try {
      const res = await ptuService.calcular({
        empresaId:      parseInt(empresaId),
        ejercicioFiscal: ejercicio,
        utilidadFiscal:  parseFloat(utilidad)
      });
      setResultado(res.data);
    } catch (e) {
      setError(e.response?.data || 'Error al calcular PTU.');
    }
    setCargando(false);
  };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Cálculo de PTU</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Participación de los Trabajadores en las Utilidades — 10% de la utilidad fiscal repartida entre todos los empleados.
      </p>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2>Parámetros</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Empresa</label>
            <select value={empresaId} onChange={e => { setEmpresaId(e.target.value); setResultado(null); }}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Ejercicio fiscal</label>
            <select value={ejercicio} onChange={e => setEjercicio(parseInt(e.target.value))}>
              {[2023, 2024, 2025].map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Utilidad fiscal declarada ante el SAT ($)</label>
            <input
              type="number"
              value={utilidad}
              onChange={e => setUtilidad(e.target.value)}
              placeholder="Ej: 500000.00"
            />
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
              Este dato viene de tu declaración anual. El sistema calculará el 10% a repartir.
            </div>
          </div>
        </div>
        {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button className="btn-primary" onClick={calcular} disabled={cargando}>
          {cargando ? 'Calculando...' : 'Calcular PTU'}
        </button>
      </div>

      {resultado && (
        <>
          {/* Resumen */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Utilidad fiscal',    valor: `$${resultado.utilidadFiscal.toFixed(2)}`,  color: '#0ea5e9' },
              { label: 'PTU a repartir',     valor: `$${resultado.montoPTU.toFixed(2)}`,         color: '#7c3aed' },
              { label: 'Por días trab.',     valor: `$${resultado.montoByDias.toFixed(2)}`,      color: '#22c55e' },
              { label: 'Por salarios',       valor: `$${resultado.montoBySlario.toFixed(2)}`,    color: '#f59e0b' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color }}>{valor}</div>
              </div>
            ))}
          </div>

          {/* Info del reparto */}
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1e40af', marginBottom: 8 }}>
              Cómo se calcula el reparto
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              {[
                { label: 'Total empleados',      valor: resultado.totalEmpleados },
                { label: 'Total días trabajados', valor: resultado.totalDias },
                { label: 'Total salarios',        valor: `$${resultado.totalSalario.toFixed(2)}` },
              ].map(({ label, valor }) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#1e40af' }}>{valor}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabla de resultados */}
          <div className="card">
            <h2>Reparto por empleado</h2>
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th style={{ textAlign: 'right' }}>Días trab.</th>
                  <th style={{ textAlign: 'right' }}>PTU por días</th>
                  <th style={{ textAlign: 'right' }}>PTU por salario</th>
                  <th style={{ textAlign: 'right' }}>PTU total</th>
                  <th style={{ textAlign: 'right' }}>Exento</th>
                  <th style={{ textAlign: 'right' }}>ISR PTU</th>
                  <th style={{ textAlign: 'right' }}>PTU neta</th>
                </tr>
              </thead>
              <tbody>
                {resultado.resultados.map((r, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{r.nombre}</div>
                      <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace' }}>{r.rfc}</div>
                    </td>
                    <td style={{ textAlign: 'right', fontSize: 12 }}>{r.diasTrabajados}</td>
                    <td style={{ textAlign: 'right', fontSize: 12, color: '#22c55e' }}>${r.ptuPorDias.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontSize: 12, color: '#22c55e' }}>${r.ptuPorSalario.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#7c3aed' }}>${r.ptuTotal.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontSize: 12, color: '#0ea5e9' }}>${r.ptuExenta.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontSize: 12, color: '#ef4444' }}>${r.isrPTU.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#166534' }}>${r.ptuNeta.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                  <td>TOTALES</td>
                  <td style={{ textAlign: 'right' }}>{resultado.totalDias}</td>
                  <td style={{ textAlign: 'right', color: '#22c55e' }}>${(resultado.montoPTU/2).toFixed(2)}</td>
                  <td style={{ textAlign: 'right', color: '#22c55e' }}>${(resultado.montoPTU/2).toFixed(2)}</td>
                  <td style={{ textAlign: 'right', color: '#7c3aed' }}>${resultado.totalRepartido.toFixed(2)}</td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>

            {/* Detalle por empleado */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>Detalle del cálculo</div>
              {resultado.resultados.map((r, i) => (
                <div key={i} style={{ fontSize: 11, color: '#6b7280', borderBottom: '1px solid #f1f5f9', paddingBottom: 4, marginBottom: 4 }}>
                  <strong>{r.nombre}:</strong> {r.explicacion}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}