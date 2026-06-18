import { useState, useEffect, useRef } from 'react';
import { empresasService, suaService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import Button from '../components/Button';
import { Download, Calculator } from 'lucide-react';

const MESES = ['','Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

export default function SUA() {
  const [empresas, setEmpresas]       = useState([]);
  const [empresaId, setEmpresaId]     = useState('');
  const [mes, setMes]                 = useState(new Date().getMonth() + 1);
  const [anio, setAnio]               = useState(2025);
  const [cedula, setCedula]           = useState(null);
  const [comparativo, setComparativo] = useState(null);
  const [cargando, setCargando]       = useState(false);
  const [tab, setTab]                 = useState('cedula');
  const canvasRef = useRef(null);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (comparativo) setTimeout(dibujarGrafica, 100);
  }, [comparativo]);

  const cargar = async (id) => {
    setEmpresaId(id); setCedula(null); setComparativo(null);
    if (!id) return;
    setCargando(true);
    try {
      const [ced, comp] = await Promise.all([
        suaService.getCedula(id, mes, anio),
        suaService.getComparativo(id, anio)
      ]);
      setCedula(ced.data);
      setComparativo(comp.data);
    } catch {}
    setCargando(false);
  };

  const recalcular = async () => {
    if (!empresaId) return;
    setCargando(true);
    try {
      const ced = await suaService.getCedula(empresaId, mes, anio);
      setCedula(ced.data);
    } catch {}
    setCargando(false);
  };

  const descargar = async () => {
    const res = await suaService.descargarSUA(empresaId, mes, anio);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a   = document.createElement('a');
    a.href = url;
    a.download = `SUA_${mes}_${anio}.sua`;
    a.click();
  };

  const dibujarGrafica = () => {
    const canvas = canvasRef.current;
    if (!canvas || !comparativo) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const pad = { top: 20, right: 20, bottom: 50, left: 80 };
    const w = W - pad.left - pad.right;
    const h = H - pad.top - pad.bottom;
    ctx.clearRect(0, 0, W, H);

    const datos  = comparativo.meses;
    const maxVal = Math.max(...datos.map(m => m.totalCuotas)) * 1.2 || 1000;

    const toX = (i)   => pad.left + (i / (datos.length - 1)) * w;
    const toY = (val) => pad.top + h - (val / maxVal) * h;

    // Grid
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (i / 4) * h;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + w, y); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '11px system-ui'; ctx.textAlign = 'right';
      ctx.fillText(`$${((maxVal - (i / 4) * maxVal) / 1000).toFixed(1)}k`, pad.left - 8, y + 4);
    }

    // Área
    ctx.beginPath();
    ctx.moveTo(toX(0), pad.top + h);
    datos.forEach((d, i) => ctx.lineTo(toX(i), toY(d.totalCuotas)));
    ctx.lineTo(toX(datos.length - 1), pad.top + h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + h);
    grad.addColorStop(0, 'rgba(239,68,68,0.2)');
    grad.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = grad; ctx.fill();

    // Línea
    ctx.beginPath(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    datos.forEach((d, i) => { if (i === 0) ctx.moveTo(toX(i), toY(d.totalCuotas)); else ctx.lineTo(toX(i), toY(d.totalCuotas)); });
    ctx.stroke();

    // Puntos y etiquetas mes
    datos.forEach((d, i) => {
      ctx.beginPath(); ctx.arc(toX(i), toY(d.totalCuotas), 4, 0, Math.PI * 2);
      ctx.fillStyle = d.tieneDatos ? '#ef4444' : '#cbd5e1'; ctx.fill();
      ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(d.nombre, toX(i), pad.top + h + 18);
    });
  };

  const fmt = (n) => `$${parseFloat(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>IMSS — SUA y Cédula de autodeterminación</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Calcula cuotas IMSS, SAR e INFONAVIT. Genera el archivo SUA y la cédula mensual.
      </p>

      {/* Controles */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <FormGroup label="Empresa" style={{ flex: 2, marginBottom: 0 }}>
            <Select value={empresaId} onChange={e => cargar(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Mes" style={{ flex: 1, marginBottom: 0 }}>
            <Select value={mes} onChange={e => setMes(parseInt(e.target.value))}>
              {MESES.slice(1).map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Año" style={{ flex: 1, marginBottom: 0 }}>
            <Select value={anio} onChange={e => setAnio(parseInt(e.target.value))}>
              {[2023,2024,2025,2026].map(a => <option key={a} value={a}>{a}</option>)}
            </Select>
          </FormGroup>
          <Button variant="primary" icon={Calculator} onClick={recalcular} disabled={!empresaId || cargando}>
            {cargando ? 'Calculando...' : 'Calcular'}
          </Button>
        </div>
      </Card>

      {cedula && (
        <>
          {/* Alerta fecha límite */}
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 16px', marginBottom: 16, fontSize: 13, color: '#854d0e', display: 'flex', justifyContent: 'space-between' }}>
            <span>⚠️ Fecha límite de pago al IMSS: <strong>{cedula.fechaLimitePago}</strong></span>
            <span>UMA vigente: <strong>${cedula.uma}</strong> · Tope SBC: <strong>${cedula.topeSBC}</strong></span>
          </div>

          {/* KPIs principales */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Total a pagar IMSS',  valor: fmt(cedula.resumen.totalIMSS),      color: '#ef4444' },
              { label: 'Total SAR',            valor: fmt(cedula.resumen.totalSAR),        color: '#8b5cf6' },
              { label: 'Total INFONAVIT',      valor: fmt(cedula.resumen.totalInfonavit),  color: '#f59e0b' },
              { label: 'Cuota obrero total',   valor: fmt(cedula.resumen.totalObrero),     color: '#0ea5e9' },
              { label: 'Cuota patronal total', valor: fmt(cedula.resumen.totalPatronal),   color: '#22c55e' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                <div style={{ fontSize: 10, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 17, fontWeight: 700, color }}>{valor}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: '#f1f5f9', padding: 4, borderRadius: 8, width: 'fit-content' }}>
            {[
              { id: 'cedula',      label: 'Cédula SUA' },
              { id: 'empleados',   label: 'Por empleado' },
              { id: 'comparativo', label: 'Comparativo anual' },
              { id: 'conceptos',   label: 'Conceptos desglosados' },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: '7px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 500,
                background: tab === t.id ? '#fff' : 'transparent',
                color: tab === t.id ? '#1e293b' : '#64748b',
                boxShadow: tab === t.id ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
              }}>
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB: Cédula SUA */}
          {tab === 'cedula' && (
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
                    Cédula de Autodeterminación — {cedula.nombreMes} {cedula.anio}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                    {cedula.empresa} · RFC: {cedula.rfc} · {cedula.totalEmpleados} trabajadores
                  </div>
                </div>
                <Button variant="primary" icon={Download} onClick={descargar}>
                  Descargar archivo .SUA
                </Button>
              </div>

              {/* Tabla cédula estilo IMSS */}
              {[
                { titulo: 'IMSS', color: '#ef4444', items: cedula.conceptosSUA.imss },
                { titulo: 'SAR', color: '#8b5cf6', items: cedula.conceptosSUA.sar },
                { titulo: 'INFONAVIT', color: '#f59e0b', items: cedula.conceptosSUA.infonavit },
              ].map(grupo => (
                <div key={grupo.titulo} style={{ marginBottom: 16 }}>
                  <div style={{
                    background: grupo.color, color: '#fff',
                    padding: '6px 12px', borderRadius: '6px 6px 0 0',
                    fontSize: 12, fontWeight: 600
                  }}>
                    {grupo.titulo}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc' }}>
                        <th style={{ padding: '8px 12px', fontSize: 11, color: '#64748b', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>Concepto</th>
                        <th style={{ padding: '8px 12px', fontSize: 11, color: '#64748b', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>Clave</th>
                        <th style={{ padding: '8px 12px', fontSize: 11, color: '#64748b', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>Tipo</th>
                        <th style={{ padding: '8px 12px', fontSize: 11, color: '#64748b', textAlign: 'right', borderBottom: '1px solid #e2e8f0' }}>Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grupo.items.map((item, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px 12px', fontSize: 12 }}>{item.concepto}</td>
                          <td style={{ padding: '8px 12px', fontSize: 11, textAlign: 'center', fontFamily: 'monospace', color: '#64748b' }}>{item.clave}</td>
                          <td style={{ padding: '8px 12px', fontSize: 11, textAlign: 'center' }}>
                            <span style={{
                              padding: '2px 8px', borderRadius: 20, fontSize: 10,
                              background: item.tipo === 'obrero' ? '#eff6ff' : '#f0fdf4',
                              color: item.tipo === 'obrero' ? '#1d4ed8' : '#166534'
                            }}>
                              {item.tipo === 'obrero' ? 'Obrero' : 'Patronal'}
                            </span>
                          </td>
                          <td style={{ padding: '8px 12px', fontSize: 13, textAlign: 'right', fontWeight: 600, color: grupo.color }}>
                            {fmt(item.monto)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr style={{ background: `${grupo.color}10`, fontWeight: 700 }}>
                        <td colSpan={3} style={{ padding: '8px 12px', fontSize: 12, color: grupo.color }}>
                          Subtotal {grupo.titulo}
                        </td>
                        <td style={{ padding: '8px 12px', fontSize: 14, textAlign: 'right', color: grupo.color }}>
                          {fmt(grupo.items.reduce((s, i) => s + i.monto, 0))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ))}

              {/* Total general */}
              <div style={{ background: '#1e293b', borderRadius: 8, padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <div style={{ color: '#94a3b8', fontSize: 13 }}>
                  TOTAL A PAGAR — {cedula.nombreMes} {cedula.anio}
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#fff' }}>
                  {fmt(cedula.resumen.totalAPagar)}
                </div>
              </div>
              </Card>
          )}

          {/* TAB: Por empleado */}
          {tab === 'empleados' && (
            <Card title={`Cuotas por empleado — ${cedula.nombreMes} ${cedula.anio}`}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                    <th>Empleado</th>
                    <th>NSS</th>
                    <th style={{ textAlign: 'right' }}>SBC diario</th>
                    <th style={{ textAlign: 'right' }}>SBC mensual</th>
                    <th style={{ textAlign: 'center' }}>Días cot.</th>
                    <th style={{ textAlign: 'right' }}>Cuota obrero</th>
                    <th style={{ textAlign: 'right' }}>Cuota patronal</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cedula.empleados.map((emp, i) => (
                    <tr key={i}>
                      <td>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{emp.nombre}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace' }}>{emp.rfc}</div>
                      </td>
                      <td style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748b' }}>{emp.nss}</td>
                      <td style={{ textAlign: 'right', fontSize: 12 }}>${emp.sbc.toFixed(2)}</td>
                      <td style={{ textAlign: 'right', fontSize: 12 }}>${emp.sbcMensual.toFixed(2)}</td>
                      <td style={{ textAlign: 'center', fontSize: 12 }}>{emp.diasCotizados}</td>
                      <td style={{ textAlign: 'right', fontSize: 12, color: '#0ea5e9', fontWeight: 500 }}>${emp.cuotaObrero.toFixed(2)}</td>
                      <td style={{ textAlign: 'right', fontSize: 12, color: '#22c55e', fontWeight: 500 }}>${emp.cuotaPatronal.toFixed(2)}</td>
                      <td style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#ef4444' }}>${emp.totalCuotas.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                    <td colSpan={5}>TOTALES</td>
                    <td style={{ textAlign: 'right', color: '#0ea5e9' }}>{fmt(cedula.resumen.totalObrero)}</td>
                    <td style={{ textAlign: 'right', color: '#22c55e' }}>{fmt(cedula.resumen.totalPatronal)}</td>
                    <td style={{ textAlign: 'right', color: '#ef4444' }}>{fmt(cedula.resumen.totalAPagar)}</td>
                  </tr>
                </tfoot>
              </table>
              </div>

              {/* Detalle expandible del primer empleado como ejemplo */}
              <div style={{ marginTop: 16, background: '#f8fafc', borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>
                  Tasas de cotización vigentes 2025
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {[
                    { concepto: 'Enf. y Mat. Obrero',   tasa: '0.40%' },
                    { concepto: 'Inv. y Vida Obrero',    tasa: '0.625%' },
                    { concepto: 'Ces. y Vejez Obrero',   tasa: '1.125%' },
                    { concepto: 'OOMF Obrero',           tasa: '0.375%' },
                    { concepto: 'Enf. y Mat. Patronal',  tasa: '20.40%' },
                    { concepto: 'Inv. y Vida Patronal',  tasa: '1.75%' },
                    { concepto: 'Guarderías',            tasa: '1.00%' },
                    { concepto: 'Riesgo de Trabajo',     tasa: '1.00%' },
                    { concepto: 'Retiro SAR',            tasa: '2.00%' },
                    { concepto: 'Ces. y Vejez Patronal', tasa: '3.15%' },
                    { concepto: 'INFONAVIT',             tasa: '5.00%' },
                    { concepto: 'Tope SBC (25 UMAs)',    tasa: '$2,714.25/día' },
                  ].map(({ concepto, tasa }) => (
                    <div key={concepto} style={{ background: '#fff', borderRadius: 6, padding: '8px 10px' }}>
                      <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 2 }}>{concepto}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{tasa}</div>
                    </div>
                  ))}
                </div>
              </div>
              </Card>
          )}

          {/* TAB: Comparativo anual */}
          {tab === 'comparativo' && comparativo && (
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>Cuotas IMSS mensuales — {anio}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>Total anual estimado: {fmt(comparativo.totalAnual)}</div>
                </div>
              </div>
              <canvas ref={canvasRef} width={820} height={260} style={{ width: '100%', height: 260, marginBottom: 16 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
                {comparativo.meses.map((m, i) => (
                  <div key={i} style={{
                    background: m.tieneDatos ? '#fef2f2' : '#f8fafc',
                    borderRadius: 6, padding: '8px 10px', textAlign: 'center',
                    border: m.mes === mes ? '2px solid #ef4444' : '1px solid #e2e8f0'
                  }}>
                    <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 2 }}>{m.nombre}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: m.tieneDatos ? '#ef4444' : '#94a3b8' }}>
                      {m.tieneDatos ? `$${(m.totalCuotas / 1000).toFixed(1)}k` : '—'}
                    </div>
                  </div>
                ))}
              </div>
              </Card>
          )}

          {/* TAB: Conceptos */}
          {tab === 'conceptos' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {cedula.empleados.slice(0, 1).map((emp) => (
                <div key={emp.empleadoId}>
                  <Card title={`Cuotas obreras — ejemplo: ${emp.nombre}`}>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
                      SBC mensual: ${emp.sbcMensual.toFixed(2)} · {emp.diasCotizados} días cotizados
                    </div>
                    {Object.entries(emp.desglose.obrero).filter(([k]) => k !== 'total').map(([key, val]) => (
                      <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: 12, color: '#374151' }}>{key}</span>
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#0ea5e9' }}>{fmt(val)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 700 }}>
                      <span style={{ fontSize: 13 }}>Total obrero</span>
                      <span style={{ fontSize: 14, color: '#0ea5e9' }}>{fmt(emp.desglose.obrero.total)}</span>
                    </div>
                  </Card>

                  <Card style={{ marginTop: 16 }} title={`Cuotas patronales — ejemplo: ${emp.nombre}`}>
                    {Object.entries(emp.desglose.patronal).filter(([k]) => k !== 'total').map(([key, val]) => (
                      <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: 12, color: '#374151' }}>{key}</span>
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#22c55e' }}>{fmt(val)}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 700 }}>
                      <span style={{ fontSize: 13 }}>Total patronal</span>
                      <span style={{ fontSize: 14, color: '#22c55e' }}>{fmt(emp.desglose.patronal.total)}</span>
                    </div>
                  </Card>
                </div>
              ))}

              {/* Distribución visual */}
              <Card title="Distribución de cuotas">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'IMSS',      monto: cedula.resumen.totalIMSS,      color: '#ef4444', pct: cedula.resumen.totalAPagar > 0 ? cedula.resumen.totalIMSS / cedula.resumen.totalAPagar * 100 : 0 },
                    { label: 'SAR',       monto: cedula.resumen.totalSAR,        color: '#8b5cf6', pct: cedula.resumen.totalAPagar > 0 ? cedula.resumen.totalSAR / cedula.resumen.totalAPagar * 100 : 0 },
                    { label: 'INFONAVIT', monto: cedula.resumen.totalInfonavit,  color: '#f59e0b', pct: cedula.resumen.totalAPagar > 0 ? cedula.resumen.totalInfonavit / cedula.resumen.totalAPagar * 100 : 0 },
                  ].map(({ label, monto, color, pct }) => (
                    <div key={label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 500 }}>{label}</span>
                        <span style={{ fontSize: 12, color, fontWeight: 600 }}>{fmt(monto)} ({pct.toFixed(1)}%)</span>
                      </div>
                      <div style={{ background: '#f1f5f9', borderRadius: 20, height: 8 }}>
                        <div style={{ background: color, height: '100%', borderRadius: 20, width: `${pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 20, background: '#fef2f2', borderRadius: 8, padding: 14 }}>
                  <div style={{ fontSize: 11, color: '#991b1b', fontWeight: 600, marginBottom: 8 }}>Recordatorio de pagos</div>
                  <div style={{ fontSize: 12, color: '#7f1d1d', lineHeight: 1.7 }}>
                    • <strong>IMSS y SAR:</strong> día 17 del mes siguiente<br/>
                    • <strong>INFONAVIT:</strong> día 17 de enero, marzo, mayo, julio, septiembre y noviembre (bimestral)<br/>
                    • <strong>Multa por atraso:</strong> actualización + recargos del 1.13% mensual<br/>
                    • <strong>Archivo SUA:</strong> cargar en el portal IMSS antes de pagar
                  </div>
                </div>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}