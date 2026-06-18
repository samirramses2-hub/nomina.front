import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { perfilService, empleadosService, contratosService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { ArrowLeft, Save, Edit2, X, FileSignature } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { useRef } from 'react';

export default function PerfilEmpleado() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const [data, setData]         = useState(null);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [form, setForm]         = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje]   = useState(null);
  const sigCanvas = useRef();
  const [generandoContrato, setGenerandoContrato] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    cargar();
  }, [id]);

  const cargar = async () => {
    setCargando(true);
    try {
      const res = await perfilService.get(id);
      setData(res.data);
      const emp = res.data.empleado;
      setForm({
        empresaId:      1,
        codigoEmpleado: emp.codigoEmpleado,
        nombre:         emp.nombreCompleto.split(' ')[0],
        apellidoPaterno: emp.nombreCompleto.split(' ')[1] || '',
        apellidoMaterno: emp.nombreCompleto.split(' ')[2] || '',
        rfc:            emp.rfc,
        curp:           emp.curp,
        nss:            emp.nss,
        salarioDiario:  emp.salarioDiario,
        tipoContrato:   emp.tipoContrato === 'TiempoIndefinido' ? 1 : emp.tipoContrato === 'TiempoDeterminado' ? 2 : 3,
        tipoPeriodo:    emp.tipoPeriodo === 'Semanal' ? 1 : emp.tipoPeriodo === 'Quincenal' ? 2 : 3,
        fechaIngreso:   emp.fechaIngreso.split('/').reverse().join('-'),
        banco:          emp.banco || '',
        cuentaBancaria: '',
        clabe:          emp.clabe || '',
      });
    } catch {}
    setCargando(false);
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      await empleadosService.update(id, form);
      setMensaje({ tipo: 'success', texto: 'Empleado actualizado correctamente.' });
      setEditando(false);
      cargar();
    } catch {
      setMensaje({ tipo: 'error', texto: 'Error al actualizar empleado.' });
    }
    setGuardando(false);
    setTimeout(() => setMensaje(null), 3000);
  };

  const generarContrato = async () => {
    if (sigCanvas.current.isEmpty()) {
      alert('Por favor dibuja la firma del empleado antes de generar el contrato.');
      return;
    }
    setGenerandoContrato(true);
    try {
      const firmaBase64 = sigCanvas.current.getTrimmedCanvas().toDataURL('image/png');
      const res = await contratosService.generar(id, { firmaBase64, tipoContrato: data.empleado.tipoContrato });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Contrato_${data.empleado.rfc}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert('Error al generar el contrato');
    }
    setGenerandoContrato(false);
  };

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  if (cargando) return <div style={{ color: '#94a3b8', padding: 32 }}>Cargando perfil...</div>;
  if (!data)    return <div style={{ color: '#ef4444', padding: 32 }}>Empleado no encontrado.</div>;

  const { empleado, historial, totalPeriodos, totalNeto, totalISR } = data;

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/empleados')} style={{ border: 'none', background: 'transparent', boxShadow: 'none', paddingLeft: 0, color: '#64748b' }}>
          Volver a empleados
        </Button>
      </div>

      {/* Header Premium */}
      <div style={{ background: '#1e293b', borderRadius: 12, padding: 24, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4, fontFamily: 'monospace' }}>{empleado.codigoEmpleado}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>{empleado.nombreCompleto}</div>
          <div style={{ fontSize: 13, color: '#38bdf8', marginTop: 4, fontWeight: 500 }}>{empleado.empresa}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>Antigüedad</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#38bdf8' }}>{empleado.antiguedadTexto}</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>desde {empleado.fechaIngreso}</div>
          </div>
          <Button
            variant={editando ? 'danger' : 'primary'}
            icon={editando ? X : Edit2}
            onClick={() => setEditando(!editando)}
          >
            {editando ? 'Cancelar edición' : 'Editar empleado'}
          </Button>
        </div>
      </div>

      {mensaje && <Alert type={mensaje.tipo} style={{ marginBottom: 20 }}>{mensaje.texto}</Alert>}

      {/* Formulario de edición */}
      {editando && form && (
        <Card title="Editar datos del empleado" style={{ marginBottom: 20 }}>
          <div className="form-grid">
            <FormGroup label="Código empleado">
              <Input value={form.codigoEmpleado} onChange={e => f('codigoEmpleado', e.target.value)} />
            </FormGroup>
            <FormGroup label="Nombre">
              <Input value={form.nombre} onChange={e => f('nombre', e.target.value)} />
            </FormGroup>
            <FormGroup label="Apellido paterno">
              <Input value={form.apellidoPaterno} onChange={e => f('apellidoPaterno', e.target.value)} />
            </FormGroup>
            <FormGroup label="Apellido materno">
              <Input value={form.apellidoMaterno} onChange={e => f('apellidoMaterno', e.target.value)} />
            </FormGroup>
            <FormGroup label="RFC">
              <Input value={form.rfc} onChange={e => f('rfc', e.target.value.toUpperCase())} maxLength={13} />
            </FormGroup>
            <FormGroup label="CURP">
              <Input value={form.curp} onChange={e => f('curp', e.target.value.toUpperCase())} maxLength={18} />
            </FormGroup>
            <FormGroup label="NSS">
              <Input value={form.nss} onChange={e => f('nss', e.target.value)} maxLength={11} />
            </FormGroup>
            <FormGroup label="Salario diario ($)">
              <Input type="number" value={form.salarioDiario} onChange={e => f('salarioDiario', parseFloat(e.target.value))} />
            </FormGroup>
            <FormGroup label="Tipo contrato">
              <Select value={form.tipoContrato} onChange={e => f('tipoContrato', parseInt(e.target.value))}>
                <option value={1}>Tiempo indefinido</option>
                <option value={2}>Tiempo determinado</option>
                <option value={3}>Honorarios</option>
              </Select>
            </FormGroup>
            <FormGroup label="Tipo periodo">
              <Select value={form.tipoPeriodo} onChange={e => f('tipoPeriodo', parseInt(e.target.value))}>
                <option value={1}>Semanal</option>
                <option value={2}>Quincenal</option>
                <option value={3}>Mensual</option>
              </Select>
            </FormGroup>
            <FormGroup label="Fecha ingreso">
              <Input type="date" value={form.fechaIngreso} onChange={e => f('fechaIngreso', e.target.value)} />
            </FormGroup>
            <FormGroup label="Banco">
              <Select value={form.banco} onChange={e => f('banco', e.target.value)}>
                <option value="">Seleccionar...</option>
                <option value="BBVA">BBVA</option>
                <option value="BANAMEX">Banamex</option>
                <option value="SANTANDER">Santander</option>
                <option value="BANORTE">Banorte</option>
                <option value="HSBC">HSBC</option>
                <option value="SCOTIABANK">Scotiabank</option>
              </Select>
            </FormGroup>
            <FormGroup label="CLABE">
              <Input value={form.clabe} onChange={e => f('clabe', e.target.value)} maxLength={18} />
            </FormGroup>
          </div>
          <div style={{ marginTop: 16 }}>
            <Button variant="primary" icon={Save} onClick={guardar} loading={guardando}>
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </div>
        </Card>
      )}

      {/* Datos fiscales */}
      {!editando && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <Card title="Datos fiscales">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'RFC',            valor: empleado.rfc },
                { label: 'CURP',           valor: empleado.curp },
                { label: 'NSS',            valor: empleado.nss },
                { label: 'Salario diario', valor: `$${empleado.salarioDiario}/día` },
                { label: 'Tipo contrato',  valor: empleado.tipoContrato },
                { label: 'Tipo periodo',   valor: empleado.tipoPeriodo },
              ].map(({ label, valor }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: 8 }}>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#1e293b', fontFamily: ['RFC','CURP','NSS'].includes(label) ? 'monospace' : 'inherit' }}>{valor}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Datos bancarios y resumen">
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Banco',              valor: empleado.banco || 'Sin banco' },
                { label: 'CLABE',              valor: empleado.clabe || 'Sin CLABE' },
                { label: 'Periodos pagados',   valor: totalPeriodos },
                { label: 'Total neto acum.',   valor: `$${totalNeto?.toFixed(2) || '0.00'}` },
                { label: 'Total ISR retenido', valor: `$${totalISR?.toFixed(2) || '0.00'}` },
              ].map(({ label, valor }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: 8 }}>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{valor}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Historial */}
      <Card title="Historial de nómina">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 8px' }}>Periodo</th>
                <th style={{ padding: '12px 8px' }}>Estado</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Percepciones</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Deducciones</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Neto</th>
                <th style={{ padding: '12px 8px', textAlign: 'right' }}>ISR</th>
                <th style={{ padding: '12px 8px', textAlign: 'center' }}>Incidencias</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((h, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 8px', color: '#475569' }}>{h.periodo}</td>
                  <td style={{ padding: '12px 8px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500,
                      background: h.estado === 'Abierto' ? '#dcfce7' : '#f1f5f9',
                      color: h.estado === 'Abierto' ? '#166534' : '#64748b'
                    }}>
                      {h.estado}
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', color: '#22c55e', fontWeight: 500 }}>${h.percepciones.toFixed(2)}</td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', color: '#ef4444', fontWeight: 500 }}>${h.deducciones.toFixed(2)}</td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', color: '#0ea5e9', fontWeight: 700 }}>${h.neto.toFixed(2)}</td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', color: '#64748b' }}>${h.isrRetenido.toFixed(2)}</td>
                  <td style={{ padding: '12px 8px', textAlign: 'center', color: '#64748b' }}>{h.incidencias}</td>
                </tr>
              ))}
              {historial.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                    Sin historial de nómina registrado
                  </td>
                </tr>
              )}
            </tbody>
            {historial.length > 0 && (
              <tfoot>
                <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
                  <td colSpan={4} style={{ padding: '12px 8px', color: '#1e293b' }}>TOTALES ACUMULADOS</td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', color: '#0ea5e9' }}>${totalNeto?.toFixed(2)}</td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', color: '#64748b' }}>${totalISR?.toFixed(2)}</td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>

      {/* Contratos y Firma */}
      {!editando && (
        <Card title="Contratos y Firma Electrónica" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 300 }}>
              <h3 style={{ fontSize: 14, color: '#334155', marginBottom: 12 }}>Firma del Empleado</h3>
              <div style={{ border: '2px dashed #cbd5e1', borderRadius: 8, background: '#f8fafc', padding: 8 }}>
                <SignatureCanvas 
                  ref={sigCanvas} 
                  canvasProps={{ width: 400, height: 150, className: 'sigCanvas' }} 
                  penColor="#0f172a"
                />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <Button variant="secondary" onClick={() => sigCanvas.current.clear()} size="small">
                  Limpiar firma
                </Button>
                <Button variant="primary" icon={FileSignature} onClick={generarContrato} loading={generandoContrato} size="small">
                  Generar y Descargar Contrato PDF
                </Button>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 300 }}>
              <div style={{ background: '#eff6ff', padding: 16, borderRadius: 8, border: '1px solid #bfdbfe' }}>
                <h4 style={{ color: '#1e40af', fontSize: 14, margin: '0 0 8px 0' }}>¿Cómo funciona la firma digital?</h4>
                <p style={{ color: '#1e3a8a', fontSize: 13, margin: 0, lineHeight: '1.5' }}>
                  El empleado puede dibujar su firma en el recuadro utilizando el mouse o un dispositivo táctil. 
                  Al hacer clic en "Generar Contrato", se creará automáticamente un documento PDF inteligente (usando QuestPDF) 
                  que incluye las declaraciones, cláusulas dinámicas según su tipo de contrato, la firma codificada, 
                  y un sello criptográfico (UUID) como evidencia de firma avanzada.
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}