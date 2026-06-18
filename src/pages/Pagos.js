import { useState, useEffect } from 'react';
import { empresasService, periodosService, pagosService } from '../services/api';

export default function Pagos() {
  const [empresas, setEmpresas]   = useState([]);
  const [periodos, setPeriodos]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [periodoId, setPeriodoId] = useState('');
  const [resumen, setResumen]     = useState(null);
  const [cargando, setCargando]   = useState(false);

  useEffect(() => {
    empresasService.getAll().then(r => {
      setEmpresas(r.data);
      if (r.data.length > 0) seleccionarEmpresa(r.data[0].id);
    }).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setResumen(null);
    if (!id) return;
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data);
  };

  const cargarResumen = async (id) => {
    setPeriodoId(id); setResumen(null);
    if (!id) return;
    setCargando(true);
    try {
      const res = await pagosService.getResumen(id);
      setResumen(res.data);
    } catch {}
    setCargando(false);
  };

  const descargar = async () => {
    const res = await pagosService.descargarLayout(periodoId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a   = document.createElement('a');
    a.href = url;
    a.download = `layout_nomina_${periodoId}.txt`;
    a.click();
  };

  const estados = ['', 'Abierto', 'Calculado', 'Cerrado'];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Dispersión de pagos</h1>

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
            <select value={periodoId} onChange={e => cargarResumen(e.target.value)} disabled={!empresaId}>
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

      {cargando && <p style={{ color: '#94a3b8', fontSize: 14 }}>Calculando pagos...</p>}

      {resumen && (
        <>
          {/* Resumen */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Empresa',          valor: resumen.empresa,                           color: '#0ea5e9' },
              { label: 'Fecha de pago',    valor: resumen.fechaPago,                         color: '#8b5cf6' },
              { label: 'Total empleados',  valor: resumen.totalEmpleados,                    color: '#22c55e' },
              { label: 'Total a dispersar', valor: `$${resumen.totalNeto.toFixed(2)}`,       color: '#ef4444' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{
                background: '#fff', borderRadius: 10, padding: 16,
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                borderLeft: `4px solid ${color}`
              }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color }}>{valor}</div>
              </div>
            ))}
          </div>

          {/* Alerta sin CLABE */}
          {resumen.sinCLABE > 0 && (
            <div style={{
              background: '#FAEEDA', border: '1px solid #EF9F27',
              borderRadius: 8, padding: '12px 16px', marginBottom: 16,
              fontSize: 13, color: '#633806'
            }}>
              {resumen.sinCLABE} empleado(s) no tienen CLABE registrada. Actualiza sus datos bancarios antes de generar el layout.
            </div>
          )}

          {/* Tabla de pagos */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h2>Detalle de pagos</h2>
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th>RFC</th>
                  <th>CLABE</th>
                  <th>Banco</th>
                  <th style={{ textAlign: 'right' }}>Neto a pagar</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {resumen.pagos.map((p, i) => (
                  <tr key={i}>
                    <td>{p.nombre}</td>
                    <td><code>{p.rfc}</code></td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                      {p.clabe}
                    </td>
                    <td>{p.banco}</td>
                    <td style={{ textAlign: 'right', color: '#22c55e', fontWeight: 600 }}>
                      ${parseFloat(p.netoPagar).toFixed(2)}
                    </td>
                    <td>
                      {p.tieneCLABE
                        ? <span className="badge badge-green">Listo</span>
                        : <span className="badge badge-gray">Sin CLABE</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                  <td colSpan={4}>TOTAL A DISPERSAR</td>
                  <td style={{ textAlign: 'right', color: '#ef4444' }}>
                    ${resumen.totalNeto.toFixed(2)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Botón de descarga */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button
              className="btn-success"
              onClick={descargar}
              style={{ fontSize: 14, padding: '10px 20px' }}
            >
              Descargar layout bancario
            </button>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              Formato SPEI masivo — compatible con BBVA, Banamex, Santander, Banorte
            </span>
          </div>
        </>
      )}
    </div>
  );
}