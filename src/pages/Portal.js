import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { portalService, calculoService, vacacionesService } from '../services/api';
import { LogOut, FileText, Calendar, DollarSign, TrendingUp, Download, Briefcase, Star } from 'lucide-react';
import ChatbotRH from '../components/ChatbotRH';

export default function Portal() {
  const { usuario, logout } = useAuth();
  const [data, setData]     = useState(null);
  const [cargando, setCargando] = useState(true);
  const [modalVacaciones, setModalVacaciones] = useState(false);
  const [solicitud, setSolicitud] = useState({ fechaInicio: '', fechaFin: '', diasSolicitados: 1, comentarios: '' });
  const [loadingAccion, setLoadingAccion] = useState(false);
  const empleadoId = usuario?.empleadoId || (usuario?.rol === 'Administrador' ? 1 : null);

  useEffect(() => {
    if (empleadoId) {
      portalService.get(empleadoId)
        .then(r => { setData(r.data); setCargando(false); })
        .catch(() => setCargando(false));
    } else {
      setCargando(false);
    }
  }, [usuario, empleadoId]);

  const descargarRecibo = async (periodoId) => {
    const res = await calculoService.recibo(empleadoId, periodoId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a   = document.createElement('a');
    a.href = url; a.download = `recibo_${periodoId}.pdf`;
    a.click();
  };

  const firmarRecibo = async (cfdiId) => {
    try {
      setLoadingAccion(true);
      await portalService.firmarRecibo(cfdiId);
      alert('Recibo firmado exitosamente');
      const res = await portalService.get(empleadoId);
      setData(res.data);
    } catch (e) {
      alert('Error al firmar recibo: ' + (e.response?.data || e.message));
    } finally {
      setLoadingAccion(false);
    }
  };

  const solicitarVacaciones = async (e) => {
    e.preventDefault();
    try {
      setLoadingAccion(true);
      await vacacionesService.solicitar({
        empleadoId: empleadoId,
        ...solicitud
      });
      alert('Solicitud enviada a RRHH');
      setModalVacaciones(false);
      setSolicitud({ fechaInicio: '', fechaFin: '', diasSolicitados: 1, comentarios: '' });
      const res = await portalService.get(empleadoId);
      setData(res.data);
    } catch (e) {
      alert('Error al enviar solicitud: ' + (e.response?.data || e.message));
    } finally {
      setLoadingAccion(false);
    }
  };

  if (cargando) return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: '#94a3b8', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="spinner" style={{ width: 20, height: 20, border: '2px solid #38bdf8', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        Cargando tu información...
      </div>
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!empleadoId) return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0f172a' }}>
        <div style={{ background: '#1e293b', padding: 32, borderRadius: 16, textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
          <p style={{ color: '#f87171', fontWeight: 500, marginBottom: 16 }}>Tu usuario no está vinculado a un empleado.</p>
          <button onClick={() => window.location.href = '/dashboard'} style={{ padding: '8px 24px', background: '#38bdf8', color: '#0f172a', borderRadius: 8, fontWeight: 600, border: 'none', cursor: 'pointer' }}>Volver al inicio</button>
        </div>
      </div>
      <ChatbotRH />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* Topbar flotante (Glassmorphism oscuro) */}
      <div style={{ 
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(51, 65, 85, 0.5)',
        padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/logo.png" alt="Logo" style={{ height: 36, objectFit: 'contain' }} onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
          <div style={{ display: 'none', background: '#38bdf8', color: '#0f172a', width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>C</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>CONTALIX NOMINA</div>
            <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 500 }}>Portal del Empleado</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{usuario.nombre}</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{data?.empleado.empresa}</div>
          </div>
          <button onClick={logout} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.05)', color: '#e2e8f0', cursor: 'pointer', fontSize: 13, fontWeight: 500,
            transition: 'all 0.2s'
          }}
          onMouseOver={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)'; }}
          onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#e2e8f0'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
          >
            <LogOut size={16} /> Salir
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>

        {/* Card empleado Premium */}
        {data && (
          <>
            <div style={{ 
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', 
              borderRadius: 20, padding: 32, marginBottom: 24, 
              border: '1px solid #334155', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              position: 'relative', overflow: 'hidden'
            }}>
              {/* Decoración gráfica */}
              <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, background: '#38bdf8', opacity: 0.05, borderRadius: '50%', filter: 'blur(30px)' }} />
              
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 24 }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                  <Briefcase size={36} />
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#38bdf8', fontFamily: 'monospace', marginBottom: 6, fontWeight: 600, letterSpacing: '1px' }}>{data.empleado.codigoEmpleado}</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>{data.empleado.nombreCompleto}</div>
                  <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 8, display: 'flex', gap: 16 }}>
                    <span>RFC: <strong style={{ color: '#cbd5e1' }}>{data.empleado.rfc}</strong></span>
                    <span>NSS: <strong style={{ color: '#cbd5e1' }}>{data.empleado.nss}</strong></span>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right', position: 'relative', zIndex: 1, background: 'rgba(15, 23, 42, 0.5)', padding: '16px 24px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: 12, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Antigüedad</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#38bdf8' }}>{data.empleado.antiguedadTexto}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>desde {data.empleado.fechaIngreso}</div>
              </div>
            </div>

            {/* Banner Gamificación */}
            <div style={{ 
              background: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)', borderRadius: 16, padding: '16px 24px', marginBottom: 24,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: 12, borderRadius: '50%' }}><Star size={24} color="#fff" fill="#fff" /></div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>¡Tienes 3,250 Contalix Points acumulados!</div>
                  <div style={{ fontSize: 14, opacity: 0.9 }}>Canjéalos por días libres, tarjetas de regalo o Home Office.</div>
                </div>
              </div>
              <button onClick={() => window.location.href = '/beneficios'} style={{ background: '#fff', color: '#d97706', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 800, cursor: 'pointer', transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}>
                Ir al Catálogo
              </button>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
              {[
                { label: 'Salario diario',    valor: `$${data.empleado.salarioDiario}/día`, color: '#38bdf8', icon: DollarSign },
                { label: 'Total neto acum.',  valor: `$${data.resumen.totalNeto.toFixed(2)}`, color: '#22c55e', icon: TrendingUp },
                { label: 'ISR retenido acum.',valor: `$${data.resumen.totalISR.toFixed(2)}`, color: '#f59e0b', icon: FileText },
                { label: 'Periodos pagados',  valor: data.resumen.totalPeriodos, color: '#8b5cf6', icon: Calendar },
              ].map(({ label, valor, color, icon: Icon }) => (
                <div key={label} style={{ 
                  background: '#1e293b', borderRadius: 16, padding: 20, 
                  border: '1px solid #334155', borderTop: `4px solid ${color}`,
                  transition: 'transform 0.2s', cursor: 'default'
                }}
                onMouseOver={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>{label}</div>
                    <div style={{ padding: 6, background: `${color}15`, color: color, borderRadius: 8 }}>
                      <Icon size={18} />
                    </div>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{valor}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
              {/* Vacaciones */}
              <div style={{ background: '#1e293b', borderRadius: 16, padding: 24, border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Calendar size={20} color="#38bdf8" /> Mis vacaciones
                  </div>
                  <button
                    onClick={() => setModalVacaciones(true)}
                    style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                  >
                    Solicitar
                  </button>
                </div>
                
                <div style={{ textAlign: 'center', padding: '24px 0', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ fontSize: 48, fontWeight: 800, color: '#22c55e', lineHeight: 1 }}>{data.vacaciones.disponibles}</div>
                  <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 8, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '1px' }}>Días disponibles</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                  <div style={{ background: '#0f172a', borderRadius: 10, padding: 16, textAlign: 'center', border: '1px solid #1e293b' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#f59e0b' }}>{data.vacaciones.tomados}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Tomados</div>
                  </div>
                  <div style={{ background: '#0f172a', borderRadius: 10, padding: 16, textAlign: 'center', border: '1px solid #1e293b' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#38bdf8' }}>{data.vacaciones.totales}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Totales LFT</div>
                  </div>
                </div>

                <div style={{ marginTop: 'auto' }}>
                  <div style={{ background: '#0f172a', borderRadius: 10, height: 10, overflow: 'hidden', border: '1px solid #334155', marginBottom: 16 }}>
                    <div style={{
                      background: 'linear-gradient(90deg, #22c55e 0%, #10b981 100%)', height: '100%', borderRadius: 10,
                      width: `${(data.vacaciones.disponibles / data.vacaciones.totales) * 100}%`
                    }} />
                  </div>
                  
                  {data.vacaciones.solicitudes?.length > 0 && (
                    <div style={{ borderTop: '1px solid #334155', paddingTop: 16 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 8, textTransform: 'uppercase' }}>Solicitudes Recientes</div>
                      {data.vacaciones.solicitudes.slice(0, 3).map(s => (
                        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, background: '#0f172a', padding: '8px 12px', borderRadius: 8, marginBottom: 8 }}>
                          <div>
                            <div style={{ color: '#e2e8f0' }}>{s.fechaInicio} al {s.fechaFin}</div>
                            <div style={{ color: '#64748b', fontSize: 11 }}>{s.diasSolicitados} días</div>
                          </div>
                          <div style={{ 
                            color: s.estado === 'Aprobada' ? '#22c55e' : s.estado === 'Rechazada' ? '#ef4444' : '#f59e0b',
                            fontWeight: 600
                          }}>
                            {s.estado}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Historial de recibos */}
              <div style={{ background: '#1e293b', borderRadius: 16, padding: 24, border: '1px solid #334155' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={20} color="#38bdf8" /> Mis recibos de nómina
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {data.historial.map((h, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '16px 20px', borderRadius: 12, background: '#0f172a',
                      border: '1px solid #334155', transition: 'border-color 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.borderColor = '#475569'}
                    onMouseOut={e => e.currentTarget.style.borderColor = '#334155'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0ea5e9' }}>
                          <DollarSign size={20} />
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#f8fafc' }}>{h.descripcion}</div>
                          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Depositado el {h.fechaPago}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 18, fontWeight: 800, color: '#22c55e' }}>${h.neto.toFixed(2)}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>Neto pagado</div>
                        </div>
                        
                        {h.cfdiId && !h.firmado && (
                          <button
                            onClick={() => firmarRecibo(h.cfdiId)}
                            disabled={loadingAccion}
                            style={{
                              padding: '8px 16px', borderRadius: 8, border: 'none',
                              background: '#22c55e', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: 13
                            }}
                          >
                            Firmar de Acepto
                          </button>
                        )}

                        {h.firmado && (
                          <div style={{ fontSize: 11, color: '#22c55e', background: '#22c55e20', padding: '4px 8px', borderRadius: 4 }}>
                            Firmado {h.fechaFirma}
                          </div>
                        )}

                        <button
                          onClick={() => descargarRecibo(h.periodoId)}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: 36, height: 36, borderRadius: 10, border: 'none',
                            background: '#0ea5e9', color: '#fff', cursor: 'pointer',
                            transition: 'background 0.2s'
                          }}
                          onMouseOver={e => e.currentTarget.style.background = '#0284c7'}
                          onMouseOut={e => e.currentTarget.style.background = '#0ea5e9'}
                          title="Descargar PDF"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {data.historial.length === 0 && (
                    <div style={{ textAlign: 'center', padding: 40, color: '#64748b', fontSize: 14 }}>
                      No tienes recibos de nómina disponibles.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Modal de Solicitud de Vacaciones */}
        {modalVacaciones && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
          }}>
            <div style={{ background: '#1e293b', padding: 32, borderRadius: 16, width: '100%', maxWidth: 400, border: '1px solid #334155' }}>
              <h3 style={{ color: '#f8fafc', marginTop: 0, marginBottom: 24 }}>Solicitar Vacaciones</h3>
              <form onSubmit={solicitarVacaciones}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Fecha de inicio</label>
                  <input type="date" required
                    value={solicitud.fechaInicio}
                    onChange={e => setSolicitud({ ...solicitud, fechaInicio: e.target.value })}
                    style={{ width: '100%', padding: 10, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: 8 }} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Fecha de fin</label>
                  <input type="date" required
                    value={solicitud.fechaFin}
                    onChange={e => setSolicitud({ ...solicitud, fechaFin: e.target.value })}
                    style={{ width: '100%', padding: 10, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: 8 }} />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Días a descontar</label>
                  <input type="number" required min="1"
                    value={solicitud.diasSolicitados}
                    onChange={e => setSolicitud({ ...solicitud, diasSolicitados: parseInt(e.target.value) })}
                    style={{ width: '100%', padding: 10, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: 8 }} />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>Comentarios (opcional)</label>
                  <textarea rows="3"
                    value={solicitud.comentarios}
                    onChange={e => setSolicitud({ ...solicitud, comentarios: e.target.value })}
                    style={{ width: '100%', padding: 10, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', borderRadius: 8 }} />
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setModalVacaciones(false)} style={{ padding: '10px 16px', background: 'transparent', color: '#94a3b8', border: '1px solid #334155', borderRadius: 8, cursor: 'pointer' }}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={loadingAccion} style={{ padding: '10px 16px', background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
                    {loadingAccion ? 'Enviando...' : 'Enviar Solicitud'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <ChatbotRH />
    </div>
  );
}