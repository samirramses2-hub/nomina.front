import { useState, useEffect } from 'react';
import { empresasService, generacionService } from '../services/api';

const TIPOS = [
  { value: 1, label: 'Semanal',   total: 52 },
  { value: 2, label: 'Quincenal', total: 24 },
  { value: 3, label: 'Mensual',   total: 12 },
];

export default function GeneracionPeriodos() {
  const [empresas, setEmpresas]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [ejercicio, setEjercicio]   = useState(new Date().getFullYear() + 1);
  const [tipoPeriodo, setTipoPeriodo] = useState(2);
  const [diasPago, setDiasPago]     = useState(3);
  const [preview, setPreview]       = useState([]);
  const [resultado, setResultado]   = useState(null);
  const [cargando, setCargando]     = useState(false);
  const [generando, setGenerando]   = useState(false);
  const [sobreescribir, setSobreescribir] = useState(false);

  useEffect(() => {
    empresasService.getAll().then(r => {
      setEmpresas(r.data);
      if (r.data.length > 0) setEmpresaId(r.data[0].id);
    }).catch(() => {});
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    cargarPreview();
  }, [ejercicio, tipoPeriodo, diasPago]);

  const cargarPreview = async () => {
    setCargando(true);
    try {
      const res = await generacionService.preview(ejercicio, tipoPeriodo, diasPago);
      setPreview(res.data);
    } catch {}
    setCargando(false);
  };

  const generar = async () => {
    if (!empresaId) return;
    setGenerando(true); setResultado(null);
    try {
      const res = await generacionService.generar({
        empresaId:              parseInt(empresaId),
        ejercicioFiscal:        ejercicio,
        tipoPeriodo:            tipoPeriodo,
        diasHabilesParaPago:    diasPago,
        sobreescribirExistentes: sobreescribir
      });
      setResultado(res.data);
    } catch {}
    setGenerando(false);
  };

  const tipoInfo = TIPOS.find(t => t.value === tipoPeriodo);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
        Generación automática de periodos
      </h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Genera todos los periodos del año en un clic. Como CONTPAQi nómina.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20, alignItems: 'start' }}>

        {/* Panel izquierdo — configuración */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h2>Configuración</h2>

            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Empresa</label>
              <select value={empresaId} onChange={e => setEmpresaId(e.target.value)}>
                <option value="">Seleccionar...</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Ejercicio fiscal</label>
              <select value={ejercicio} onChange={e => setEjercicio(parseInt(e.target.value))}>
                {[2024, 2025, 2026, 2027].map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Tipo de periodo</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 6 }}>
                {TIPOS.map(t => (
                  <button
                    key={t.value}
                    onClick={() => setTipoPeriodo(t.value)}
                    style={{
                      padding: '8px 4px', borderRadius: 6, border: '1px solid',
                      cursor: 'pointer', fontSize: 12, fontWeight: 500,
                      borderColor: tipoPeriodo === t.value ? '#0ea5e9' : '#e2e8f0',
                      background: tipoPeriodo === t.value ? '#e0f2fe' : '#f8fafc',
                      color: tipoPeriodo === t.value ? '#0369a1' : '#475569'
                    }}
                  >
                    {t.label}
                    <div style={{ fontSize: 10, fontWeight: 400, marginTop: 2 }}>{t.total} periodos</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <label>Días hábiles para pago</label>
                <span style={{ fontSize: 12, fontWeight: 500 }}>{diasPago} días</span>
              </div>
              <input
                type="range" min="1" max="7" step="1"
                value={diasPago}
                onChange={e => setDiasPago(parseInt(e.target.value))}
                style={{ width: '100%' }}
              />
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                La fecha de pago se calcula {diasPago} días hábiles después del fin del periodo
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <input
                type="checkbox"
                id="sobreescribir"
                checked={sobreescribir}
                onChange={e => setSobreescribir(e.target.checked)}
                style={{ width: 16, height: 16 }}
              />
              <label htmlFor="sobreescribir" style={{ fontSize: 12, color: '#64748b' }}>
                Sobreescribir periodos existentes
              </label>
            </div>

            <button
              className="btn-success"
              onClick={generar}
              disabled={!empresaId || generando}
              style={{ width: '100%', padding: '10px', fontSize: 14 }}
            >
              {generando ? 'Generando...' : `Generar ${tipoInfo?.total} periodos`}
            </button>
          </div>

          {/* Resumen de resultado */}
          {resultado && (
            <div style={{
              background: '#f0fdf4', border: '1px solid #86efac',
              borderRadius: 10, padding: 16
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#166534', marginBottom: 8 }}>
                Generación completada
              </div>
              <div style={{ fontSize: 12, color: '#15803d', marginBottom: 4 }}>
                Empresa: {resultado.empresa}
              </div>
              <div style={{ fontSize: 12, color: '#15803d', marginBottom: 4 }}>
                Ejercicio: {resultado.ejercicio} — {resultado.tipoPeriodo}
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <div style={{ background: '#dcfce7', borderRadius: 6, padding: '6px 12px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#166534' }}>{resultado.totalGenerados}</div>
                  <div style={{ fontSize: 10, color: '#16a34a' }}>Creados</div>
                </div>
                <div style={{ background: '#fef9c3', borderRadius: 6, padding: '6px 12px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#854d0e' }}>{resultado.totalOmitidos}</div>
                  <div style={{ fontSize: 10, color: '#a16207' }}>Omitidos</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Panel derecho — preview */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2>Vista previa — {ejercicio}</h2>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              {cargando ? 'Calculando...' : `${preview.length} periodos`}
            </span>
          </div>

          <div style={{ overflowY: 'auto', maxHeight: 600 }}>
            <table style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <th>Descripción</th>
                  <th style={{ textAlign: 'center' }}>Inicio</th>
                  <th style={{ textAlign: 'center' }}>Fin</th>
                  <th style={{ textAlign: 'center' }}>Fecha pago</th>
                  <th style={{ textAlign: 'center' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((p, i) => {
                  const generado = resultado?.periodos?.find(r => r.numeroPeriodo === p.numeroPeriodo);
                  return (
                    <tr key={i} style={{ background: generado?.generado ? '#f0fdf4' : generado && !generado.generado ? '#fef9c3' : '#fff' }}>
                      <td style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
                        {p.numeroPeriodo}
                      </td>
                      <td style={{ fontSize: 12, fontWeight: 500 }}>{p.descripcion}</td>
                      <td style={{ textAlign: 'center', fontSize: 11, fontFamily: 'monospace' }}>{p.fechaInicio}</td>
                      <td style={{ textAlign: 'center', fontSize: 11, fontFamily: 'monospace' }}>{p.fechaFin}</td>
                      <td style={{ textAlign: 'center', fontSize: 11, fontFamily: 'monospace', color: '#0ea5e9', fontWeight: 500 }}>
                        {p.fechaPago}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {generado?.generado && <span style={{ background: '#dcfce7', color: '#166534', fontSize: 10, padding: '2px 8px', borderRadius: 20 }}>Creado</span>}
                        {generado && !generado.generado && <span style={{ background: '#fef9c3', color: '#854d0e', fontSize: 10, padding: '2px 8px', borderRadius: 20 }}>Ya existe</span>}
                        {!generado && <span style={{ background: '#f1f5f9', color: '#475569', fontSize: 10, padding: '2px 8px', borderRadius: 20 }}>Pendiente</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}