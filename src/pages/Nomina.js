import { useState, useEffect } from 'react';
import { empresasService, empleadosService, periodosService, incidenciasService, calculoService, imssService, cfdiService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Calculator, FileText, Send, Plus, Trash2 } from 'lucide-react';

const TIPOS_INCIDENCIA = [
  { value: 1,  label: 'Falta justificada',           unidad: 'días',  grupo: 'Faltas' },
  { value: 2,  label: 'Falta injustificada',          unidad: 'días',  grupo: 'Faltas' },
  { value: 3,  label: 'Vacaciones',                   unidad: 'días',  grupo: 'Tiempo' },
  { value: 4,  label: 'Hora extra simple',            unidad: 'horas', grupo: 'Horas extra' },
  { value: 5,  label: 'Hora extra doble',             unidad: 'horas', grupo: 'Horas extra' },
  { value: 6,  label: 'Hora extra triple',            unidad: 'horas', grupo: 'Horas extra' },
  { value: 7,  label: 'Bono',                         unidad: 'monto $', grupo: 'Percepciones' },
  { value: 8,  label: 'Prima dominical',              unidad: 'días',  grupo: 'Percepciones' },
  { value: 9,  label: 'Incapacidad IMSS (Enf. Gral)', unidad: 'días', grupo: 'Incapacidades' },
  { value: 10, label: 'Incapacidad riesgo trabajo',   unidad: 'días',  grupo: 'Incapacidades' },
  { value: 11, label: 'Incapacidad maternidad',       unidad: 'días',  grupo: 'Incapacidades' },
  { value: 12, label: 'Licencia con goce',            unidad: 'días',  grupo: 'Licencias' },
  { value: 13, label: 'Licencia sin goce',            unidad: 'días',  grupo: 'Licencias' },
  { value: 14, label: 'Prima vacacional',             unidad: 'días',  grupo: 'Percepciones' },
  { value: 15, label: 'Aguinaldo',                    unidad: 'monto $', grupo: 'Percepciones' },
  { value: 16, label: 'Descuento Infonavit',          unidad: 'monto $', grupo: 'Deducciones' },
];

