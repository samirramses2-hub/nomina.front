import { useState, useEffect } from 'react';
import { empresasService, empleadosService, periodosService, asistenciaService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import { Play, Square, QrCode, FileText, CheckCircle, RefreshCcw, Save } from 'lucide-react';

const ESTADO_CONFIG = {
  Presente:    { color: '#22c55e', bg: '#f0fdf4', label: 'Presente' },
  Retardo:     { color: '#f59e0b', bg: '#fffbeb', label: 'Retardo' },
  FaltaInjust: { color: '#ef4444', bg: '#fef2f2', label: 'Falta injust.' },
  FaltaJust:   { color: '#0ea5e9', bg: '#eff6ff', label: 'Falta just.' },
  HomeOffice:  { color: '#8b5cf6', bg: '#f5f3ff', label: 'Home office' },
  Vacaciones:  { color: '#06b6d4', bg: '#ecfeff', label: 'Vacaciones' },
  Incapacidad: { color: '#64748b', bg: '#f8fafc', label: 'Incapacidad' },
  Pendiente:   { color: '#94a3b8', bg: '#f8fafc', label: 'Pendiente' },
};

const DIAS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

export default function Asistencia() {
  const [tab, setTab]                 = useState('registro');
  const [empresas, setEmpresas]       = useState([]);
  const [empleados, setEmpleados]     = useState([]);
  const [periodos, setPeriodos]       = useState([]);
  const [empresaId, setEmpresaId]     = useState('');
  const [empleadoId, setEmpleadoId]   = useState('');
  const [periodoId, setPeriodoId]     = useState('');
  const [reporte, setReporte]         = useState(null);
  const [qr, setQr]                   = useState(null);
  const [horarios, setHorarios]       = useState([]);
  const [desde, setDesde]             = useState(new Date(new Date().setDate(1)).toISOString().split('T')[0]);
  const [hasta, setHasta]             = useState(new Date().toISOString().split('T')[0]);
  const [mensaje, setMensaje]         = useState(null);
  const [procesando, setProcesando]   = useState('');
  const [faltaForm, setFaltaForm]     = useState({ empleadoId: '', fecha: new Date().toISOString().split('T')[0], justificada: false, motivo: '' });
  const [horarioForm, setHorarioForm] = useState({ empleadoId: '', diaSemana: 1, horaEntrada: '09:00', horaSalida: '18:00' });

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setEmpleadoId(''); setReporte(null);
    if (!id) return;
    const [emps, pers] = await Promise.all([
      empleadosService.getByEmpresa(id),
      periodosService.getByEmpresa(id)
    ]);
    setEmpleados(emps.data);
    setPeriodos(pers.data.filter(p => p.estado === 1));
  };

  const mostrarMensaje = (texto, tipo = 'exito') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 4000);
  };

  const registrarEntrada = async () => {
    if (!empleadoId) return;
    setProcesando('entrada');
    try {
      const res = await asistenciaService.registrarEntrada({ empleadoId: parseInt(empleadoId), metodo: 'Manual' });
      mostrarMensaje(res.data.mensaje, res.data.estado === 'Retardo' ? 'warning' : 'exito');
    } catch (e) { mostrarMensaje(e.response?.data || 'Error', 'error'); }
    setProcesando('');
  };

  const registrarSalida = async () => {
    if (!empleadoId) return;
    setProcesando('salida');
    try {
      const res = await asistenciaService.registrarSalida({ empleadoId: parseInt(empleadoId) });
      mostrarMensaje(`Salida registrada — ${res.data.horasTrabajadas}h trabajadas, ${res.data.horasExtra}h extra`);
    } catch (e) { mostrarMensaje(e.response?.data || 'Error', 'error'); }
    setProcesando('');
  };

  const registrarFalta = async () => {
    setProcesando('falta');
    try {
      await asistenciaService.registrarFalta({ ...faltaForm, empleadoId: parseInt(faltaForm.empleadoId) });
      mostrarMensaje('Falta registrada correctamente.');
    } catch (e) { mostrarMensaje(e.response?.data || 'Error', 'error'); }
    setProcesando('');
  };

  const cargarReporte = async () => {
    if (!empresaId) return;
    const res = await asistenciaService.getByEmpresa(empresaId, desde, hasta);
    setReporte(res.data);
  };

  const verQR = async (empId) => {
    const res = await asistenciaService.generarQR(empId);
    setQr(res.data);
  };

  const cargarHorario = async (empId) => {
    setHorarioForm(p => ({ ...p, empleadoId: empId }));
    const res = await asistenciaService.getHorario(empId);
    setHorarios(res.data);
  };

  const guardarHorario = async () => {
    await asistenciaService.guardarHorario({ ...horarioForm, empleadoId: parseInt(horarioForm.empleadoId), diaSemana: parseInt(horarioForm.diaSemana) });
    mostrarMensaje('Horario guardado correctamente.');
    cargarHorario(horarioForm.empleadoId);
  };

  const convertir = async () => {
    if (!periodoId) return;
    setProcesando('convertir');
    try {
      const res = await asistenciaService.convertirIncidencias(periodoId);
      mostrarMensaje(res.data.mensaje);
    } catch (e) { mostrarMensaje('Error al convertir', 'error'); }
    setProcesando('');
  };

  const fmt = (n) => parseFloat(n || 0).toFixed(1);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Control de asistencia</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Registro de entradas, salidas, retardos y faltas. Integración automática con nómina.
      </p>

      {/* Empresa */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'flex-end' }}>
        <div style={{ flex: 1, maxWidth: 360, marginBottom: 0 }}>
          <FormGroup label="Empresa" style={{ marginBottom: 0 }}>
            <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
        </div>
      </div>

      {/* Mensaje */}
      {mensaje && (
        <div style={{
          background: mensaje.tipo === 'exito' ? '#f0fdf4' : mensaje.tipo === 'warning' ? '#fffbeb' : '#fef2f2',
          border: `1px solid ${mensaje.tipo === 'exito' ? '#86efac' : mensaje.tipo === 'warning' ? '#fde68a' : '#fca5a5'}`,
          borderRadius: 8, padding: '10px 16px', marginBottom: 16,
          fontSize: 13, color: mensaje.tipo === 'exito' ? '#166534' : mensaje.tipo === 'warning' ? '#854d0e' : '#991b1b'
        }}>
          {mensaje.texto}
        </div>
      )}

      {empresaId && (
        <>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#f1f5f9', padding: 4, borderRadius: 8, width: 'fit-content' }}>
            {[
              { id: 'registro',  label: 'Registro' },
              { id: 'reporte',   label: 'Reporte' },
              { id: 'horarios',  label: 'Horarios' },
              { id: 'nomina',    label: 'Integrar nómina' },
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

          {/* TAB: Registro */}
          {tab === 'registro' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

              {/* Entrada/Salida */}
              <Card title="Registrar asistencia">
                <FormGroup label="Empleado" style={{ marginBottom: 16 }}>
                  <Select value={empleadoId} onChange={e => setEmpleadoId(e.target.value)}>
                    <option value="">Seleccionar...</option>
                    {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno}</option>)}
                  </Select>
                </FormGroup>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <Button
                    icon={Play}
                    onClick={registrarEntrada}
                    disabled={!empleadoId || procesando === 'entrada'}
                    style={{ background: '#22c55e', color: '#fff', width: '100%' }}
                  >
                    {procesando === 'entrada' ? 'Registrando...' : 'Entrada'}
                  </Button>
                  <Button
                    icon={Square}
                    onClick={registrarSalida}
                    disabled={!empleadoId || procesando === 'salida'}
                    style={{ background: '#ef4444', color: '#fff', width: '100%' }}
                  >
                    {procesando === 'salida' ? 'Registrando...' : 'Salida'}
                  </Button>
                </div>

                {empleadoId && (
                  <Button icon={QrCode} onClick={() => verQR(empleadoId)} style={{ width: '100%', background: '#fff', border: '1px solid #e2e8f0', color: '#7c3aed' }}>
                    Ver código QR del empleado
                  </Button>
                )}

                {qr && (
                  <div style={{ marginTop: 16, textAlign: 'center', background: '#f8fafc', borderRadius: 8, padding: 16 }}>
                    <img src={qr.urlQR} alt="QR" style={{ width: 180, height: 180 }} />
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 8, fontFamily: 'monospace' }}>{qr.codigo}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                      Imprime este QR y el empleado lo escanea para registrar su asistencia
                    </div>
                  </div>
                )}
              </Card>

              {/* Falta */}
              <Card title="Registrar falta">
                <FormGroup label="Empleado" style={{ marginBottom: 10 }}>
                  <Select value={faltaForm.empleadoId} onChange={e => setFaltaForm(p => ({ ...p, empleadoId: e.target.value }))}>
                    <option value="">Seleccionar...</option>
                    {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno}</option>)}
                  </Select>
                </FormGroup>
                <FormGroup label="Fecha" style={{ marginBottom: 10 }}>
                  <Input type="date" value={faltaForm.fecha} onChange={e => setFaltaForm(p => ({ ...p, fecha: e.target.value }))} />
                </FormGroup>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <input type="checkbox" id="justificada" checked={faltaForm.justificada}
                    onChange={e => setFaltaForm(p => ({ ...p, justificada: e.target.checked }))}
                    style={{ width: 16, height: 16 }} />
                  <label htmlFor="justificada" style={{ fontSize: 13 }}>Falta justificada</label>
                </div>
                <FormGroup label="Motivo" style={{ marginBottom: 16 }}>
                  <Input value={faltaForm.motivo} onChange={e => setFaltaForm(p => ({ ...p, motivo: e.target.value }))} placeholder="Motivo de la falta" />
                </FormGroup>
                <Button variant="primary" icon={CheckCircle} onClick={registrarFalta} disabled={!faltaForm.empleadoId || procesando === 'falta'} style={{ width: '100%' }}>
                  {procesando === 'falta' ? 'Registrando...' : 'Registrar falta'}
                </Button>
              </Card>
            </div>
          )}

          {/* TAB: Reporte */}
          {tab === 'reporte' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                  <FormGroup label="Desde" style={{ marginBottom: 0 }}>
                    <Input type="date" value={desde} onChange={e => setDesde(e.target.value)} />
                  </FormGroup>
                  <FormGroup label="Hasta" style={{ marginBottom: 0 }}>
                    <Input type="date" value={hasta} onChange={e => setHasta(e.target.value)} />
                  </FormGroup>
                  <Button variant="primary" icon={FileText} onClick={cargarReporte}>Generar reporte</Button>
                </div>
              </Card>

              {reporte && (
                <>
                  {/* KPIs */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                    {[
                      { label: 'Presentes',   valor: reporte.resumen.presentes,  color: '#22c55e' },
                      { label: 'Retardos',    valor: reporte.resumen.retardos,   color: '#f59e0b' },
                      { label: 'Faltas',      valor: reporte.resumen.faltas,     color: '#ef4444' },
                      { label: 'Horas extra', valor: `${fmt(reporte.resumen.horasExtra)}h`, color: '#7c3aed' },
                    ].map(({ label, valor, color }) => (
                      <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color }}>{valor}</div>
                      </div>
                    ))}
                  </div>

                  {/* Tabla por empleado */}
                  <Card title="Resumen por empleado">
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                            <th style={{ padding: '8px 0' }}>Empleado</th>
                          <th style={{ textAlign: 'center' }}>Presentes</th>
                          <th style={{ textAlign: 'center' }}>Retardos</th>
                          <th style={{ textAlign: 'center' }}>Faltas</th>
                          <th style={{ textAlign: 'right' }}>Horas trab.</th>
                          <th style={{ textAlign: 'right' }}>Horas extra</th>
                          <th style={{ textAlign: 'right' }}>Min. retardo</th>
                          <th style={{ textAlign: 'center' }}>Asistencia</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reporte.empleados.map((emp, i) => (
                          <tr key={i}>
                            <td style={{ fontWeight: 500, fontSize: 13 }}>{emp.nombre}</td>
                            <td style={{ textAlign: 'center', color: '#22c55e', fontWeight: 500 }}>{emp.presentes}</td>
                            <td style={{ textAlign: 'center', color: '#f59e0b', fontWeight: 500 }}>{emp.retardos}</td>
                            <td style={{ textAlign: 'center', color: '#ef4444', fontWeight: 500 }}>{emp.faltas}</td>
                            <td style={{ textAlign: 'right', fontSize: 12 }}>{fmt(emp.horasTrabajadas)}h</td>
                            <td style={{ textAlign: 'right', fontSize: 12, color: '#7c3aed' }}>{fmt(emp.horasExtra)}h</td>
                            <td style={{ textAlign: 'right', fontSize: 12, color: '#f59e0b' }}>{emp.minutosRetardoTotal} min</td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                                <div style={{ background: '#f1f5f9', borderRadius: 20, height: 6, width: 60, overflow: 'hidden' }}>
                                  <div style={{ background: emp.porcentajeAsistencia >= 90 ? '#22c55e' : emp.porcentajeAsistencia >= 75 ? '#f59e0b' : '#ef4444', height: '100%', width: `${emp.porcentajeAsistencia}%` }} />
                                </div>
                                <span style={{ fontSize: 11, color: '#64748b' }}>{emp.porcentajeAsistencia}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </Card>

                  {/* Detalle diario */}
                  <Card title="Detalle por día">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {reporte.detalle.slice(0, 20).map((d, i) => {
                        const cfg = ESTADO_CONFIG[d.estado] || ESTADO_CONFIG.Pendiente;
                        return (
                          <div key={i} style={{
                            display: 'grid', gridTemplateColumns: '100px 1fr 80px 80px 80px auto',
                            gap: 12, padding: '8px 12px', borderRadius: 6,
                            background: cfg.bg, alignItems: 'center'
                          }}>
                            <span style={{ fontSize: 12, color: '#64748b' }}>{d.fecha}</span>
                            <span style={{ fontSize: 13, fontWeight: 500 }}>{d.empleado}</span>
                            <span style={{ fontSize: 12, color: '#64748b' }}>{d.horaEntrada || '—'}</span>
                            <span style={{ fontSize: 12, color: '#64748b' }}>{d.horaSalida || '—'}</span>
                            <span style={{ fontSize: 12, color: '#7c3aed' }}>{d.horasTrabajadas ? `${fmt(d.horasTrabajadas)}h` : '—'}</span>
                            <span style={{ fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20, background: `${cfg.color}20`, color: cfg.color }}>
                              {cfg.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </>
              )}
            </div>
          )}

          {/* TAB: Horarios */}
          {tab === 'horarios' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <Card title="Configurar horario">
                <FormGroup label="Empleado" style={{ marginBottom: 10 }}>
                  <Select value={horarioForm.empleadoId} onChange={e => { setHorarioForm(p => ({ ...p, empleadoId: e.target.value })); cargarHorario(e.target.value); }}>
                    <option value="">Seleccionar...</option>
                    {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno}</option>)}
                  </Select>
                </FormGroup>
                <FormGroup label="Día de la semana" style={{ marginBottom: 10 }}>
                  <Select value={horarioForm.diaSemana} onChange={e => setHorarioForm(p => ({ ...p, diaSemana: e.target.value }))}>
                    {DIAS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                  </Select>
                </FormGroup>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <FormGroup label="Hora entrada" style={{ marginBottom: 0 }}>
                    <Input type="time" value={horarioForm.horaEntrada} onChange={e => setHorarioForm(p => ({ ...p, horaEntrada: e.target.value }))} />
                  </FormGroup>
                  <FormGroup label="Hora salida" style={{ marginBottom: 0 }}>
                    <Input type="time" value={horarioForm.horaSalida} onChange={e => setHorarioForm(p => ({ ...p, horaSalida: e.target.value }))} />
                  </FormGroup>
                </div>
                <Button variant="primary" icon={Save} onClick={guardarHorario} disabled={!horarioForm.empleadoId} style={{ width: '100%' }}>
                  Guardar horario
                </Button>
              </Card>

              <Card title="Horarios registrados">
                {horarios.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: 13 }}>Selecciona un empleado para ver sus horarios.</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Día</th>
                        <th style={{ textAlign: 'center' }}>Entrada</th>
                        <th style={{ textAlign: 'center' }}>Salida</th>
                        <th style={{ textAlign: 'center' }}>Jornada</th>
                      </tr>
                    </thead>
                    <tbody>
                      {horarios.map((h, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 500 }}>{h.dia}</td>
                          <td style={{ textAlign: 'center', color: '#22c55e' }}>{h.horaEntrada}</td>
                          <td style={{ textAlign: 'center', color: '#ef4444' }}>{h.horaSalida}</td>
                          <td style={{ textAlign: 'center', color: '#7c3aed' }}>{h.horasJornada}h</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Card>
            </div>
          )}

          {/* TAB: Integrar nómina */}
          {tab === 'nomina' && (
            <Card title="Convertir asistencias a incidencias de nómina">
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20, lineHeight: 1.6 }}>
                Este proceso lee las asistencias del periodo seleccionado y genera automáticamente
                las incidencias de nómina: faltas justificadas, faltas injustificadas y horas extra.
              </p>
              <FormGroup label="Periodo" style={{ marginBottom: 16, maxWidth: 400 }}>
                <Select value={periodoId} onChange={e => setPeriodoId(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  {periodos.map(p => <option key={p.id} value={p.id}>{new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')}</option>)}
                </Select>
              </FormGroup>
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: 14, marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 600, marginBottom: 4 }}>¿Qué hace este proceso?</div>
                <div style={{ fontSize: 12, color: '#3b82f6', lineHeight: 1.7 }}>
                  ✓ Cuenta faltas injustificadas del periodo → genera incidencia FaltaInjustificada<br/>
                  ✓ Cuenta faltas justificadas → genera incidencia FaltaJustificada<br/>
                  ✓ Suma horas extra → genera incidencia HoraExtraSimple<br/>
                  ✓ Las incidencias quedan listas para calcular la nómina
                </div>
              </div>
              <Button
                icon={RefreshCcw}
                onClick={convertir}
                disabled={!periodoId || procesando === 'convertir'}
                style={{
                  background: periodoId ? '#7c3aed' : '#e2e8f0',
                  color: periodoId ? '#fff' : '#94a3b8'
                }}
              >
                {procesando === 'convertir' ? 'Procesando...' : 'Convertir asistencias a incidencias'}
              </Button>
            </Card>
          )}
        </>
      )}
    </div>
  );
}