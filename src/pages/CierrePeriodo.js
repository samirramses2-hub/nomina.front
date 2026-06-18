import { useState, useEffect } from 'react';
import { empresasService, periodosService, cierreService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import Alert from '../components/Alert';
import { ShieldCheck, PlayCircle, CheckCircle2, AlertTriangle, Info, Check, XCircle } from 'lucide-react';

export default function CierrePeriodo() {
  const [empresas, setEmpresas]     = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [periodoId, setPeriodoId]   = useState('');
  const [verificacion, setVerificacion] = useState(null);
  const [resultado, setResultado]   = useState(null);
  const [paso, setPaso]             = useState(0);
  const [ejecutando, setEjecutando] = useState(false);

  useEffect(() => {
    empresasService.getAll().then(r => {
      setEmpresas(r.data);
      if (r.data.length > 0) seleccionarEmpresa(r.data[0].id);
    }).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setVerificacion(null); setResultado(null); setPaso(0);
    if (!id) {
      setPeriodos([]);
      return;
    }
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data.filter(p => p.estado === 1));
  };

  const verificar = async () => {
    if (!periodoId) return;
    setPaso(1); setVerificacion(null); setResultado(null);
    const res = await cierreService.verificar(periodoId);
    setVerificacion(res.data);
    setPaso(2);
  };

  const ejecutar = async () => {
    if (!window.confirm(`¿Confirmas el cierre del periodo?\n\nEsto calculará, timbrará y cerrará el periodo para todos los empleados.\n\nEsta acción no se puede deshacer.`)) return;
    setEjecutando(true); setPaso(3);
    try {
      const res = await cierreService.ejecutar(periodoId);
      setResultado(res.data);
      setPaso(4);
    } catch { setPaso(2); }
    setEjecutando(false);
  };

  const nivelColor = {
    danger:  { bg: '#fef2f2', border: '#fca5a5', color: '#dc2626', icon: <XCircle size={16} /> },
    warning: { bg: '#fffbeb', border: '#fcd34d', color: '#d97706', icon: <AlertTriangle size={16} /> },
    info:    { bg: '#f0f9ff', border: '#bae6fd', color: '#0284c7', icon: <Info size={16} /> },
  };

  const pasos = [
    { num: 1, label: 'Selección' },
    { num: 2, label: 'Verificación' },
    { num: 3, label: 'Procesando' },
    { num: 4, label: 'Completado' },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Cierre automático de periodo</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Verifica la información, calcula la nómina, ejecuta el timbrado y cierra el periodo fiscalmente en un solo flujo continuo.
      </p>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, padding: '0 16px' }}>
        {pasos.map((p, i) => (
          <div key={p.num} style={{ display: 'flex', alignItems: 'center', flex: i < pasos.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700,
                background: paso >= p.num ? '#0ea5e9' : '#f1f5f9',
                color: paso >= p.num ? '#fff' : '#94a3b8',
                boxShadow: paso === p.num ? '0 0 0 4px #e0f2fe' : 'none',
                transition: 'all 0.3s ease'
              }}>
                {paso > p.num ? <Check size={20} /> : p.num}
              </div>
              <div style={{ 
                fontSize: 12, fontWeight: paso >= p.num ? 600 : 500, 
                color: paso >= p.num ? '#0f172a' : '#94a3b8', 
                position: 'absolute', top: 48, whiteSpace: 'nowrap' 
              }}>
                {p.label}
              </div>
            </div>
            {i < pasos.length - 1 && (
              <div style={{ flex: 1, height: 3, background: paso > p.num ? '#0ea5e9' : '#e2e8f0', margin: '0 12px', borderRadius: 2, transition: 'all 0.3s ease' }} />
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 40 }}>
        {/* Paso 1 — Selección */}
        <Card title="Paso 1: Selección del periodo" style={{ marginBottom: 24, opacity: paso > 1 ? 0.7 : 1, transition: 'opacity 0.3s' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <FormGroup label="Empresa">
              <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
                <option value="">Seleccionar...</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
              </Select>
            </FormGroup>
            <FormGroup label="Periodo a cerrar (Abierto)">
              <Select value={periodoId} onChange={e => { setPeriodoId(e.target.value); setVerificacion(null); setResultado(null); setPaso(0); }} disabled={!empresaId}>
                <option value="">Seleccionar...</option>
                {periodos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.descripcion} ({new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')})
                  </option>
                ))}
              </Select>
            </FormGroup>
          </div>
          <Button variant="primary" onClick={verificar} disabled={!periodoId || paso >= 3} style={{ width: '100%' }}>
            <ShieldCheck size={18} style={{ marginRight: 8 }} />
            Verificar integridad del periodo
          </Button>
        </Card>

        {/* Paso 2 — Verificación */}
        {verificacion && paso >= 2 && (
          <Card title="Paso 2: Resultado de verificación" style={{ marginBottom: 24, opacity: paso > 2 ? 0.7 : 1, transition: 'opacity 0.3s' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
              {[
                { label: 'Empresa',       valor: verificacion.empresa,                            color: '#0ea5e9' },
                { label: 'Empleados',     valor: verificacion.totalEmpleados,                     color: '#22c55e' },
                { label: 'Total Neto',    valor: `$${verificacion.totalNeto.toFixed(2)}`,          color: '#f59e0b' },
                { label: 'Costo Empresa', valor: `$${verificacion.totalCosto.toFixed(2)}`,         color: '#ef4444' },
              ].map(({ label, valor, color }) => (
                <div key={label} style={{ background: '#f8fafc', borderRadius: 12, padding: 16, borderLeft: `4px solid ${color}`, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{valor}</div>
                </div>
              ))}
            </div>

            {verificacion.alertas.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: '#334155', margin: 0 }}>Alertas detectadas:</h3>
                {verificacion.alertas.map((a, i) => {
                  const c = nivelColor[a.tipo] || nivelColor.info;
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.bg, border: `1px solid ${c.border}`, borderRadius: 8, padding: '12px 16px', fontSize: 13, color: c.color }}>
                      {c.icon}
                      <span style={{ fontWeight: 500 }}>{a.mensaje}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {verificacion.alertas.length === 0 && (
              <Alert type="success" style={{ marginBottom: 24 }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Periodo verificado exitosamente</div>
                No se encontraron anomalías. El periodo está completamente listo para procesarse y cerrarse.
              </Alert>
            )}

            {!resultado && (
              <Button
                variant="primary"
                onClick={ejecutar}
                disabled={ejecutando || !verificacion.listo}
                style={{
                  width: '100%', padding: 14, fontSize: 15,
                  background: verificacion.listo ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : '#e2e8f0',
                  color: verificacion.listo ? '#fff' : '#94a3b8', border: 'none'
                }}
              >
                <PlayCircle size={20} style={{ marginRight: 8 }} />
                {ejecutando ? 'Ejecutando proceso de cierre...' : 'Calcular, Timbrar y Cerrar Periodo'}
              </Button>
            )}
          </Card>
        )}

        {/* Paso 3 — Procesando */}
        {ejecutando && (
          <Card style={{ marginBottom: 24, textAlign: 'center', padding: '40px 20px', background: '#faf5ff', border: '1px solid #e9d5ff' }}>
            <div className="spinner" style={{ margin: '0 auto 20px', width: 40, height: 40, border: '4px solid #e9d5ff', borderTop: '4px solid #9333ea', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#6b21a8', marginBottom: 8 }}>Procesando nómina en curso...</div>
            <div style={{ fontSize: 14, color: '#9333ea' }}>Calculando montos, timbrando recibos ante el SAT y cerrando fiscalmente el periodo.<br/>Por favor, no cierres esta ventana.</div>
          </Card>
        )}

        {/* Paso 4 — Resultado */}
        {resultado && (
          <Card title="Paso 4: Resumen de Cierre">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, padding: 20, background: resultado.cerrado ? '#f0fdf4' : '#fffbeb', borderRadius: 12, border: `1px solid ${resultado.cerrado ? '#bbf7d0' : '#fde68a'}` }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background: resultado.cerrado ? '#22c55e' : '#f59e0b',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff'
              }}>
                {resultado.cerrado ? <CheckCircle2 size={28} /> : <AlertTriangle size={28} />}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: resultado.cerrado ? '#166534' : '#92400e' }}>
                  {resultado.cerrado ? 'Periodo cerrado correctamente' : 'Cierre completado con advertencias/errores'}
                </div>
                <div style={{ fontSize: 14, color: resultado.cerrado ? '#15803d' : '#b45309', marginTop: 4 }}>
                  <strong>{resultado.timbrados}</strong> empleados timbrados exitosamente · <strong>{resultado.errores}</strong> errores detectados
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#334155', margin: '0 0 4px 0' }}>Detalle por empleado:</h3>
              {resultado.resultados.map((r, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '16px', borderRadius: 8,
                  background: r.estado === 'timbrado' ? '#f8fafc' : '#fef2f2',
                  border: `1px solid ${r.estado === 'timbrado' ? '#e2e8f0' : '#fca5a5'}`
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{r.nombre}</div>
                    {r.uuid && <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#16a34a', marginTop: 4 }}>UUID: {r.uuid}</div>}
                    {r.error && <div style={{ fontSize: 12, color: '#dc2626', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}><XCircle size={14} /> {r.error}</div>}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#0ea5e9', marginBottom: 6 }}>${r.neto.toFixed(2)}</div>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '4px 12px', borderRadius: 20,
                      background: r.estado === 'timbrado' ? '#dcfce7' : '#fee2e2',
                      color: r.estado === 'timbrado' ? '#166534' : '#991b1b',
                      textTransform: 'uppercase'
                    }}>
                      {r.estado}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}