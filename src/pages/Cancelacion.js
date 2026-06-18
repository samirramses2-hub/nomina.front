import { useState, useEffect } from 'react';
import { empresasService, cancelacionService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import Alert from '../components/Alert';
import { Ban, Search, FileX, XCircle, AlertTriangle, FileText, X, RefreshCw } from 'lucide-react';

const MOTIVOS = [
  {
    clave: '01',
    label: 'Comprobante emitido con errores con relación',
    desc:  'El CFDI tiene errores pero se emitirá uno nuevo en sustitución. Requiere UUID del CFDI sustituto.',
    requiereUUID: true,
    color: '#d97706',
    bg:    '#fffbeb',
    border: '#fcd34d'
  },
  {
    clave: '02',
    label: 'Comprobante emitido con errores sin relación',
    desc:  'El CFDI tiene errores y NO se emitirá uno nuevo. No requiere sustitución.',
    requiereUUID: false,
    color: '#dc2626',
    bg:    '#fef2f2',
    border: '#fca5a5'
  },
  {
    clave: '03',
    label: 'No se llevó a cabo la operación',
    desc:  'La operación representada por el CFDI nunca se realizó.',
    requiereUUID: false,
    color: '#6d28d9',
    bg:    '#f5f3ff',
    border: '#ddd6fe'
  },
  {
    clave: '04',
    label: 'Operación nominativa relacionada en factura global',
    desc:  'Aplica cuando la operación está incluida en una factura global (RESICO).',
    requiereUUID: false,
    color: '#0284c7',
    bg:    '#f0f9ff',
    border: '#bae6fd'
  },
];

export default function Cancelacion() {
  const [empresas, setEmpresas]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [cfdis, setCfdis]           = useState([]);
  const [filtro, setFiltro]         = useState('todos');
  const [cfdiSeleccionado, setCFDI] = useState(null);
  const [motivo, setMotivo]         = useState('');
  const [uuidSust, setUUIDSust]     = useState('');
  const [justificacion, setJust]    = useState('');
  const [cancelando, setCancelando] = useState(false);
  const [mensaje, setMensaje]       = useState(null);
  const [busqueda, setBusqueda]     = useState('');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const cargar = async (id) => {
    setEmpresaId(id); setCfdis([]); setCFDI(null); setMensaje(null);
    if (!id) return;
    const res = await cancelacionService.getCFDIs(id);
    setCfdis(res.data);
  };

  const cancelar = async () => {
    if (!cfdiSeleccionado || !motivo) return;
    const motivoInfo = MOTIVOS.find(m => m.clave === motivo);
    if (motivoInfo?.requiereUUID && !uuidSust) {
      setMensaje({ tipo: 'error', texto: 'El motivo 01 requiere el UUID del CFDI sustituto.' });
      return;
    }
    if (!window.confirm(`¿Confirmas la cancelación del CFDI?\n\nUUID: ${cfdiSeleccionado.uuid}\nMotivo: ${motivo} — ${motivoInfo?.label}\n\nEsta acción no se puede deshacer.`))
      return;

    setCancelando(true); setMensaje(null);
    try {
      const res = await cancelacionService.cancelar(cfdiSeleccionado.id, {
        motivo, uuidSustitucion: uuidSust || null, justificacion
      });
      setMensaje({ tipo: 'exito', texto: res.data.mensaje });
      setCFDI(null); setMotivo(''); setUUIDSust(''); setJust('');
      const updated = await cancelacionService.getCFDIs(empresaId);
      setCfdis(updated.data);
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.response?.data?.error || 'Error al cancelar.' });
    }
    setCancelando(false);
  };

  const motivoInfo  = MOTIVOS.find(m => m.clave === motivo);
  const cfdisFiltrados = cfdis.filter(c => {
    const porEstado = filtro === 'todos' || c.estado.toLowerCase() === filtro;
    const porBusqueda = !busqueda ||
      c.uuid.toLowerCase().includes(busqueda.toLowerCase()) ||
      c.empleado.toLowerCase().includes(busqueda.toLowerCase());
    return porEstado && porBusqueda;
  });

  const vigentes   = cfdis.filter(c => c.estado === 'Vigente').length;
  const cancelados = cfdis.filter(c => c.estado === 'Cancelado').length;

  return (
    <div>
      <style>{`
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Cancelación de CFDI ante el SAT</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Gestiona la cancelación de recibos de nómina cumpliendo con los lineamientos del SAT. 
        El receptor tiene 72 horas para aceptar o rechazar la solicitud de cancelación.
      </p>

      <div style={{ maxWidth: 400, marginBottom: 24 }}>
        <FormGroup label="Empresa">
          <Select value={empresaId} onChange={e => cargar(e.target.value)}>
            <option value="">Seleccionar empresa...</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
          </Select>
        </FormGroup>
      </div>

      {empresaId && (
        <>
          {/* Mensaje */}
          {mensaje && (
            <Alert type={mensaje.tipo === 'exito' ? 'success' : 'error'} style={{ marginBottom: 20 }}>
              {mensaje.texto}
            </Alert>
          )}

          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total de CFDIs', valor: cfdis.length, color: '#0ea5e9', bg: '#f0f9ff', border: '#bae6fd' },
              { label: 'Vigentes',       valor: vigentes,     color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
              { label: 'Cancelados',     valor: cancelados,   color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
            ].map(({ label, valor, color, bg, border }) => (
              <div key={label} style={{ background: bg, borderRadius: 12, padding: 20, border: `1px solid ${border}`, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>{label}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color }}>{valor}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: cfdiSeleccionado ? '1fr 400px' : '1fr', gap: 24, alignItems: 'start', transition: 'all 0.3s' }}>

            {/* Lista de CFDIs */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={20} color="#64748b" /> Historial de CFDIs
                </h2>
                <div style={{ display: 'flex', gap: 8, background: '#f1f5f9', padding: 4, borderRadius: 8 }}>
                  {['todos', 'vigente', 'cancelado'].map(f => (
                    <button key={f} onClick={() => setFiltro(f)} style={{
                      padding: '6px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
                      fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                      background: filtro === f ? '#fff' : 'transparent',
                      color: filtro === f ? '#0f172a' : '#64748b',
                      boxShadow: filtro === f ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                    }}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ position: 'relative', marginBottom: 16 }}>
                <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  placeholder="Buscar por UUID o nombre del empleado..."
                  style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14, outline: 'none', transition: 'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor = '#3b82f6'}
                  onBlur={e => e.target.style.borderColor = '#cbd5e1'}
                />
              </div>

              {cfdisFiltrados.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
                  <FileX size={32} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
                  <p style={{ color: '#64748b', fontSize: 14, margin: 0, fontWeight: 500 }}>
                    No hay CFDIs que coincidan con la búsqueda.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '600px', overflowY: 'auto', paddingRight: 4 }}>
                  {cfdisFiltrados.map((c, i) => (
                    <div
                      key={i}
                      onClick={() => c.cancelable ? setCFDI(c) : null}
                      style={{
                        padding: '16px', borderRadius: 10,
                        border: `1px solid ${cfdiSeleccionado?.id === c.id ? '#3b82f6' : '#e2e8f0'}`,
                        background: cfdiSeleccionado?.id === c.id ? '#eff6ff' :
                                    c.estado === 'Cancelado' ? '#f8fafc' : '#fff',
                        cursor: c.cancelable ? 'pointer' : 'default',
                        opacity: c.estado === 'Cancelado' ? 0.8 : 1,
                        transition: 'all 0.2s',
                        boxShadow: cfdiSeleccionado?.id === c.id ? '0 0 0 2px rgba(59, 130, 246, 0.2)' : '0 1px 2px rgba(0,0,0,0.02)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>
                            {c.empleado}
                          </div>
                          <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#475569', background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, display: 'inline-block' }}>
                            {c.uuid}
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                          <span style={{
                            fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20,
                            background: c.estado === 'Vigente' ? '#dcfce7' : '#fee2e2',
                            color: c.estado === 'Vigente' ? '#166534' : '#991b1b',
                            textTransform: 'uppercase', letterSpacing: '0.5px'
                          }}>
                            {c.estado}
                          </span>
                          <span style={{ fontSize: 15, fontWeight: 800, color: '#0ea5e9' }}>
                            ${parseFloat(c.total).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span><strong>Periodo:</strong> {c.periodo}</span>
                        <span><strong>Timbrado:</strong> {c.fechaTimbrado}</span>
                      </div>
                      {c.motivo === 'Cancelacion' && (
                        <div style={{ fontSize: 12, color: '#b91c1c', marginTop: 8, background: '#fef2f2', padding: '6px 10px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <XCircle size={14} /> Cancelado — Motivo: {c.motivoCancelacion} · {c.fechaCancelacion}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Panel de cancelación */}
            {cfdiSeleccionado && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                
                {/* CFDI Seleccionado Preview */}
                <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', borderRadius: 12, padding: '20px', color: '#fff', position: 'relative', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                  <div style={{ position: 'absolute', top: -20, right: -20, opacity: 0.1 }}><FileText size={100} /></div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>CFDI Seleccionado para Cancelación</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{cfdiSeleccionado.empleado}</div>
                  <div style={{ fontSize: 13, fontFamily: 'monospace', color: '#cbd5e1', marginBottom: 12, wordBreak: 'break-all', background: 'rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: 4 }}>
                    {cfdiSeleccionado.uuid}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 15, color: '#4ade80', fontWeight: 800 }}>
                      ${parseFloat(cfdiSeleccionado.total).toFixed(2)}
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>
                      {cfdiSeleccionado.periodo}
                    </div>
                  </div>
                  <button onClick={() => setCFDI(null)} style={{
                    position: 'absolute', top: 12, right: 12, padding: 6, borderRadius: '50%',
                    border: 'none', background: 'rgba(255,255,255,0.1)',
                    color: '#cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s'
                  }} title="Deseleccionar">
                    <X size={16} />
                  </button>
                </div>

                <Card>
                  <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Ban size={18} color="#dc2626" /> Proceso de Cancelación
                  </h2>
                  
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 8 }}>Motivo SAT</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {MOTIVOS.map(m => (
                        <div
                          key={m.clave}
                          onClick={() => { setMotivo(m.clave); setUUIDSust(''); }}
                          style={{
                            padding: '12px', borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s',
                            border: `2px solid ${motivo === m.clave ? m.color : '#e2e8f0'}`,
                            background: motivo === m.clave ? m.bg : '#fff',
                            boxShadow: motivo === m.clave ? `0 0 0 3px ${m.color}20` : 'none'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{
                              fontSize: 12, fontWeight: 800, padding: '2px 8px', borderRadius: 4,
                              background: motivo === m.clave ? m.color : '#f1f5f9',
                              color: motivo === m.clave ? '#fff' : '#64748b'
                            }}>
                              {m.clave}
                            </span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{m.label}</span>
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4, marginLeft: 36 }}>{m.desc}</div>
                          {m.requiereUUID && motivo === m.clave && (
                            <div style={{ fontSize: 11, color: m.color, marginTop: 8, marginLeft: 36, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <AlertTriangle size={12} /> Requiere UUID sustituto
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {motivoInfo?.requiereUUID && (
                    <div style={{ marginBottom: 16, background: '#fffbeb', padding: 12, borderRadius: 8, border: '1px solid #fcd34d' }}>
                      <FormGroup label="UUID del CFDI sustituto">
                        <input
                          value={uuidSust}
                          onChange={e => setUUIDSust(e.target.value)}
                          placeholder="Ingrese el UUID que corrige el error..."
                          style={{ width: '100%', padding: '10px 12px', borderRadius: 6, border: '1px solid #d1d5db', fontFamily: 'monospace', fontSize: 13, outline: 'none' }}
                        />
                      </FormGroup>
                    </div>
                  )}

                  <div style={{ marginBottom: 20 }}>
                    <FormGroup label="Justificación interna (Opcional)">
                      <textarea
                        value={justificacion}
                        onChange={e => setJust(e.target.value)}
                        placeholder="Descripción para control interno..."
                        rows={2}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 14, outline: 'none', resize: 'vertical' }}
                      />
                    </FormGroup>
                  </div>

                  <Alert type="warning" style={{ marginBottom: 20, fontSize: 12 }}>
                    <strong>Aviso importante:</strong> El receptor tiene 72 horas para aceptar o rechazar la cancelación a través del buzón tributario. Si rechaza, el CFDI permanece vigente.
                  </Alert>

                  <Button
                    variant="primary"
                    onClick={cancelar}
                    disabled={!motivo || cancelando || (motivoInfo?.requiereUUID && !uuidSust)}
                    style={{
                      width: '100%', padding: 14, fontSize: 15,
                      background: motivo && !cancelando && (!motivoInfo?.requiereUUID || uuidSust) ? '#dc2626' : '#e2e8f0',
                      color: motivo && !cancelando && (!motivoInfo?.requiereUUID || uuidSust) ? '#fff' : '#94a3b8',
                      border: 'none', transition: 'all 0.3s'
                    }}
                  >
                    {cancelando ? (
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <RefreshCw size={18} className="spin-slow" /> Cancelando en el SAT...
                      </span>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <Ban size={18} /> Solicitar Cancelación al SAT
                      </span>
                    )}
                  </Button>
                </Card>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}