import { useState, useEffect, useRef } from 'react';
import { empresasService, empleadosService, periodosService, departamentosService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Save, Trash2, Edit2, Network, Users, FileBarChart } from 'lucide-react';

const COLORES = ['#0ea5e9','#22c55e','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899','#84cc16'];

export default function Departamentos() {
  const [tab, setTab]               = useState('lista');
  const [empresas, setEmpresas]     = useState([]);
  const [empleados, setEmpleados]   = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [deptos, setDeptos]         = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [periodoId, setPeriodoId]   = useState('');
  const [costo, setCosto]           = useState(null);
  const [organigrama, setOrganigrama] = useState(null);
  const [mensaje, setMensaje]       = useState(null);
  const [form, setForm]             = useState({ nombre: '', descripcion: '', codigoDepartamento: '', jefeId: '', departamentoPadreId: '' });
  const [asignForm, setAsignForm]   = useState({ deptoId: '', empleadoId: '', puesto: '' });
  const [editando, setEditando]     = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (costo) setTimeout(dibujarGrafica, 100);
  }, [costo]);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setDeptos([]); setCosto(null); setOrganigrama(null);
    if (!id) return;
    const [emps, deps, pers] = await Promise.all([
      empleadosService.getByEmpresa(id),
      departamentosService.getByEmpresa(id),
      periodosService.getByEmpresa(id)
    ]);
    setEmpleados(emps.data);
    setDeptos(deps.data);
    setPeriodos(pers.data);
  };

  const mostrarMensaje = (texto, tipo = 'exito') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 4000);
  };

  const guardarDepto = async () => {
    const datos = { ...form, empresaId: parseInt(empresaId), jefeId: form.jefeId ? parseInt(form.jefeId) : null, departamentoPadreId: form.departamentoPadreId ? parseInt(form.departamentoPadreId) : null };
    if (editando) await departamentosService.actualizar(editando, datos);
    else await departamentosService.crear(datos);
    mostrarMensaje(editando ? 'Departamento actualizado.' : 'Departamento creado.');
    setForm({ nombre: '', descripcion: '', codigoDepartamento: '', jefeId: '', departamentoPadreId: '' });
    setEditando(null);
    const res = await departamentosService.getByEmpresa(empresaId);
    setDeptos(res.data);
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este departamento?')) return;
    await departamentosService.eliminar(id);
    mostrarMensaje('Departamento eliminado.');
    const res = await departamentosService.getByEmpresa(empresaId);
    setDeptos(res.data);
  };

  const asignar = async () => {
    await departamentosService.asignarEmpleado(parseInt(asignForm.deptoId), {
      empleadoId: parseInt(asignForm.empleadoId),
      puesto: asignForm.puesto || null
    });
    mostrarMensaje('Empleado asignado correctamente.');
    const [emps, deps] = await Promise.all([empleadosService.getByEmpresa(empresaId), departamentosService.getByEmpresa(empresaId)]);
    setEmpleados(emps.data); setDeptos(deps.data);
    setAsignForm({ deptoId: '', empleadoId: '', puesto: '' });
  };

  const cargarCosto = async () => {
    if (!periodoId) return;
    const res = await departamentosService.costo(empresaId, periodoId);
    setCosto(res.data);
  };

  const cargarOrganigrama = async () => {
    const res = await departamentosService.organigrama(empresaId);
    setOrganigrama(res.data);
    setTab('organigrama');
  };

  const dibujarGrafica = () => {
    const canvas = canvasRef.current;
    if (!canvas || !costo) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const datos = costo.departamentos.filter(d => d.costoTotal > 0);
    if (!datos.length) return;

    const maxVal = Math.max(...datos.map(d => d.costoTotal)) * 1.15;
    const pad    = { top: 20, right: 20, bottom: 60, left: 80 };
    const w      = W - pad.left - pad.right;
    const h      = H - pad.top - pad.bottom;
    const bw     = Math.min(60, w / datos.length - 10);

    // Grid
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (i / 4) * h;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + w, y); ctx.stroke();
      const val = maxVal - (i / 4) * maxVal;
      ctx.fillStyle = '#94a3b8'; ctx.font = '10px system-ui'; ctx.textAlign = 'right';
      ctx.fillText(`$${(val / 1000).toFixed(0)}k`, pad.left - 6, y + 4);
    }

    datos.forEach((d, i) => {
      const x      = pad.left + (i / datos.length) * w + (w / datos.length - bw) / 2;
      const barH   = (d.costoTotal / maxVal) * h;
      const y      = pad.top + h - barH;
      const color  = COLORES[i % COLORES.length];

      // Barra costo
      ctx.fillStyle = color + 'cc';
      ctx.beginPath();
      ctx.roundRect(x, y, bw * 0.6, barH, [4, 4, 0, 0]);
      ctx.fill();

      // Barra neto
      const netoH = (d.netoTotal / maxVal) * h;
      ctx.fillStyle = color + '44';
      ctx.beginPath();
      ctx.roundRect(x + bw * 0.6, pad.top + h - netoH, bw * 0.4, netoH, [4, 4, 0, 0]);
      ctx.fill();

      // Etiqueta
      ctx.fillStyle = '#64748b'; ctx.font = '9px system-ui'; ctx.textAlign = 'center';
      const label = d.nombre.length > 10 ? d.nombre.substring(0, 10) + '…' : d.nombre;
      ctx.fillText(label, x + bw / 2, pad.top + h + 14);
      ctx.fillStyle = color; ctx.font = 'bold 9px system-ui';
      ctx.fillText(`$${(d.costoTotal / 1000).toFixed(1)}k`, x + bw / 2, y - 4);
    });
  };

  const fmt = (n) => `$${parseFloat(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const RenderNodo = ({ nodo, nivel = 0 }) => (
    <div style={{ marginLeft: nivel * 24, marginBottom: 8 }}>
      <div style={{
        background: '#fff', border: `2px solid ${COLORES[nivel % COLORES.length]}`,
        borderRadius: 10, padding: '10px 14px', display: 'inline-block', minWidth: 200,
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{nodo.nombre}</div>
        {nodo.codigo && <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace' }}>{nodo.codigo}</div>}
        {nodo.jefe && <div style={{ fontSize: 11, color: '#0ea5e9', marginTop: 2 }}>👤 {nodo.jefe}</div>}
        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{nodo.totalEmpleados} empleado(s)</div>
      </div>
      {nodo.empleados?.length > 0 && (
        <div style={{ marginLeft: 24, marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {nodo.empleados.map((emp, i) => (
            <div key={i} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 10px', fontSize: 11, color: '#374151' }}>
              {emp.nombre}{emp.puesto && <span style={{ color: '#94a3b8' }}> · {emp.puesto}</span>}
            </div>
          ))}
        </div>
      )}
      {nodo.subdepartamentos?.map((sub, i) => (
        <RenderNodo key={i} nodo={sub} nivel={nivel + 1} />
      ))}
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Departamentos y Organigrama</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Organiza a los empleados por área funcional y visualiza la distribución del costo de nómina por departamento.
      </p>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <FormGroup label="Seleccionar Empresa" style={{ flex: 1, minWidth: 260, marginBottom: 0 }}>
            <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar empresa...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          {empresaId && (
            <Button variant="secondary" icon={Network} onClick={cargarOrganigrama} style={{ minWidth: 180 }}>
              Ver Organigrama Global
            </Button>
          )}
        </div>
      </Card>

      {mensaje && (
        <Alert type={mensaje.tipo === 'exito' ? 'success' : 'error'}>
          {mensaje.texto}
        </Alert>
      )}

      {empresaId && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, background: '#f1f5f9', padding: 6, borderRadius: 12, width: 'fit-content' }}>
            {[
              { id: 'lista',       label: 'Departamentos', icon: Users },
              { id: 'asignar',     label: 'Asignar Empleados', icon: Edit2 },
              { id: 'costo',       label: 'Costo por Depto.', icon: FileBarChart },
              { id: 'organigrama', label: 'Organigrama', icon: Network },
            ].map(t => {
              const Icono = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} style={{
                  padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
                  background: tab === t.id ? '#fff' : 'transparent',
                  color: tab === t.id ? '#0f172a' : '#64748b',
                  boxShadow: tab === t.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <Icono size={16} /> {t.label}
                </button>
              );
            })}
          </div>

          {/* Lista */}
          {tab === 'lista' && (
            <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 20, alignItems: 'start' }}>
              <Card title={editando ? 'Editar departamento' : 'Nuevo departamento'}>
                <FormGroup label="Nombre" style={{ marginBottom: 10 }}>
                  <Input value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} placeholder="Ej: Ventas, Contabilidad" />
                </FormGroup>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                  <FormGroup label="Código" style={{ marginBottom: 0 }}>
                    <Input value={form.codigoDepartamento} onChange={e => setForm(p => ({ ...p, codigoDepartamento: e.target.value }))} placeholder="VEN, CONT" />
                  </FormGroup>
                  <FormGroup label="Jefe del depto." style={{ marginBottom: 0 }}>
                    <Select value={form.jefeId} onChange={e => setForm(p => ({ ...p, jefeId: e.target.value }))}>
                      <option value="">Sin jefe</option>
                      {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno}</option>)}
                    </Select>
                  </FormGroup>
                </div>
                <FormGroup label="Departamento padre (opcional)" style={{ marginBottom: 10 }}>
                  <Select value={form.departamentoPadreId} onChange={e => setForm(p => ({ ...p, departamentoPadreId: e.target.value }))}>
                    <option value="">Ninguno (nivel raíz)</option>
                    {deptos.filter(d => d.id !== editando).map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                  </Select>
                </FormGroup>
                <FormGroup label="Descripción" style={{ marginBottom: 16 }}>
                  <Input value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} placeholder="Descripción del área" />
                </FormGroup>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="primary" icon={Save} onClick={guardarDepto} disabled={!form.nombre} style={{ flex: 1 }}>
                    {editando ? 'Actualizar' : 'Crear departamento'}
                  </Button>
                  {editando && (
                    <Button variant="secondary" onClick={() => { setEditando(null); setForm({ nombre: '', descripcion: '', codigoDepartamento: '', jefeId: '', departamentoPadreId: '' }); }}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </Card>

              <Card title={`Departamentos — ${deptos.length}`}>
                {deptos.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1' }}>
                    <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>Sin departamentos creados. Comienza creando el primero.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {deptos.map((d, i) => (
                      <div key={i} style={{ 
                        background: 'linear-gradient(to right, #ffffff, #f8fafc)',
                        border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 20px', 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                        borderLeft: `6px solid ${COLORES[i % COLORES.length]}`,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                      }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                            <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{d.nombre}</span>
                            {d.codigoDepartamento && <span style={{ fontSize: 11, fontFamily: 'monospace', background: '#e2e8f0', padding: '2px 8px', borderRadius: 6, color: '#475569', fontWeight: 600 }}>{d.codigoDepartamento}</span>}
                          </div>
                          {d.descripcion && <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{d.descripcion}</div>}
                          <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 16 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Users size={14} /> {d.totalEmpleados} empleado(s)</span>
                            {d.jefe && <span>👤 Jefe: <strong>{d.jefe}</strong></span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Button variant="secondary" icon={Edit2} onClick={() => { setEditando(d.id); setForm({ nombre: d.nombre, descripcion: d.descripcion || '', codigoDepartamento: d.codigoDepartamento || '', jefeId: d.jefeId?.toString() || '', departamentoPadreId: d.departamentoPadreId?.toString() || '' }); }} style={{ padding: '6px 12px', fontSize: 12 }}>Editar</Button>
                          <Button variant="danger" icon={Trash2} onClick={() => eliminar(d.id)} style={{ padding: '6px 12px', fontSize: 12 }}>Eliminar</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Asignar empleados */}
          {tab === 'asignar' && (
            <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 20, alignItems: 'start' }}>
              <Card title="Asignar empleado a departamento">
                <FormGroup label="Departamento" style={{ marginBottom: 10 }}>
                  <Select value={asignForm.deptoId} onChange={e => setAsignForm(p => ({ ...p, deptoId: e.target.value }))}>
                    <option value="">Seleccionar...</option>
                    {deptos.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                  </Select>
                </FormGroup>
                <FormGroup label="Empleado" style={{ marginBottom: 10 }}>
                  <Select value={asignForm.empleadoId} onChange={e => setAsignForm(p => ({ ...p, empleadoId: e.target.value }))}>
                    <option value="">Seleccionar...</option>
                    {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno} {e.departamentoId ? `(${deptos.find(d => d.id === e.departamentoId)?.nombre || 'otro depto.'})` : '(sin depto.)'}</option>)}
                  </Select>
                </FormGroup>
                <FormGroup label="Puesto" style={{ marginBottom: 16 }}>
                  <Input value={asignForm.puesto} onChange={e => setAsignForm(p => ({ ...p, puesto: e.target.value }))} placeholder="Ej: Gerente, Analista, Auxiliar" />
                </FormGroup>
                <Button variant="primary" icon={Users} onClick={asignar} disabled={!asignForm.deptoId || !asignForm.empleadoId} style={{ width: '100%' }}>
                  Asignar empleado
                </Button>
              </Card>

              <Card title="Empleados por departamento">
                {deptos.map((d, i) => {
                  const empsDepto = empleados.filter(e => e.departamentoId === d.id);
                  if (!empsDepto.length) return null;
                  return (
                    <div key={i} style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: COLORES[i % COLORES.length], marginBottom: 6 }}>
                        {d.nombre} ({empsDepto.length})
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {empsDepto.map((emp, j) => (
                          <div key={j} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '5px 10px', fontSize: 12 }}>
                            {emp.nombre} {emp.apellidoPaterno}
                            {emp.puesto && <span style={{ color: '#94a3b8', marginLeft: 4 }}>· {emp.puesto}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {empleados.filter(e => !e.departamentoId).length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
                      Sin departamento ({empleados.filter(e => !e.departamentoId).length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {empleados.filter(e => !e.departamentoId).map((emp, j) => (
                        <div key={j} style={{ background: '#f8fafc', border: '1px dashed #e2e8f0', borderRadius: 6, padding: '5px 10px', fontSize: 12, color: '#94a3b8' }}>
                          {emp.nombre} {emp.apellidoPaterno}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Costo por departamento */}
          {tab === 'costo' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                  <FormGroup label="Periodo" style={{ flex: 1, maxWidth: 400, marginBottom: 0 }}>
                    <Select value={periodoId} onChange={e => setPeriodoId(e.target.value)}>
                      <option value="">Seleccionar...</option>
                      {periodos.map(p => <option key={p.id} value={p.id}>{new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')}</option>)}
                    </Select>
                  </FormGroup>
                  <Button variant="primary" icon={FileBarChart} onClick={cargarCosto} disabled={!periodoId}>Calcular costo</Button>
                </div>
              </Card>

              {costo && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                    {[
                      { label: 'Costo total',      valor: fmt(costo.totalGeneral),  color: '#7c3aed' },
                      { label: 'Total empleados',   valor: costo.totalEmpleados,     color: '#0ea5e9' },
                      { label: 'Departamentos',     valor: costo.departamentos.length, color: '#22c55e' },
                    ].map(({ label, valor, color }) => (
                      <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color }}>{valor}</div>
                      </div>
                    ))}
                  </div>

                  <Card title="Distribución de costo por departamento">
                    <canvas ref={canvasRef} width={820} height={260} style={{ width: '100%', height: 260, marginBottom: 16 }} />
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                      {costo.departamentos.map((d, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748b' }}>
                          <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORES[i % COLORES.length] }} />
                          {d.nombre} ({d.porcentaje}%)
                        </div>
                      ))}
                    </div>
                    <table>
                      <thead>
                        <tr>
                          <th>Departamento</th>
                          <th style={{ textAlign: 'center' }}>Empleados</th>
                          <th style={{ textAlign: 'right' }}>Neto</th>
                          <th style={{ textAlign: 'right' }}>ISR</th>
                          <th style={{ textAlign: 'right' }}>IMSS Patr.</th>
                          <th style={{ textAlign: 'right' }}>Costo total</th>
                          <th style={{ textAlign: 'center' }}>% del total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {costo.departamentos.map((d, i) => (
                          <tr key={i}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORES[i % COLORES.length], flexShrink: 0 }} />
                                <span style={{ fontSize: 13, fontWeight: 500 }}>{d.nombre}</span>
                                {d.codigo && <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#94a3b8' }}>{d.codigo}</span>}
                              </div>
                            </td>
                            <td style={{ textAlign: 'center', fontSize: 12 }}>{d.empleados}</td>
                            <td style={{ textAlign: 'right', fontSize: 12, color: '#22c55e', fontWeight: 500 }}>{fmt(d.netoTotal)}</td>
                            <td style={{ textAlign: 'right', fontSize: 12, color: '#f59e0b' }}>{fmt(d.isrTotal)}</td>
                            <td style={{ textAlign: 'right', fontSize: 12, color: '#ef4444' }}>{fmt(d.imssPatronal)}</td>
                            <td style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#7c3aed' }}>{fmt(d.costoTotal)}</td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                                <div style={{ background: '#f1f5f9', borderRadius: 20, height: 6, width: 60, overflow: 'hidden' }}>
                                  <div style={{ background: COLORES[i % COLORES.length], height: '100%', width: `${d.porcentaje}%` }} />
                                </div>
                                <span style={{ fontSize: 11, color: '#64748b' }}>{d.porcentaje}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                          <td>TOTAL</td>
                          <td style={{ textAlign: 'center' }}>{costo.totalEmpleados}</td>
                          <td colSpan={3}></td>
                          <td style={{ textAlign: 'right', color: '#7c3aed' }}>{fmt(costo.totalGeneral)}</td>
                          <td style={{ textAlign: 'center' }}>100%</td>
                        </tr>
                      </tfoot>
                    </table>
                  </Card>
                </>
              )}
            </div>
          )}

          {/* Organigrama */}
          {tab === 'organigrama' && organigrama && (
            <Card title="Organigrama de la empresa">
              <div style={{ overflowX: 'auto', paddingBottom: 16 }}>
                {organigrama.organigrama.map((nodo, i) => (
                  <RenderNodo key={i} nodo={nodo} nivel={0} />
                ))}
                {organigrama.sinDepartamento?.length > 0 && (
                  <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px dashed #e2e8f0' }}>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>Sin departamento asignado:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {organigrama.sinDepartamento.map((emp, i) => (
                        <div key={i} style={{ background: '#f8fafc', border: '1px dashed #e2e8f0', borderRadius: 6, padding: '6px 12px', fontSize: 12, color: '#94a3b8' }}>
                          {emp.nombre}{emp.puesto && ` · ${emp.puesto}`}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}