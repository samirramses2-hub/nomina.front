import { useState, useEffect } from 'react';
import { empresasService, periodosService, polizasService } from '../services/api';

export default function Polizas() {
  const [empresas, setEmpresas]   = useState([]);
  const [periodos, setPeriodos]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [periodoId, setPeriodoId] = useState('');
  const [poliza, setPoliza]       = useState(null);
  const [cargando, setCargando]   = useState(false);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setPoliza(null);
    if (!id) return;
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data);
  };

  const cargarPoliza = async (id) => {
    setPeriodoId(id); setPoliza(null);
    if (!id) return;
    setCargando(true);
    try {
      const res = await polizasService.get(id);
      setPoliza(res.data);
    } catch {}
    setCargando(false);
  };

  const exportarTXT = () => {
    if (!poliza) return;
    let txt = `PÓLIZA CONTABLE DE NÓMINA\n`;
    txt += `${'='.repeat(60)}\n`;
    txt += `Empresa:     ${poliza.empresa}\n`;
    txt += `RFC:         ${poliza.rfc}\n`;
    txt += `Periodo:     ${poliza.periodo}\n`;
    txt += `Fecha:       ${poliza.fechaPoliza}\n`;
    txt += `Concepto:    ${poliza.concepto}\n`;
    txt += `Empleados:   ${poliza.numEmpleados}\n`;
    txt += `${'='.repeat(60)}\n\n`;
    txt += `CARGOS\n${'-'.repeat(60)}\n`;
    txt += `${'Cuenta'.padEnd(12)}${'Nombre'.padEnd(30)}${'Monto'.padStart(14)}\n`;
    poliza.cargos.forEach(c => {
      txt += `${c.cuenta.padEnd(12)}${c.nombre.padEnd(30)}${('$'+c.monto.toFixed(2)).padStart(14)}\n`;
    });
    txt += `${' '.repeat(42)}${('$'+poliza.totalCargos.toFixed(2)).padStart(14)}\n\n`;
    txt += `ABONOS\n${'-'.repeat(60)}\n`;
    txt += `${'Cuenta'.padEnd(12)}${'Nombre'.padEnd(30)}${'Monto'.padStart(14)}\n`;
    poliza.abonos.forEach(a => {
      txt += `${a.cuenta.padEnd(12)}${a.nombre.padEnd(30)}${('$'+a.monto.toFixed(2)).padStart(14)}\n`;
    });
    txt += `${' '.repeat(42)}${('$'+poliza.totalAbonos.toFixed(2)).padStart(14)}\n\n`;
    txt += `${'='.repeat(60)}\n`;
    txt += `CUADRE: ${poliza.cuadra ? 'SÍ ✓' : 'NO ✗ — Diferencia: $'+poliza.diferencia.toFixed(2)}\n`;

    const blob = new Blob([txt], { type: 'text/plain' });
    const url  = window.URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `poliza_nomina_${periodoId}.txt`;
    a.click();
  };

  const estados = ['', 'Abierto', 'Calculado', 'Cerrado'];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Pólizas contables</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Genera automáticamente los asientos contables de cada periodo de nómina.
      </p>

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
            <select value={periodoId} onChange={e => cargarPoliza(e.target.value)} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {periodos.map(p => (
                <option key={p.id} value={p.id}>
                  {new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')} ({estados[p.estado]})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {cargando && <p style={{ color: '#94a3b8', fontSize: 14 }}>Generando póliza...</p>}

      {poliza && (
        <>
          {/* Encabezado */}
          <div style={{ background: '#1e293b', borderRadius: 10, padding: 20, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{poliza.empresa}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                {poliza.concepto} — {poliza.numEmpleados} empleados
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Fecha: {poliza.fechaPoliza}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                background: poliza.cuadra ? '#22c55e' : '#ef4444',
                color: '#fff', borderRadius: 6, padding: '6px 14px',
                fontSize: 13, fontWeight: 600, marginBottom: 8
              }}>
                {poliza.cuadra ? '✓ Póliza cuadrada' : '✗ No cuadra'}
              </div>
              <button className="btn-primary" onClick={exportarTXT} style={{ fontSize: 12 }}>
                Exportar TXT
              </button>
            </div>
          </div>

          {/* Cargos y Abonos */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* Cargos */}
            <div className="card">
              <h2 style={{ color: '#991b1b' }}>Cargos</h2>
              <table>
                <thead>
                  <tr>
                    <th>Cuenta</th>
                    <th>Concepto</th>
                    <th style={{ textAlign: 'right' }}>Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {poliza.cargos.map((c, i) => (
                    <tr key={i}>
                      <td><code style={{ fontSize: 11 }}>{c.cuenta}</code></td>
                      <td>
                        <div style={{ fontSize: 13 }}>{c.nombre}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{c.descripcion}</div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: '#991b1b' }}>
                        ${parseFloat(c.monto).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#fef2f2', fontWeight: 700 }}>
                    <td colSpan={2}>Total cargos</td>
                    <td style={{ textAlign: 'right', color: '#991b1b' }}>
                      ${poliza.totalCargos.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Abonos */}
            <div className="card">
              <h2 style={{ color: '#166534' }}>Abonos</h2>
              <table>
                <thead>
                  <tr>
                    <th>Cuenta</th>
                    <th>Concepto</th>
                    <th style={{ textAlign: 'right' }}>Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {poliza.abonos.map((a, i) => (
                    <tr key={i}>
                      <td><code style={{ fontSize: 11 }}>{a.cuenta}</code></td>
                      <td>
                        <div style={{ fontSize: 13 }}>{a.nombre}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{a.descripcion}</div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: '#166534' }}>
                        ${parseFloat(a.monto).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#f0fdf4', fontWeight: 700 }}>
                    <td colSpan={2}>Total abonos</td>
                    <td style={{ textAlign: 'right', color: '#166534' }}>
                      ${poliza.totalAbonos.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Verificación */}
          <div style={{
            marginTop: 16, borderRadius: 8, padding: 16,
            background: poliza.cuadra ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${poliza.cuadra ? '#86efac' : '#fca5a5'}`
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: poliza.cuadra ? '#166534' : '#991b1b' }}>
              {poliza.cuadra
                ? `✓ La póliza cuadra correctamente. Total cargos = Total abonos = $${poliza.totalCargos.toFixed(2)}`
                : `✗ La póliza no cuadra. Diferencia: $${poliza.diferencia.toFixed(2)}`
              }
            </div>
          </div>
        </>
      )}
    </div>
  );
}