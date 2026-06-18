import { useState, useEffect } from 'react';
import { empresasService, empleadosService, salarioService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import Input from '../components/Input';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Save, User } from 'lucide-react';

const MOTIVOS = [
  'Revisión anual de salario',
  'Aumento por desempeño',
  'Promoción de puesto',
  'Ajuste por inflación',
  'Ajuste al salario mínimo',
  'Negociación colectiva',
  'Modificación de puesto',
  'Otro',
];

export default function HistorialSalarial() {
  const navigate = useNavigate();
  const [empresas, setEmpresas]       = useState([]);
  const [resumenEmp, setResumenEmp]   = useState([]);
  const [empresaId, setEmpresaId]     = useState('');
  const [empleadoId, setEmpleadoId]   = useState('');
  const [historial, setHistorial]     = useState(null);
  const [form, setForm]               = useState({
    salarioDiario: '', fechaVigencia: new Date().toISOString().split('T')[0], motivo: MOTIVOS[0]
  });
  const [guardando, setGuardando]     = useState(false);
  const [exito, setExito]             = useState('');
  const [error, setError]             = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setEmpleadoId(''); setHistorial(null); setResumenEmp([]);
    if (!id) return;
    const [emps, res] = await Promise.all([
      empleadosService.getByEmpresa(id),
      salarioService.getByEmpresa(id)
    ]);
    setResumenEmp(res.data);
  };

  const seleccionarEmpleado = async (id) => {
    setEmpleadoId(id); setHistorial(null);
    if (!id) return;
    const res = await salarioService.getHistorial(id);
    setHistorial(res.data);
    setForm(prev => ({ ...prev, salarioDiario: res.data.salarioActual }));
  };

  const guardar = async () => {
    if (!form.salarioDiario || !form.fechaVigencia) { setError('Todos los campos son obligatorios.'); return; }
    setGuardando(true); setError(''); setExito('');
    try {
      const res = await salarioService.registrarCambio({
        empleadoId:    parseInt(empleadoId),
        salarioDiario: parseFloat(form.salarioDiario),
        fechaVigencia: form.fechaVigencia,
        motivo:        form.motivo
      });
      setExito(`Cambio registrado. ${res.data.incremento} (de $${res.data.salarioAnterior} a $${res.data.salarioNuevo})`);
      const histRes = await salarioService.getHistorial(empleadoId);
      setHistorial(histRes.data);
      const empRes  = await salarioService.getByEmpresa(empresaId);
      setResumenEmp(empRes.data);
    } catch (e) { setError(e.response?.data || 'Error al registrar el cambio.'); }
    setGuardando(false);
    setTimeout(() => setExito(''), 5000);
  };

  const fmt = (n) => `$${parseFloat(n).toFixed(2)}`;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Historial de cambios salariales</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Registra y consulta los cambios de salario por empleado con fecha de vigencia.
        El motor de cálculo usa el salario correcto según el periodo.
      </p>

      {/* Selector empresa */}
      <FormGroup label="Empresa" style={{ marginBottom: 20, maxWidth: 400 }}>
        <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
          <option value="">Seleccionar...</option>
          {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
        </Select>
      </FormGroup>

      {empresaId && (
        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20, alignItems: 'start' }}>

          {/* Panel izquierdo */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Lista de empleados con resumen */}
            <Card title="Empleados">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {resumenEmp.map((emp, i) => (
                  <div
                    key={i}
                    onClick={() => seleccionarEmpleado(emp.empleadoId.toString())}
                    style={{
                      padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                      border: `1px solid ${empleadoId === emp.empleadoId.toString() ? '#0ea5e9' : '#e2e8f0'}`,
                      background: empleadoId === emp.empleadoId.toString() ? '#e0f2fe' : '#f8fafc'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{emp.nombre}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#0ea5e9' }}>{fmt(emp.salarioActual)}/día</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                      {emp.totalCambios} cambio(s) · Último: {emp.ultimoCambio}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Formulario nuevo cambio */}
            {empleadoId && (
              <Card title="Nuevo cambio salarial">
                <FormGroup label="Nuevo salario diario ($)" style={{ marginBottom: 12 }}>
                  <Input
                    type="number"
                    value={form.salarioDiario}
                    onChange={e => setForm({ ...form, salarioDiario: e.target.value })}
                    placeholder="350.00"
                  />
                  {form.salarioDiario && (
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                      Mensual estimado: {fmt(parseFloat(form.salarioDiario || 0) * 30)} |
                      Anual: {fmt(parseFloat(form.salarioDiario || 0) * 365)}
                    </div>
                  )}
                </FormGroup>
                <FormGroup label="Fecha de vigencia" style={{ marginBottom: 12 }}>
                  <Input
                    type="date"
                    value={form.fechaVigencia}
                    onChange={e => setForm({ ...form, fechaVigencia: e.target.value })}
                  />
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                    El nuevo salario aplica a partir de esta fecha
                  </div>
                </FormGroup>
                <FormGroup label="Motivo del cambio" style={{ marginBottom: 16 }}>
                  <Select value={form.motivo} onChange={e => setForm({ ...form, motivo: e.target.value })}>
                    {MOTIVOS.map(m => <option key={m} value={m}>{m}</option>)}
                  </Select>
                </FormGroup>
                {error  && <div style={{ marginBottom: 12 }}><Alert variant="danger" message={error} /></div>}
                {exito  && <div style={{ marginBottom: 12 }}><Alert variant="success" message={exito} /></div>}
                <Button variant="primary" icon={Save} onClick={guardar} disabled={guardando} style={{ width: '100%' }}>
                  {guardando ? 'Registrando...' : 'Registrar cambio salarial'}
                </Button>
              </Card>
            )}
          </div>

          {/* Panel derecho — historial */}
          {historial && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Header empleado */}
              <div style={{ background: '#1e293b', borderRadius: 10, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{historial.nombre}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{historial.empresa}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Salario actual</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#38bdf8' }}>{fmt(historial.salarioActual)}/día</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{historial.totalCambios} cambio(s) registrado(s)</div>
                </div>
              </div>

              {/* Incrementos */}
              {historial.incrementos.length > 0 && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {historial.incrementos.map((inc, i) => (
                    <div key={i} style={{
                      background: inc.pct >= 0 ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${inc.pct >= 0 ? '#86efac' : '#fca5a5'}`,
                      borderRadius: 8, padding: '8px 14px', textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: inc.pct >= 0 ? '#16a34a' : '#dc2626' }}>
                        {inc.pct >= 0 ? '+' : ''}{inc.pct}%
                      </div>
                      <div style={{ fontSize: 10, color: '#64748b' }}>{inc.fecha}</div>
                      <div style={{ fontSize: 10, color: '#94a3b8' }}>{fmt(inc.de)} → {fmt(inc.a)}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Línea de tiempo */}
              <Card title="Línea de tiempo salarial">
                <div style={{ position: 'relative', paddingLeft: 24 }}>
                  <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 2, background: '#e2e8f0' }} />
                  {historial.historial.map((h, i) => (
                    <div key={i} style={{ position: 'relative', marginBottom: 20, paddingLeft: 20 }}>
                      <div style={{
                        position: 'absolute', left: -8, top: 4,
                        width: 14, height: 14, borderRadius: '50%',
                        background: h.vigente ? '#0ea5e9' : '#e2e8f0',
                        border: `2px solid ${h.vigente ? '#0284c7' : '#cbd5e1'}`
                      }} />
                      <div style={{
                        background: h.vigente ? '#eff6ff' : '#f8fafc',
                        border: `1px solid ${h.vigente ? '#bfdbfe' : '#e2e8f0'}`,
                        borderRadius: 8, padding: '12px 14px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <div style={{ fontSize: 18, fontWeight: 700, color: h.vigente ? '#0ea5e9' : '#64748b' }}>
                            {fmt(h.salarioDiario)}/día
                          </div>
                          {h.vigente && (
                            <span style={{ fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20, background: '#dbeafe', color: '#1d4ed8' }}>
                              Vigente
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                          Desde: <strong>{h.fechaVigencia}</strong>
                          {h.fechaFin && ` → Hasta: ${h.fechaFin}`}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{h.motivo}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                          Mensual: {fmt(h.salarioDiarioMensual)} · Anual: {fmt(h.salarioDiarioAnual)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Botón ver perfil */}
              <Button
                icon={User}
                onClick={() => navigate(`/empleados/${empleadoId}`)}
                style={{ background: '#fff', border: '1px solid #e2e8f0', color: '#0ea5e9' }}
              >
                Ver perfil completo del empleado →
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}