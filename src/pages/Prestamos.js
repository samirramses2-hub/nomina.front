import { useState, useEffect } from 'react';
import { empresasService, empleadosService, periodosService, prestamosService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Plus, CheckCircle, FileText } from 'lucide-react';

const ESTADO_COLOR = {
  Activo:     { color: '#22c55e', bg: '#dcfce7' },
  Liquidado:  { color: '#0ea5e9', bg: '#e0f2fe' },
  Cancelado:  { color: '#ef4444', bg: '#fee2e2' },
  Suspendido: { color: '#f59e0b', bg: '#fef3c7' },
};

export default function Prestamos() {
  const [tab, setTab]               = useState('lista');
  const [empresas, setEmpresas]     = useState([]);
  const [empleados, setEmpleados]   = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [prestamos, setPrestamos]   = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [amortizacion, setAmortizacion] = useState(null);
  const [mensaje, setMensaje]       = useState(null);
  const [form, setForm]             = useState({
    empleadoId: '', montoTotal: '', numeroPagos: 12,
    tasaInteres: 0, fechaOtorgamiento: new Date().toISOString().split('T')[0],
    concepto: '', autorizador: ''
  });
  const [periodoDescuento, setPeriodoDescuento] = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPrestamos([]);
    if (!id) return;
    const [emps, pres, pers] = await Promise.all([
      empleadosService.getByEmpresa(id),
      prestamosService.getByEmpresa(id),
      periodosService.getByEmpresa(id)
    ]);
    setEmpleados(emps.data);
    setPrestamos(pres.data);
    setPeriodos(pers.data.filter(p => p.estado === 1));
  };

  const mostrarMensaje = (texto, tipo = 'success') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 4000);
  };

  const crear = async () => {
    try {
      const res = await prestamosService.crear({
        ...form,
        empleadoId:  parseInt(form.empleadoId),
        montoTotal:  parseFloat(form.montoTotal),
        numeroPagos: parseInt(form.numeroPagos),
        tasaInteres: parseFloat(form.tasaInteres)
      });
      mostrarMensaje(`Préstamo creado. Pago quincenal: $${res.data.pagoQuincenal.toFixed(2)}`, 'success');
      setTab('lista');
      const res2 = await prestamosService.getByEmpresa(empresaId);
      setPrestamos(res2.data);
    } catch (e) { mostrarMensaje(e.response?.data || 'Error', 'error'); }
  };

  const verAmortizacion = async (prestamo) => {
    const res = await prestamosService.getAmortizacion(prestamo.id);
    setAmortizacion(res.data);
    setTab('amortizacion');
  };

  const aplicarDescuentos = async () => {
    if (!periodoDescuento) return;
    try {
      const res = await prestamosService.aplicarDescuentos(periodoDescuento);
      mostrarMensaje(res.data.mensaje, 'success');
      const res2 = await prestamosService.getByEmpresa(empresaId);
      setPrestamos(res2.data);
    } catch (e) { mostrarMensaje('Error al aplicar descuentos', 'error'); }
  };

  const pagoQ = form.montoTotal && form.numeroPagos
    ? (parseFloat(form.montoTotal) / parseInt(form.numeroPagos)).toFixed(2)
    : '0.00';

  const fmt = (n) => `$${parseFloat(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Préstamos a empleados</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Registra préstamos y descuéntalos automáticamente en cada periodo de nómina.
      </p>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'flex-end' }}>
        <div style={{ flex: 1, maxWidth: 360 }}>
          <FormGroup label="Empresa">
            <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
        </div>
        {empresaId && (
          <Button variant="primary" icon={Plus} onClick={() => setTab('nuevo')} style={{ marginBottom: 16 }}>
            Nuevo préstamo
          </Button>
        )}
      </div>

      {mensaje && (
        <Alert type={mensaje.tipo} style={{ marginBottom: 20 }}>{mensaje.texto}</Alert>
      )}

      {empresaId && (
        <>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: '#f1f5f9', padding: 4, borderRadius: 8, width: 'fit-content' }}>
            {[
              { id: 'lista',         label: 'Préstamos' },
              { id: 'nuevo',         label: 'Nuevo préstamo' },
              { id: 'amortizacion',  label: 'Tabla de amortización' },
              { id: 'descuentos',    label: 'Aplicar en nómina' },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: '8px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
                background: tab === t.id ? '#fff' : 'transparent',
                color: tab === t.id ? '#0f172a' : '#64748b',
                boxShadow: tab === t.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}>{t.label}</button>
            ))}
          </div>

          {/* Lista */}
          {tab === 'lista' && (
            <>
              {/* Resumen */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                {[
                  { label: 'Total préstamos', valor: prestamos.length, color: '#0ea5e9' },
                  { label: 'Activos', valor: prestamos.filter(p => p.estado === 'Activo').length, color: '#22c55e' },
                  { label: 'Total prestado', valor: fmt(prestamos.reduce((s, p) => s + p.montoTotal, 0)), color: '#7c3aed' },
                  { label: 'Saldo pendiente', valor: fmt(prestamos.filter(p => p.estado === 'Activo').reduce((s, p) => s + p.montoRestante, 0)), color: '#ef4444' },
                ].map(({ label, valor, color }) => (
                  <div key={label} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color }}>{valor}</div>
                  </div>
                ))}
              </div>

              <Card title="Préstamos registrados">
                {prestamos.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: 14, textAlign: 'center', padding: 32 }}>
                    Sin préstamos registrados. Crea uno nuevo para comenzar.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {prestamos.map((p, i) => {
                      const cfg = ESTADO_COLOR[p.estado] || ESTADO_COLOR.Activo;
                      return (
                        <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
                          <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 16 }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                                <span style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>{p.empleado}</span>
                                <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 10px', borderRadius: 20, background: cfg.bg, color: cfg.color }}>
                                  {p.estado}
                                </span>
                              </div>
                              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>
                                {p.concepto} · Otorgado: {p.fechaOtorgamiento}
                                {p.autorizador && ` · Autorizador: ${p.autorizador}`}
                              </div>
                              <div style={{ display: 'flex', gap: 24, fontSize: 13, flexWrap: 'wrap' }}>
                                <span>Monto: <strong style={{ color: '#7c3aed' }}>{fmt(p.montoTotal)}</strong></span>
                                <span>Pago quincenal: <strong style={{ color: '#0ea5e9' }}>{fmt(p.pagoQuincenal)}</strong></span>
                                <span>Saldo: <strong style={{ color: '#ef4444' }}>{fmt(p.montoRestante)}</strong></span>
                                <span>Pagos: <strong>{p.pagosRealizados}/{p.numeroPagos}</strong></span>
                              </div>
                              <div style={{ marginTop: 12, background: '#f1f5f9', borderRadius: 20, height: 6, overflow: 'hidden' }}>
                                <div style={{ background: cfg.color, height: '100%', width: `${p.porcentajePagado}%`, borderRadius: 20 }} />
                              </div>
                              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
                                {p.porcentajePagado}% pagado — {fmt(p.totalPagado)} de {fmt(p.montoTotal)}
                              </div>
                            </div>
                            <Button variant="secondary" icon={FileText} onClick={() => verAmortizacion(p)} style={{ alignSelf: 'flex-start' }}>
                              Ver tabla
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </>
          )}

          {/* Nuevo préstamo */}
          {tab === 'nuevo' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
              <Card title="Registrar nuevo préstamo">
                <div className="form-grid">
                  <FormGroup label="Empleado">
                    <Select value={form.empleadoId} onChange={e => setForm(p => ({ ...p, empleadoId: e.target.value }))}>
                      <option value="">Seleccionar...</option>
                      {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno}</option>)}
                    </Select>
                  </FormGroup>
                  <FormGroup label="Concepto">
                    <Input value={form.concepto} onChange={e => setForm(p => ({ ...p, concepto: e.target.value }))} placeholder="Ej: Préstamo personal, Emergencia médica" />
                  </FormGroup>
                  <FormGroup label="Monto total ($)">
                    <Input type="number" value={form.montoTotal} onChange={e => setForm(p => ({ ...p, montoTotal: e.target.value }))} placeholder="5000.00" />
                  </FormGroup>
                  <FormGroup label="Número de pagos (quincenas)">
                    <Input type="number" value={form.numeroPagos} onChange={e => setForm(p => ({ ...p, numeroPagos: e.target.value }))} min={1} max={48} />
                  </FormGroup>
                  <FormGroup label="Tasa de interés anual (% — 0 = sin interés)">
                    <Input type="number" value={form.tasaInteres} onChange={e => setForm(p => ({ ...p, tasaInteres: e.target.value }))} min={0} max={100} step={0.5} />
                  </FormGroup>
                  <FormGroup label="Fecha de otorgamiento">
                    <Input type="date" value={form.fechaOtorgamiento} onChange={e => setForm(p => ({ ...p, fechaOtorgamiento: e.target.value }))} />
                  </FormGroup>
                  <div style={{ gridColumn: 'span 2' }}>
                    <FormGroup label="Autorizador">
                      <Input value={form.autorizador} onChange={e => setForm(p => ({ ...p, autorizador: e.target.value }))} placeholder="Nombre del gerente o director que autorizó" />
                    </FormGroup>
                  </div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Button variant="primary" icon={Plus} onClick={crear} disabled={!form.empleadoId || !form.montoTotal}>
                    Registrar préstamo
                  </Button>
                </div>
              </Card>

              {/* Preview */}
              <Card title="Vista previa">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Monto total',      valor: fmt(form.montoTotal || 0) },
                    { label: 'Número de pagos',  valor: `${form.numeroPagos} quincenas` },
                    { label: 'Tasa de interés',  valor: `${form.tasaInteres}% anual` },
                    { label: 'Pago quincenal',   valor: fmt(pagoQ), grande: true },
                    { label: 'Total a pagar',    valor: fmt((parseFloat(pagoQ) * parseInt(form.numeroPagos) || 0)) },
                    { label: 'Total intereses',  valor: fmt(Math.max(0, parseFloat(pagoQ) * parseInt(form.numeroPagos) - parseFloat(form.montoTotal || 0))) },
                    { label: 'Duración',         valor: `${Math.round(form.numeroPagos / 2)} meses aprox.` },
                  ].map(({ label, valor, grande }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ fontSize: 13, color: '#64748b' }}>{label}</span>
                      <span style={{ fontSize: grande ? 20 : 14, fontWeight: grande ? 700 : 500, color: grande ? '#7c3aed' : '#1e293b' }}>{valor}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 20, background: '#f0fdf4', borderRadius: 8, padding: 14, fontSize: 13, color: '#166534', lineHeight: 1.5 }}>
                  El pago quincenal se descontará automáticamente de la nómina del empleado en cada periodo.
                </div>
              </Card>
            </div>
          )}

          {/* Amortización */}
          {tab === 'amortizacion' && amortizacion && (
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#1e293b' }}>Tabla de amortización — {amortizacion.prestamo.empleado}</h2>
                  <div style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>
                    {amortizacion.prestamo.concepto} · Monto: {fmt(amortizacion.prestamo.montoTotal)} · 
                    Pago quincenal: {fmt(amortizacion.prestamo.pagoQuincenal)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ textAlign: 'center', background: '#f0fdf4', borderRadius: 10, padding: '10px 20px', border: '1px solid #bbf7d0' }}>
                    <div style={{ fontWeight: 700, color: '#16a34a', fontSize: 18 }}>{amortizacion.prestamo.pagosRealizados}</div>
                    <div style={{ color: '#166534', fontSize: 12 }}>Pagos realizados</div>
                  </div>
                  <div style={{ textAlign: 'center', background: '#fef2f2', borderRadius: 10, padding: '10px 20px', border: '1px solid #fecaca' }}>
                    <div style={{ fontWeight: 700, color: '#dc2626', fontSize: 18 }}>{fmt(amortizacion.prestamo.montoRestante)}</div>
                    <div style={{ color: '#991b1b', fontSize: 12 }}>Saldo restante</div>
                  </div>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                      <th style={{ padding: '12px 8px', textAlign: 'center' }}>#</th>
                      <th style={{ padding: '12px 8px', textAlign: 'left' }}>Fecha estimada</th>
                      <th style={{ padding: '12px 8px', textAlign: 'right' }}>Pago</th>
                      <th style={{ padding: '12px 8px', textAlign: 'right' }}>Capital</th>
                      <th style={{ padding: '12px 8px', textAlign: 'right' }}>Interés</th>
                      <th style={{ padding: '12px 8px', textAlign: 'right' }}>Saldo</th>
                      <th style={{ padding: '12px 8px', textAlign: 'center' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {amortizacion.tabla.map((fila, i) => {
                      const realizado = amortizacion.pagosRealizados.find(p => p.numeroPago === fila.numero);
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', background: realizado ? '#f8fafc' : 'transparent' }}>
                          <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 13, color: '#94a3b8', fontWeight: 600 }}>{fila.numero}</td>
                          <td style={{ padding: '12px 8px', fontSize: 13, color: '#475569' }}>{fila.fecha}</td>
                          <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 500 }}>{fmt(fila.pago)}</td>
                          <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, color: '#0ea5e9' }}>{fmt(fila.capital)}</td>
                          <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, color: '#f59e0b' }}>{fmt(fila.interes)}</td>
                          <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 14, fontWeight: 600, color: fila.saldo === 0 ? '#22c55e' : '#1e293b' }}>
                            {fmt(fila.saldo)}
                          </td>
                          <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                            {realizado ? (
                              <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, background: '#dcfce7', color: '#166534', fontWeight: 500 }}>Pagado</span>
                            ) : (
                              <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, background: '#f1f5f9', color: '#64748b', fontWeight: 500 }}>Pendiente</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: '#1e293b', fontWeight: 700 }}>
                      <td colSpan={2} style={{ padding: '14px 12px', color: '#fff', fontSize: 14 }}>TOTALES</td>
                      <td style={{ textAlign: 'right', color: '#38bdf8', padding: '14px 12px' }}>{fmt(amortizacion.tabla.reduce((s, f) => s + f.pago, 0))}</td>
                      <td style={{ textAlign: 'right', color: '#22c55e', padding: '14px 12px' }}>{fmt(amortizacion.prestamo.montoTotal)}</td>
                      <td style={{ textAlign: 'right', color: '#f59e0b', padding: '14px 12px' }}>{fmt(amortizacion.prestamo.totalIntereses)}</td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          )}

          {/* Aplicar en nómina */}
          {tab === 'descuentos' && (
            <Card title="Aplicar descuentos de préstamos en nómina">
              <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 1.6, maxWidth: 800 }}>
                Este proceso descuenta automáticamente el pago quincenal de cada préstamo activo
                y lo registra como incidencia en la nómina del periodo seleccionado.
              </p>

              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: 20, marginBottom: 24, maxWidth: 600 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#166534', marginBottom: 12 }}>
                  Préstamos activos que se descontarán:
                </div>
                {prestamos.filter(p => p.estado === 'Activo').map((p, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#15803d', padding: '6px 0', borderBottom: '1px dashed #bbf7d0' }}>
                    <span>{p.empleado}</span>
                    <span style={{ fontWeight: 600 }}>{fmt(p.pagoQuincenal)} ({p.pagosRealizados + 1}/{p.numeroPagos})</span>
                  </div>
                ))}
                {prestamos.filter(p => p.estado === 'Activo').length === 0 && (
                  <span style={{ fontSize: 13, color: '#64748b' }}>Sin préstamos activos en esta empresa.</span>
                )}
              </div>

              <div style={{ maxWidth: 400, marginBottom: 24 }}>
                <FormGroup label="Seleccionar periodo de nómina">
                  <Select value={periodoDescuento} onChange={e => setPeriodoDescuento(e.target.value)}>
                    <option value="">Seleccionar periodo activo...</option>
                    {periodos.map(p => <option key={p.id} value={p.id}>{new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')}</option>)}
                  </Select>
                </FormGroup>
              </div>

              <Button
                variant="primary"
                icon={CheckCircle}
                onClick={aplicarDescuentos}
                disabled={!periodoDescuento || prestamos.filter(p => p.estado === 'Activo').length === 0}
              >
                Aplicar descuentos automáticamente
              </Button>
            </Card>
          )}
        </>
      )}
    </div>
  );
}