export default function Nomina() {
  const [empresas, setEmpresas]       = useState([]);
  const [empleados, setEmpleados]     = useState([]);
  const [periodos, setPeriodos]       = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [resultado, setResultado]     = useState(null);
  const [cuotasIMSS, setCuotasIMSS]   = useState(null);
  const [empresaId, setEmpresaId]     = useState('');
  const [empleadoId, setEmpleadoId]   = useState('');
  const [periodoId, setPeriodoId]     = useState('');
  const [incForm, setIncForm]         = useState({ tipo: 1, cantidad: '', observaciones: '' });
  const [error, setError]             = useState('');
  const [calculando, setCalculando]   = useState(false);
  const [timbrando, setTimbrando]     = useState(false);
  const [cfdiUUID, setCfdiUUID]       = useState(null);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setEmpleadoId(''); setPeriodoId(''); setResultado(null); setCuotasIMSS(null);
    if (!id) return;
    const [emps, pers] = await Promise.all([
      empleadosService.getByEmpresa(id),
      periodosService.getByEmpresa(id)
    ]);
    setEmpleados(emps.data);
    setPeriodos(pers.data.filter(p => p.estado === 1));
  };

  const seleccionarPeriodo = async (id) => {
    setPeriodoId(id); setResultado(null); setCuotasIMSS(null);
    if (!id || !empleadoId) return;
    const res = await incidenciasService.getByPeriodo(id);
    setIncidencias(res.data.filter(i => i.empleadoId === parseInt(empleadoId)));
  };

  const seleccionarEmpleado = async (id) => {
    setEmpleadoId(id); setResultado(null); setCuotasIMSS(null);
    if (!id || !periodoId) return;
    const res = await incidenciasService.getByPeriodo(periodoId);
    setIncidencias(res.data.filter(i => i.empleadoId === parseInt(id)));
  };

  const agregarIncidencia = async () => {
    if (!empleadoId || !periodoId) { setError('Selecciona empleado y periodo.'); return; }
    if (!incForm.cantidad) { setError('La cantidad es obligatoria.'); return; }
    setError('');
    try {
      await incidenciasService.create({
        empleadoId: parseInt(empleadoId),
        periodoNominaId: parseInt(periodoId),
        tipo: incForm.tipo,
        cantidad: parseFloat(incForm.cantidad),
        observaciones: incForm.observaciones
      });
      setIncForm({ tipo: 1, cantidad: '', observaciones: '' });
      const res = await incidenciasService.getByPeriodo(periodoId);
      setIncidencias(res.data.filter(i => i.empleadoId === parseInt(empleadoId)));
      setResultado(null);
    } catch (e) {
      setError(e.response?.data || 'Error al agregar incidencia.');
    }
  };

  const eliminarIncidencia = async (id) => {
    await incidenciasService.delete(id);
    const res = await incidenciasService.getByPeriodo(periodoId);
    setIncidencias(res.data.filter(i => i.empleadoId === parseInt(empleadoId)));
    setResultado(null);
  };

  const calcular = async () => {
    setCalculando(true);
    try {
      const [resCalculo, resIMSS] = await Promise.all([
        calculoService.simular(empleadoId, periodoId),
        imssService.calcular(empleadoId, periodoId)
      ]);
      setResultado(resCalculo.data);
      setCuotasIMSS(resIMSS.data);
    } catch { setError('Error al calcular.'); }
    setCalculando(false);
  };

  const descargarRecibo = async () => {
    const res = await calculoService.recibo(empleadoId, periodoId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url; a.download = `recibo_${empleadoId}_${periodoId}.pdf`;
    a.click();
  };

  const timbrar = async () => {
    setTimbrando(true);
    try {
      const res = await cfdiService.timbrar(empleadoId, periodoId, resultado);
      setCfdiUUID(res.data.uuid);
    } catch { setError('Error al timbrar el CFDI.'); }
    setTimbrando(false);
  };

  const handleEditMonto = (tipo, index, nuevoMonto) => {
    const val = parseFloat(nuevoMonto) || 0;
    const nuevoResultado = { ...resultado };
    nuevoResultado[tipo][index].monto = val;

    // Recalcular totales
    const totalP = nuevoResultado.percepciones.reduce((acc, p) => acc + parseFloat(p.monto), 0);
    const totalD = nuevoResultado.deducciones.reduce((acc, d) => acc + parseFloat(d.monto), 0);
    nuevoResultado.totalPercepciones = totalP;
    nuevoResultado.totalDeducciones = totalD;
    nuevoResultado.netoPagar = totalP - totalD;

    setResultado(nuevoResultado);
  };

  const tipoLabel = (tipo) => TIPOS_INCIDENCIA.find(t => t.value === tipo)?.label || tipo;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Pre-Nómina y Cálculo Editable</h1>

      <Card title="Selección">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          <FormGroup label="Empresa">
            <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Empleado">
            <Select value={empleadoId} onChange={e => seleccionarEmpleado(e.target.value)} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Periodo">
            <Select value={periodoId} onChange={e => seleccionarPeriodo(e.target.value)} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {periodos.map(p => <option key={p.id} value={p.id}>{new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')}</option>)}
            </Select>
          </FormGroup>
        </div>
      </Card>

      {empleadoId && periodoId && (
        <>
          <Card title="Incidencias del periodo">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, alignItems: 'end' }}>
              <FormGroup label="Tipo" style={{ marginBottom: 0 }}>
                <Select value={incForm.tipo} onChange={e => setIncForm({ ...incForm, tipo: parseInt(e.target.value) })}>
                  {['Faltas', 'Tiempo', 'Horas extra', 'Incapacidades', 'Licencias', 'Percepciones', 'Deducciones'].map(grupo => (
                    <optgroup key={grupo} label={grupo}>
                      {TIPOS_INCIDENCIA.filter(t => t.grupo === grupo).map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              </FormGroup>
              <FormGroup label={`Cantidad (${TIPOS_INCIDENCIA.find(t => t.value === incForm.tipo)?.unidad})`} style={{ marginBottom: 0 }}>
                <Input type="number" value={incForm.cantidad} onChange={e => setIncForm({ ...incForm, cantidad: e.target.value })} placeholder="0" />
              </FormGroup>
              <FormGroup label="Observaciones" style={{ gridColumn: 'span 2', marginBottom: 0 }}>
                <Input value={incForm.observaciones} onChange={e => setIncForm({ ...incForm, observaciones: e.target.value })} placeholder="Opcional" />
              </FormGroup>
              <Button variant="primary" icon={Plus} onClick={agregarIncidencia} style={{ width: '100%' }}>Agregar</Button>
            </div>
            
            {error && <div style={{ marginTop: 16 }}><Alert variant="danger" message={error} /></div>}

            {incidencias.length > 0 && (
              <div style={{ marginTop: 20, overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                  <thead><tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}><th style={{ padding: '8px 0' }}>Tipo</th><th>Cantidad</th><th>Observaciones</th><th></th></tr></thead>
                  <tbody>
                    {incidencias.map(i => (
                      <tr key={i.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 0', fontWeight: 500, color: '#1e293b' }}>{tipoLabel(i.tipo)}</td>
                        <td>{i.cantidad}</td>
                        <td style={{ color: '#64748b' }}>{i.observaciones || '—'}</td>
                        <td style={{ textAlign: 'right' }}><Button variant="danger" icon={Trash2} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => eliminarIncidencia(i.id)}>Eliminar</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Button variant="success" icon={Calculator} onClick={calcular} disabled={calculando}>
              {calculando ? 'Calculando...' : 'Calcular nómina'}
            </Button>
            {resultado && (
              <Button variant="primary" icon={FileText} onClick={descargarRecibo}>
                Descargar recibo PDF
              </Button>
            )}
            {resultado && (
              <Button icon={Send} onClick={timbrar} disabled={timbrando} style={{ background: '#7c3aed', color: '#fff' }}>
                {timbrando ? 'Timbrando...' : 'Timbrar CFDI'}
              </Button>
            )}
          </div>

          {cfdiUUID && (
            <div style={{ marginBottom: 16 }}>
              <Alert variant="success" message="CFDI Timbrado correctamente" />
              <div style={{ fontSize: 12, color: '#15803d', fontFamily: 'monospace', marginTop: 4, paddingLeft: 14 }}>
                UUID: {cfdiUUID}
              </div>
            </div>
          )}

          {resultado && (
            <Card title="Resultado del cálculo">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'Total percepciones', monto: resultado.totalPercepciones, color: '#22c55e' },
                  { label: 'Total deducciones',  monto: resultado.totalDeducciones,  color: '#ef4444' },
                  { label: 'Neto a pagar',       monto: resultado.netoPagar,         color: '#0ea5e9' },
                ].map(({ label, monto, color }) => (
                  <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: 16, borderLeft: `4px solid ${color}` }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color }}>${parseFloat(monto).toFixed(2)}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 600, color: '#166534', marginBottom: 8 }}>Percepciones (Editables)</h3>
                  {resultado.percepciones.map((p, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 8, marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{p.concepto}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ fontSize: 13, color: '#22c55e', fontWeight: 600 }}>$</span>
                          <input 
                            type="number"
                            style={{ width: 80, fontSize: 13, padding: '2px 4px', border: '1px solid #cbd5e1', borderRadius: 4, textAlign: 'right', color: '#22c55e', fontWeight: 600 }}
                            value={p.monto}
                            onChange={(e) => handleEditMonto('percepciones', i, e.target.value)}
                          />
                        </div>
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{p.explicacion}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 600, color: '#991b1b', marginBottom: 8 }}>Deducciones (Editables)</h3>
                  {resultado.deducciones.map((d, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 8, marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{d.concepto}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ fontSize: 13, color: '#ef4444', fontWeight: 600 }}>$</span>
                          <input 
                            type="number"
                            style={{ width: 80, fontSize: 13, padding: '2px 4px', border: '1px solid #cbd5e1', borderRadius: 4, textAlign: 'right', color: '#ef4444', fontWeight: 600 }}
                            value={d.monto}
                            onChange={(e) => handleEditMonto('deducciones', i, e.target.value)}
                          />
                        </div>
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{d.explicacion}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 16, background: '#f0fdf4', borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#166534', marginBottom: 4 }}>Detalle ISR</div>
                <div style={{ fontSize: 12, color: '#374151' }}>{resultado.detalleISR.explicacion}</div>
              </div>

              {cuotasIMSS && (
                <div style={{ marginTop: 16, background: '#eff6ff', borderRadius: 8, padding: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1e40af', marginBottom: 12 }}>
                    Cuotas IMSS — Costo total para el patrón
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: '#374151' }}>
                      <strong>SBC diario:</strong> ${cuotasIMSS.sbc.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 12, color: '#374151' }}>
                      <strong>Factor integración:</strong> {cuotasIMSS.factorIntegracion}
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>CUOTAS OBRERAS</div>
                      {[
                        { label: 'Enf. y maternidad', monto: cuotasIMSS.enfermedadMaternidadObrero },
                        { label: 'Invalidez y vida',  monto: cuotasIMSS.invalidezVidaObrero },
                        { label: 'Cesantía y vejez',  monto: cuotasIMSS.cesantiaVejezObrero },
                        { label: 'OOMF',              monto: cuotasIMSS.oomfObrero },
                      ].map(({ label, monto }) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                          <span style={{ color: '#374151' }}>{label}</span>
                          <span style={{ fontWeight: 500 }}>${monto.toFixed(2)}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, borderTop: '1px solid #bfdbfe', paddingTop: 4, marginTop: 4 }}>
                        <span>Total obrero</span>
                        <span style={{ color: '#1e40af' }}>${cuotasIMSS.totalObrero.toFixed(2)}</span>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>CUOTAS PATRONALES</div>
                      {[
                        { label: 'Enf. y maternidad', monto: cuotasIMSS.enfermedadMaternidadPatron },
                        { label: 'Invalidez y vida',  monto: cuotasIMSS.invalidezVidaPatron },
                        { label: 'Guarderías',        monto: cuotasIMSS.guarderiasPrestaciones },
                        { label: 'Riesgo de trabajo', monto: cuotasIMSS.riesgoTrabajo },
                        { label: 'Retiro SAR',        monto: cuotasIMSS.retiroSAR },
                        { label: 'Cesantía y vejez',  monto: cuotasIMSS.cesantiaVejezPatron },
                        { label: 'INFONAVIT',         monto: cuotasIMSS.infonavit },
                      ].map(({ label, monto }) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                          <span style={{ color: '#374151' }}>{label}</span>
                          <span style={{ fontWeight: 500 }}>${monto.toFixed(2)}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, borderTop: '1px solid #bfdbfe', paddingTop: 4, marginTop: 4 }}>
                        <span>Total patronal</span>
                        <span style={{ color: '#dc2626' }}>${cuotasIMSS.totalPatronal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: 12, fontSize: 11, color: '#6b7280' }}>{cuotasIMSS.explicacion}</div>
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}