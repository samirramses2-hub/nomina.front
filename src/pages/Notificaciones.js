import { useState, useEffect } from 'react';
import { empresasService, periodosService, notificacionesService } from '../services/api';

export default function Notificaciones() {
  const [empresas, setEmpresas]       = useState([]);
  const [periodos, setPeriodos]       = useState([]);
  const [empresaId, setEmpresaId]     = useState('');
  const [periodoId, setPeriodoId]     = useState('');
  const [resultado, setResultado]     = useState(null);
  const [enviando, setEnviando]       = useState('');
  const [historial, setHistorial]     = useState([]);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId('');
    if (!id) return;
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data);
  };

  const ejecutar = async (tipo, label) => {
    setEnviando(tipo); setResultado(null);
    try {
      let res;
      if (tipo === 'cierre')
        res = await notificacionesService.alertaCierre(parseInt(periodoId));
      else if (tipo === 'resumen')
        res = await notificacionesService.resumenNomina({
          periodoId: parseInt(periodoId),
          totalEmpleados: 3, timbrados: 3, errores: 0,
          totalNeto: 16140.80, costoEmpresa: 23784.18
        });
      else if (tipo === 'verificar')
        res = await notificacionesService.verificarAlertas();

      const entrada = {
        tipo: label,
        resultado: res.data,
        hora: new Date().toLocaleTimeString('es-MX')
      };
      setHistorial(prev => [entrada, ...prev.slice(0, 9)]);
      setResultado({ exito: true, data: res.data });
    } catch (e) {
      setResultado({ exito: false, error: e.message });
    }
    setEnviando('');
  };

  const ACCIONES = [
    {
      id:      'cierre',
      titulo:  'Alerta de cierre de periodo',
      desc:    'Envía un email a todos los contadores y administradores avisando que el periodo seleccionado está próximo a cerrar.',
      icon:    '⏰',
      color:   '#f59e0b',
      bg:      '#fffbeb',
      requierePeriodo: true
    },
    {
      id:      'resumen',
      titulo:  'Resumen de nómina procesada',
      desc:    'Envía un resumen ejecutivo a los contadores con totales de empleados timbrados, neto y costo empresa.',
      icon:    '📊',
      color:   '#0ea5e9',
      bg:      '#eff6ff',
      requierePeriodo: true
    },
    {
      id:      'verificar',
      titulo:  'Verificar alertas automáticas',
      desc:    'Ejecuta todas las verificaciones: periodos a 3 días de cerrar, empleados con salario menor al mínimo.',
      icon:    '🔍',
      color:   '#22c55e',
      bg:      '#f0fdf4',
      requierePeriodo: false
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Sistema de notificaciones</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Emails automáticos a empleados y contadores. Configura tu API key de SendGrid para activarlos.
      </p>

      {/* Config SendGrid */}
      <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 16, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1e40af', marginBottom: 4 }}>
            Configuración SendGrid
          </div>
          <div style={{ fontSize: 12, color: '#3b82f6' }}>
            Sin API key configurada → los emails se simulan en la consola del backend.<br/>
            Para activar emails reales: agrega tu API key en <code>appsettings.json → SendGrid:ApiKey</code>
          </div>
        </div>
        <a href="https://sendgrid.com" target="_blank" rel="noreferrer" style={{
          padding: '8px 16px', borderRadius: 6, background: '#1d4ed8',
          color: '#fff', textDecoration: 'none', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap'
        }}>
          Obtener API key →
        </a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>

        {/* Panel principal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Selección */}
          <div className="card">
            <h2>Configuración</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Empresa</label>
                <select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
                  <option value="">Seleccionar...</option>
                  {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Periodo (para alertas de cierre)</label>
                <select value={periodoId} onChange={e => setPeriodoId(e.target.value)} disabled={!empresaId}>
                  <option value="">Seleccionar...</option>
                  {periodos.map(p => (
                    <option key={p.id} value={p.id}>
                      {new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Acciones */}
          {ACCIONES.map(accion => (
            <div key={accion.id} style={{
              background: '#fff', borderRadius: 10, padding: 20,
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              borderLeft: `4px solid ${accion.color}`,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: 20 }}>{accion.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{accion.titulo}</span>
                </div>
                <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{accion.desc}</div>
              </div>
              <button
                onClick={() => ejecutar(accion.id, accion.titulo)}
                disabled={enviando === accion.id || (accion.requierePeriodo && !periodoId)}
                style={{
                  padding: '10px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
                  background: (accion.requierePeriodo && !periodoId) ? '#e2e8f0' : accion.color,
                  color: (accion.requierePeriodo && !periodoId) ? '#94a3b8' : '#fff',
                  fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', flexShrink: 0
                }}
              >
                {enviando === accion.id ? 'Enviando...' : 'Enviar'}
              </button>
            </div>
          ))}

          {/* Resultado */}
          {resultado && (
            <div style={{
              background: resultado.exito ? '#f0fdf4' : '#fef2f2',
              border: `1px solid ${resultado.exito ? '#86efac' : '#fca5a5'}`,
              borderRadius: 8, padding: 16, fontSize: 13,
              color: resultado.exito ? '#166534' : '#991b1b'
            }}>
              {resultado.exito ? (
                <div>
                  <strong>✓ Enviado correctamente</strong>
                  {resultado.data.enviados !== undefined && (
                    <span style={{ marginLeft: 8 }}>— {resultado.data.enviados} email(s) enviado(s)</span>
                  )}
                  {resultado.data.periodosProximos !== undefined && (
                    <span style={{ marginLeft: 8 }}>— {resultado.data.periodosProximos} periodo(s) verificado(s)</span>
                  )}
                </div>
              ) : (
                <div><strong>✗ Error:</strong> {resultado.error}</div>
              )}
            </div>
          )}

          {/* Plantillas de email */}
          <div className="card">
            <h2>Plantillas configuradas</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { evento: 'CFDI timbrado',         destinatario: 'Empleado',           trigger: 'Al timbrar un CFDI exitosamente', color: '#22c55e' },
                { evento: 'Cierre próximo',         destinatario: 'Contador/Admin',     trigger: '3 días antes del cierre del periodo', color: '#f59e0b' },
                { evento: 'Error de timbrado',      destinatario: 'Contador/Admin',     trigger: 'Cuando un CFDI falla en el timbrado', color: '#ef4444' },
                { evento: 'Resumen de nómina',      destinatario: 'Contador/Admin',     trigger: 'Al completar el procesamiento masivo', color: '#0ea5e9' },
                { evento: 'Salario menor al mínimo',destinatario: 'Contador/Admin',     trigger: 'Detección automática diaria', color: '#8b5cf6' },
              ].map((p, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 0', borderBottom: i < 4 ? '1px solid #f1f5f9' : 'none'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{p.evento}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, paddingLeft: 16 }}>{p.trigger}</div>
                  </div>
                  <span style={{
                    fontSize: 10, padding: '3px 10px', borderRadius: 20,
                    background: `${p.color}15`, color: p.color, fontWeight: 500
                  }}>
                    → {p.destinatario}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel derecho — historial */}
        <div className="card">
          <h2>Historial de envíos</h2>
          {historial.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: 20 }}>
              Sin envíos en esta sesión
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {historial.map((h, i) => (
                <div key={i} style={{
                  background: '#f8fafc', borderRadius: 8, padding: '10px 12px',
                  borderLeft: '3px solid #22c55e'
                }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#1e293b', marginBottom: 2 }}>{h.tipo}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    {h.resultado.enviados !== undefined && `${h.resultado.enviados} email(s) enviado(s)`}
                    {h.resultado.periodosProximos !== undefined && `${h.resultado.periodosProximos} periodo(s)`}
                  </div>
                  <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>{h.hora}</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 16, background: '#f8fafc', borderRadius: 8, padding: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>NOTA</div>
            <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.6 }}>
              Sin API key de SendGrid, los emails aparecen en la consola del backend como:<br/>
              <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>[EMAIL SIMULADO]</code><br/><br/>
              Para activar emails reales:<br/>
              1. Crea cuenta en sendgrid.com (gratis 100/día)<br/>
              2. Crea un API key<br/>
              3. Agrégala en appsettings.json<br/>
              4. Reinicia el backend
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}