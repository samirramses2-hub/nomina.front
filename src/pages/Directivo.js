import { useState, useEffect, useRef } from 'react';
import { empresasService, directivoService } from '../services/api';

export default function Directivo() {
  const [empresas, setEmpresas]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [ejercicio, setEjercicio] = useState(2025);
  const [data, setData]           = useState(null);
  const [cargando, setCargando]   = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (data) dibujarGrafica();
  }, [data]);

  const cargar = async (id, ej) => {
    const eId = id || empresaId;
    const eEj = ej || ejercicio;
    if (!eId) return;
    setCargando(true); setData(null);
    try {
      const res = await directivoService.get(eId, eEj);
      setData(res.data);
    } catch {}
    setCargando(false);
  };

  const dibujarGrafica = () => {
    const canvas = canvasRef.current;
    if (!canvas || !data?.periodos?.length) return;
    const ctx  = canvas.getContext('2d');
    const W    = canvas.width;
    const H    = canvas.height;
    const pad  = { top: 30, right: 20, bottom: 60, left: 80 };
    const w    = W - pad.left - pad.right;
    const h    = H - pad.top - pad.bottom;

    ctx.clearRect(0, 0, W, H);

    const periodos = data.periodos.filter(p => p.costoEmpresa > 0);
    if (!periodos.length) return;

    const maxVal = Math.max(...periodos.map(p => p.costoEmpresa)) * 1.15;
    const minVal = 0;

    const toX = (i)   => pad.left + (i / (periodos.length - 1 || 1)) * w;
    const toY = (val) => pad.top + h - ((val - minVal) / (maxVal - minVal)) * h;

    // Cuadrícula
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth   = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (i / 4) * h;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + w, y); ctx.stroke();
      const val = maxVal - (i / 4) * maxVal;
      ctx.fillStyle = '#94a3b8';
      ctx.font      = '11px system-ui';
      ctx.textAlign = 'right';
      ctx.fillText(`$${(val / 1000).toFixed(0)}k`, pad.left - 8, y + 4);
    }

    // Área rellena
    ctx.beginPath();
    ctx.moveTo(toX(0), pad.top + h);
    periodos.forEach((p, i) => ctx.lineTo(toX(i), toY(p.costoEmpresa)));
    ctx.lineTo(toX(periodos.length - 1), pad.top + h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + h);
    grad.addColorStop(0, 'rgba(14,165,233,0.2)');
    grad.addColorStop(1, 'rgba(14,165,233,0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Línea principal (costo empresa)
    ctx.beginPath();
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth   = 2.5;
    ctx.lineJoin    = 'round';
    periodos.forEach((p, i) => {
      if (i === 0) ctx.moveTo(toX(i), toY(p.costoEmpresa));
      else ctx.lineTo(toX(i), toY(p.costoEmpresa));
    });
    ctx.stroke();

    // Línea neto
    ctx.beginPath();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth   = 1.5;
    ctx.setLineDash([5, 3]);
    periodos.forEach((p, i) => {
      if (i === 0) ctx.moveTo(toX(i), toY(p.neto));
      else ctx.lineTo(toX(i), toY(p.neto));
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Predicción
    if (data.financiero.prediccionProximoPeriodo > 0 && periodos.length > 1) {
      const lastX = toX(periodos.length - 1);
      const nextX = lastX + (w / (periodos.length - 1 || 1));
      const lastY = toY(periodos[periodos.length - 1].costoEmpresa);
      const nextY = toY(data.financiero.prediccionProximoPeriodo);
      ctx.beginPath();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth   = 2;
      ctx.setLineDash([6, 4]);
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(Math.min(nextX, W - pad.right), nextY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Puntos
    periodos.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(toX(i), toY(p.costoEmpresa), 4, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
    });

    // Etiquetas eje X
    ctx.fillStyle = '#64748b';
    ctx.font      = '10px system-ui';
    ctx.textAlign = 'center';
    periodos.forEach((p, i) => {
      if (periodos.length <= 12 || i % 2 === 0)
        ctx.fillText(p.descripcion.substring(0, 8), toX(i), pad.top + h + 18);
    });

    // Leyenda
    const leyenda = [
      { color: '#0ea5e9', label: 'Costo empresa', dash: false },
      { color: '#22c55e', label: 'Neto empleados', dash: true },
      { color: '#f59e0b', label: 'Predicción', dash: true },
    ];
    leyenda.forEach(({ color, label, dash }, i) => {
      const lx = pad.left + i * 160;
      const ly = pad.top + h + 40;
      ctx.strokeStyle = color;
      ctx.lineWidth   = 2;
      if (dash) ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 24, ly); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle   = '#374151';
      ctx.textAlign   = 'left';
      ctx.font        = '11px system-ui';
      ctx.fillText(label, lx + 30, ly + 4);
    });
  };

  const fmt   = (n) => `$${parseFloat(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtK  = (n) => { const v = parseFloat(n || 0); return v >= 1000000 ? `$${(v/1000000).toFixed(2)}M` : v >= 1000 ? `$${(v/1000).toFixed(1)}k` : fmt(v); };
  const pct   = (n) => `${parseFloat(n || 0).toFixed(1)}%`;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Modo directivo</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>Vista financiera ejecutiva — costos, tendencias y predicciones</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select value={ejercicio} onChange={e => { setEjercicio(parseInt(e.target.value)); cargar(null, parseInt(e.target.value)); }}
            style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0', fontSize: 13 }}>
            {[2023, 2024, 2025, 2026].map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select value={empresaId} onChange={e => { setEmpresaId(e.target.value); cargar(e.target.value); }}
            style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0', fontSize: 13, minWidth: 220 }}>
            <option value="">Seleccionar empresa...</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
          </select>
        </div>
      </div>

      {cargando && <p style={{ color: '#94a3b8', fontSize: 14, textAlign: 'center', padding: 40 }}>Calculando datos financieros...</p>}

      {data && (
        <>
          {/* Alertas directivas */}
          {data.alertasDirectivo.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              {data.alertasDirectivo.map((a, i) => (
                <div key={i} style={{
                  background: a.nivel === 'danger' ? '#fef2f2' : '#fffbeb',
                  border: `1px solid ${a.nivel === 'danger' ? '#fca5a5' : '#fde68a'}`,
                  borderRadius: 8, padding: '10px 16px', fontSize: 13,
                  color: a.nivel === 'danger' ? '#991b1b' : '#854d0e',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <span>{a.nivel === 'danger' ? '🚨' : '⚠️'} {a.mensaje}</span>
                  <span style={{ fontSize: 11, opacity: 0.7 }}>{a.accion}</span>
                </div>
              ))}
            </div>
          )}

          {/* KPIs principales */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Costo total ejercicio', valor: fmtK(data.financiero.costoTotal), sub: `${data.periodosCalculados} periodos`, color: '#1e293b', big: true },
              { label: 'Proyección anual',       valor: fmtK(data.financiero.proyeccionAnual), sub: 'Estimado año completo', color: '#7c3aed', big: true },
              { label: 'Predicción próx. periodo', valor: fmtK(data.financiero.prediccionProximoPeriodo), sub: data.financiero.tendencia >= 0 ? `↑ Tendencia +${fmt(data.financiero.tendencia)}` : `↓ Tendencia ${fmt(data.financiero.tendencia)}`, color: data.financiero.tendencia > 0 ? '#ef4444' : '#22c55e', big: true },
              { label: 'Eficiencia salarial',    valor: pct(data.financiero.eficiencia), sub: 'Neto / Gasto total', color: data.financiero.eficiencia >= 75 ? '#22c55e' : '#f59e0b', big: true },
            ].map(({ label, valor, sub, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 12, padding: '20px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderTop: `3px solid ${color}` }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color, marginBottom: 4 }}>{valor}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Segunda fila de KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Costo prom./periodo', valor: fmt(data.financiero.costoPromedioPeriodo), color: '#0ea5e9' },
              { label: 'Costo prom./empleado', valor: fmt(data.financiero.costoPromedioEmpleado), color: '#8b5cf6' },
              { label: 'Neto acumulado',       valor: fmtK(data.financiero.netoAcumulado), color: '#22c55e' },
              { label: 'ISR acumulado',         valor: fmtK(data.financiero.isrAcumulado), color: '#f59e0b' },
              { label: 'IMSS patronal acum.',  valor: fmtK(data.financiero.imssPatronalAcumulado), color: '#ef4444' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 14px', borderLeft: `3px solid ${color}` }}>
                <div style={{ fontSize: 10, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color }}>{valor}</div>
              </div>
            ))}
          </div>

          {/* Gráfica */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>Evolución del costo de nómina</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>Ejercicio {ejercicio} — {data.periodosCalculados} periodos calculados</div>
              </div>
            </div>
            <canvas ref={canvasRef} width={820} height={300} style={{ width: '100%', height: 300 }} />
          </div>

          {/* Tabla de periodos */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b', marginBottom: 16 }}>Detalle por periodo</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    {['Periodo', 'Empleados', 'Neto empleados', 'ISR', 'IMSS patronal', 'Costo empresa', 'Acumulado', 'Faltas', 'H.Extra'].map(h => (
                      <th key={h} style={{ padding: '10px 12px', fontSize: 11, fontWeight: 600, color: '#64748b', textAlign: h === 'Periodo' ? 'left' : 'right', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.periodos.map((p, i) => {
                    const prev     = i > 0 ? data.periodos[i - 1] : null;
                    const cambio   = prev && prev.costoEmpresa > 0
                      ? ((p.costoEmpresa - prev.costoEmpresa) / prev.costoEmpresa * 100).toFixed(1)
                      : null;
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                        <td style={{ padding: '10px 12px', fontSize: 13 }}>
                          <div style={{ fontWeight: 500 }}>{p.descripcion}</div>
                          <div style={{ fontSize: 10, color: '#94a3b8' }}>{p.estado}</div>
                        </td>
                        <td style={{ textAlign: 'right', fontSize: 12, padding: '10px 12px' }}>{p.empleados}</td>
                        <td style={{ textAlign: 'right', fontSize: 12, padding: '10px 12px', color: '#22c55e', fontWeight: 500 }}>{fmt(p.neto)}</td>
                        <td style={{ textAlign: 'right', fontSize: 12, padding: '10px 12px', color: '#f59e0b' }}>{fmt(p.isr)}</td>
                        <td style={{ textAlign: 'right', fontSize: 12, padding: '10px 12px', color: '#ef4444' }}>{fmt(p.imssPatronal)}</td>
                        <td style={{ textAlign: 'right', fontSize: 13, padding: '10px 12px', fontWeight: 700, color: '#0ea5e9' }}>
                          {fmt(p.costoEmpresa)}
                          {cambio && (
                            <span style={{ fontSize: 10, marginLeft: 6, color: parseFloat(cambio) > 0 ? '#ef4444' : '#22c55e' }}>
                              {parseFloat(cambio) > 0 ? '↑' : '↓'}{Math.abs(parseFloat(cambio))}%
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right', fontSize: 11, padding: '10px 12px', color: '#7c3aed' }}>{fmt(p.costoAcumulado)}</td>
                        <td style={{ textAlign: 'right', fontSize: 12, padding: '10px 12px', color: p.faltas > 0 ? '#ef4444' : '#94a3b8' }}>{p.faltas}</td>
                        <td style={{ textAlign: 'right', fontSize: 12, padding: '10px 12px', color: p.horasExtra > 0 ? '#f59e0b' : '#94a3b8' }}>{p.horasExtra}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#1e293b', fontWeight: 700 }}>
                    <td style={{ padding: '12px', fontSize: 13, color: '#fff' }}>TOTALES</td>
                    <td style={{ textAlign: 'right', padding: '12px', color: '#94a3b8', fontSize: 12 }}>{data.totalEmpleados}</td>
                    <td style={{ textAlign: 'right', padding: '12px', color: '#22c55e' }}>{fmtK(data.financiero.netoAcumulado)}</td>
                    <td style={{ textAlign: 'right', padding: '12px', color: '#f59e0b' }}>{fmtK(data.financiero.isrAcumulado)}</td>
                    <td style={{ textAlign: 'right', padding: '12px', color: '#ef4444' }}>{fmtK(data.financiero.imssPatronalAcumulado)}</td>
                    <td style={{ textAlign: 'right', padding: '12px', color: '#38bdf8', fontSize: 16 }}>{fmtK(data.financiero.costoTotal)}</td>
                    <td colSpan={3}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Predicción */}
          {data.financiero.prediccionProximoPeriodo > 0 && (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#854d0e', marginBottom: 8 }}>
                Predicción del próximo periodo
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#92400e' }}>Costo estimado</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#b45309' }}>{fmt(data.financiero.prediccionProximoPeriodo)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#92400e' }}>Tendencia por periodo</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: data.financiero.tendencia >= 0 ? '#ef4444' : '#22c55e' }}>
                    {data.financiero.tendencia >= 0 ? '+' : ''}{fmt(data.financiero.tendencia)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#92400e' }}>Proyección anual completa</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#b45309' }}>{fmtK(data.financiero.proyeccionAnual)}</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: '#92400e', marginTop: 12 }}>
                Basado en regresión lineal de {data.periodosCalculados} periodo(s) calculados.
                Mayor precisión con más periodos históricos.
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}