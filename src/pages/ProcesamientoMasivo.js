import { useState, useEffect } from 'react';
import { empresasService, periodosService, procesamientoService, cfdiService, calculoService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import Alert from '../components/Alert';
import { Play, FileText, ChevronDown, ChevronUp, Download, Receipt } from 'lucide-react';

export default function ProcesamientoMasivo() {
  const [empresas, setEmpresas]     = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [periodoId, setPeriodoId]   = useState('');
  const [resultado, setResultado]   = useState(null);
  const [cargando, setCargando]     = useState(false);
  const [timbrando, setTimbrando]   = useState(false);
  const [expandido, setExpandido]   = useState(null);
  const [progreso, setProgreso]     = useState({ actual: 0, total: 0, uuid: [] });

  useEffect(() => {
    empresasService.getAll().then(r => {
      setEmpresas(r.data);
      if (r.data.length > 0) seleccionarEmpresa(r.data[0].id);
    }).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setResultado(null);
    if (!id) {
      setPeriodos([]);
      return;
    }
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data.filter(p => p.estado === 1));
  };

  const calcularMasivo = async () => {
    if (!periodoId) return;
    setCargando(true); setResultado(null);
    try {
      const res = await procesamientoService.calcularMasivo(periodoId);
      setResultado(res.data);
    } catch {}
    setCargando(false);
  };

  const timbrarTodos = async () => {
    if (!resultado) return;
    setTimbrando(true);
    setProgreso({ actual: 0, total: resultado.empleados.length, uuid: [] });

    const uuids = [];
    for (let i = 0; i < resultado.empleados.length; i++) {
      const emp = resultado.empleados[i];
      try {
        const res = await cfdiService.timbrar(emp.empleadoId, periodoId);
        uuids.push({ empleadoId: emp.empleadoId, uuid: res.data.uuid, exito: true });
        setResultado(prev => ({
          ...prev,
          empleados: prev.empleados.map(e =>
            e.empleadoId === emp.empleadoId
              ? { ...e, estado: 'timbrado', uuid: res.data.uuid }
              : e
          )
        }));
      } catch {
        uuids.push({ empleadoId: emp.empleadoId, uuid: null, exito: false });
        setResultado(prev => ({
          ...prev,
          empleados: prev.empleados.map(e =>
            e.empleadoId === emp.empleadoId
              ? { ...e, estado: 'error' }
              : e
          )
        }));
      }
      setProgreso({ actual: i + 1, total: resultado.empleados.length, uuid: uuids });
    }
    setTimbrando(false);
  };

  const descargarRecibo = async (empleadoId) => {
    const res = await calculoService.recibo(empleadoId, periodoId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a   = document.createElement('a');
    a.href = url; a.download = `recibo_${empleadoId}_${periodoId}.pdf`;
    a.click();
  };

  const estadoColor = {
    calculado: { bg: '#E6F1FB', color: '#0C447C', label: 'Calculado' },
    timbrado:  { bg: '#dcfce7', color: '#166534', label: 'Timbrado' },
    error:     { bg: '#fee2e2', color: '#991b1b', label: 'Error' },
    pendiente: { bg: '#f1f5f9', color: '#475569', label: 'Pendiente' },
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Procesamiento masivo y Timbrado</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Calcula la nómina completa y ejecuta el timbrado masivo ante el SAT en un solo proceso unificado.
      </p>

      {/* Selección */}
      <Card title="Selección de periodo" style={{ marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <FormGroup label="Empresa">
            <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Periodo (Abierto)">
            <Select value={periodoId} onChange={e => { setPeriodoId(e.target.value); setResultado(null); }} disabled={!empresaId}>
              <option value="">Seleccionar...</option>
              {periodos.map(p => (
                <option key={p.id} value={p.id}>
                  {p.descripcion} ({new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')})
                </option>
              ))}
            </Select>
          </FormGroup>
        </div>
        <Button variant="primary" onClick={calcularMasivo} disabled={!periodoId || cargando} style={{ width: '100%', padding: 14, fontSize: 15 }}>
          <Play size={18} style={{ marginRight: 8 }} />
          {cargando ? 'Calculando nómina de todos los empleados...' : 'Calcular nómina completa'}
        </Button>
      </Card>

      {resultado && (
        <>
          {/* Resumen */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Empleados Procesados', valor: resultado.totalEmpleados,              color: '#0ea5e9', suffix: '' },
              { label: 'Total Neto a Pagar',   valor: `$${resultado.totalNeto.toFixed(2)}`,  color: '#22c55e', suffix: '' },
              { label: 'Costo Total Empresa',  valor: `$${resultado.totalCostoEmpresa.toFixed(2)}`, color: '#f59e0b', suffix: '' },
              { label: 'CFDIs Timbrados',      valor: resultado.empleados.filter(e => e.estado === 'timbrado').length, color: '#8b5cf6', suffix: ` / ${resultado.totalEmpleados}` },
            ].map(({ label, valor, color, suffix }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', borderBottom: `4px solid ${color}` }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{valor}<span style={{ fontSize: 16, color: '#94a3b8' }}>{suffix}</span></div>
              </div>
            ))}
          </div>

          {/* Barra de progreso timbrado */}
          {timbrando && (
            <Card style={{ marginBottom: 24, border: '1px solid #c4b5fd', background: '#faf5ff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#5b21b6', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Receipt size={18} /> Procesando timbrado masivo ante el SAT...
                </span>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#7c3aed' }}>{progreso.actual} de {progreso.total} empleados</span>
              </div>
              <div style={{ background: '#ede9fe', borderRadius: 20, height: 12, overflow: 'hidden' }}>
                <div style={{
                  background: 'linear-gradient(90deg, #8b5cf6, #c084fc)', height: '100%',
                  width: `${(progreso.actual / progreso.total) * 100}%`,
                  transition: 'width 0.3s ease', borderRadius: 20
                }} />
              </div>
            </Card>
          )}

          {/* Botón timbrar todos */}
          {!timbrando && resultado.empleados.some(e => e.estado === 'calculado') && (
            <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', padding: 20, borderRadius: 12, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <Button
                onClick={timbrarTodos}
                style={{
                  padding: '12px 24px', fontSize: 15, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', border: 'none'
                }}
              >
                <Receipt size={18} style={{ marginRight: 8 }} />
                Timbrar todos los recibos (CFDI)
              </Button>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#64748b' }}>
                {resultado.empleados.filter(e => e.estado === 'calculado').length} empleados están listos para ser timbrados.
              </span>
            </div>
          )}

          {/* Lista de empleados */}
          <Card title="Detalle por empleado">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Encabezado de tabla */}
              <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 120px 120px 120px 100px 40px', gap: 16, padding: '0 16px 8px', fontSize: 12, fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                <div>CÓDIGO</div>
                <div>EMPLEADO</div>
                <div style={{ textAlign: 'right' }}>PERCEPCIONES</div>
                <div style={{ textAlign: 'right' }}>DEDUCCIONES</div>
                <div style={{ textAlign: 'right' }}>NETO A PAGAR</div>
                <div style={{ textAlign: 'center' }}>ESTADO</div>
                <div></div>
              </div>

              {resultado.empleados.map((emp, i) => {
                const c = estadoColor[emp.estado] || estadoColor.pendiente;
                const isOpen = expandido === emp.empleadoId;
                return (
                  <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', transition: 'all 0.2s ease', boxShadow: isOpen ? '0 4px 12px rgba(0,0,0,0.05)' : 'none' }}>
                    
                    {/* Fila principal */}
                    <div
                      onClick={() => setExpandido(isOpen ? null : emp.empleadoId)}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '100px 1fr 120px 120px 120px 100px 40px',
                        gap: 16, padding: '16px',
                        background: isOpen ? '#f8fafc' : '#fff',
                        cursor: 'pointer', alignItems: 'center'
                      }}
                    >
                      <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748b', fontWeight: 500 }}>{emp.codigoEmpleado}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{emp.nombreCompleto}</div>
                      <div style={{ fontSize: 13, color: '#16a34a', fontWeight: 600, textAlign: 'right' }}>${emp.totalPercepciones.toFixed(2)}</div>
                      <div style={{ fontSize: 13, color: '#dc2626', fontWeight: 600, textAlign: 'right' }}>${emp.totalDeducciones.toFixed(2)}</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#0ea5e9', textAlign: 'right' }}>${emp.netoPagar.toFixed(2)}</div>
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ background: c.bg, color: c.color, fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20 }}>
                          {c.label}
                        </span>
                      </div>
                      <div style={{ color: '#94a3b8', display: 'flex', justifyContent: 'center' }}>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                    </div>

                    {/* Detalle expandible */}
                    {isOpen && (
                      <div style={{ borderTop: '1px solid #e2e8f0', padding: '24px', background: '#fafafa' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginBottom: 20 }}>
                          
                          {/* Percepciones */}
                          <div style={{ background: '#fff', border: '1px solid #dcfce7', borderRadius: 8, padding: 16 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginBottom: 12, display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #dcfce7', paddingBottom: 8 }}>
                              <span>PERCEPCIONES</span>
                              <span>MONTO</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {emp.percepciones.map((p, j) => (
                                <div key={j} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                  <span style={{ color: '#475569' }}>{p.concepto}</span>
                                  <span style={{ color: '#16a34a', fontWeight: 600 }}>${p.monto.toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Deducciones */}
                          <div style={{ background: '#fff', border: '1px solid #fee2e2', borderRadius: 8, padding: 16 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#991b1b', marginBottom: 12, display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #fee2e2', paddingBottom: 8 }}>
                              <span>DEDUCCIONES</span>
                              <span>MONTO</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                              {emp.deducciones.map((d, j) => (
                                <div key={j} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                  <span style={{ color: '#475569' }}>{d.concepto}</span>
                                  <span style={{ color: '#dc2626', fontWeight: 600 }}>${d.monto.toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <Alert type="info" style={{ marginBottom: 16 }}>
                          <span style={{ fontWeight: 600 }}>Detalle de ISR:</span> {emp.detalleISR}
                        </Alert>

                        {emp.uuid && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px dashed #cbd5e1', marginBottom: 16 }}>
                            <FileText size={18} color="#64748b" />
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>FOLIO FISCAL (UUID)</div>
                              <div style={{ fontSize: 13, fontFamily: 'monospace', color: '#0f172a' }}>{emp.uuid}</div>
                            </div>
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: 12 }}>
                          {emp.estado === 'calculado' && (
                            <Button
                              onClick={async () => {
                                try {
                                  const res = await cfdiService.timbrar(emp.empleadoId, periodoId);
                                  setResultado(prev => ({
                                    ...prev,
                                    empleados: prev.empleados.map(e =>
                                      e.empleadoId === emp.empleadoId
                                        ? { ...e, estado: 'timbrado', uuid: res.data.uuid }
                                        : e
                                    )
                                  }));
                                } catch {}
                              }}
                              style={{ background: '#7c3aed', color: '#fff' }}
                            >
                              <Receipt size={16} style={{ marginRight: 8 }} />
                              Timbrar CFDI Individual
                            </Button>
                          )}
                          <Button variant="outline" onClick={() => descargarRecibo(emp.empleadoId)}>
                            <Download size={16} style={{ marginRight: 8 }} />
                            Descargar recibo PDF
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}