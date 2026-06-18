import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, Search, LogOut, User } from 'lucide-react';

export default function Topbar() {
  const { usuario, logout } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [notificacionesAbiertas, setNotificacionesAbiertas] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  if (!usuario) return null;

  return (
    <header style={{
      height: 64,
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 5
    }}>
      {/* Buscador */}
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '20px', padding: '6px 16px', gap: '8px', color: '#64748b' }}>
          <Search size={16} />
          <input 
            type="text" 
            placeholder="Buscar empleados, reportes..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, width: 250 }}
          />
        </div>
        {busqueda.length > 0 && (
          <div style={{ position: 'absolute', top: '120%', left: 0, right: 0, background: '#fff', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', padding: '12px' }}>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>Buscando resultados para "{busqueda}"...</div>
            <div style={{ fontSize: 13, color: '#0ea5e9', cursor: 'pointer', padding: '4px 0' }}>Ver todos los empleados</div>
            <div style={{ fontSize: 13, color: '#0ea5e9', cursor: 'pointer', padding: '4px 0' }}>Ir a Reportes de Nómina</div>
          </div>
        )}
      </div>

      {/* Acciones de usuario */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ position: 'relative' }}>
          <button onClick={() => setNotificacionesAbiertas(!notificacionesAbiertas)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', position: 'relative', display: 'flex' }}>
            <Bell size={20} />
            <span style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, background: '#ef4444', borderRadius: '50%' }}></span>
          </button>
          
          {notificacionesAbiertas && (
            <div style={{ position: 'absolute', top: '150%', right: -50, width: 300, background: '#fff', borderRadius: '10px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', zIndex: 10 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', fontWeight: 600, fontSize: 14 }}>Notificaciones Recientes</div>
              <div style={{ padding: 12 }}>
                <div style={{ fontSize: 13, color: '#1e293b', marginBottom: 12, display: 'flex', gap: 8 }}>
                  <div style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%', marginTop: 4 }}></div>
                  <div>Timbrado masivo completado exitosamente (Periodo 2).</div>
                </div>
                <div style={{ fontSize: 13, color: '#1e293b', marginBottom: 12, display: 'flex', gap: 8 }}>
                  <div style={{ width: 8, height: 8, background: '#0ea5e9', borderRadius: '50%', marginTop: 4 }}></div>
                  <div>Un empleado descargó su contrato PDF.</div>
                </div>
                <div style={{ fontSize: 13, color: '#1e293b', display: 'flex', gap: 8 }}>
                  <div style={{ width: 8, height: 8, background: '#f59e0b', borderRadius: '50%', marginTop: 4 }}></div>
                  <div>Alerta del Predictor: 2 empleados con alto riesgo de rotación.</div>
                </div>
              </div>
              <div style={{ padding: '8px 0', borderTop: '1px solid #f1f5f9', textAlign: 'center', cursor: 'pointer', color: '#0ea5e9', fontSize: 13, fontWeight: 500 }}>
                Marcar todas como leídas
              </div>
            </div>
          )}
        </div>

        <div style={{ height: 32, width: '1px', background: '#e2e8f0' }}></div>

        {/* Perfil */}
        <div style={{ position: 'relative' }}>
          <div 
            onClick={() => setMenuAbierto(!menuAbierto)}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          >
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{usuario.nombre}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>{usuario.rol}</div>
            </div>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: '#e0f2fe', color: '#0369a1',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, border: '2px solid #bae6fd'
            }}>
              {usuario.nombre?.charAt(0).toUpperCase()}
            </div>
          </div>

          {menuAbierto && (
            <div style={{
              position: 'absolute', top: '120%', right: 0, width: 200,
              background: '#fff', borderRadius: '10px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              border: '1px solid #e2e8f0', overflow: 'hidden'
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: 12, color: '#64748b' }}>Conectado como</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', wordBreak: 'break-all' }}>{usuario.email}</div>
              </div>
              <div style={{ padding: '8px' }}>
                <button style={{
                  width: '100%', padding: '8px 12px', background: 'none', border: 'none',
                  display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                  fontSize: 13, color: '#475569', borderRadius: '6px', textAlign: 'left'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <User size={16} />
                  Mi perfil
                </button>
                <button 
                  onClick={logout}
                  style={{
                  width: '100%', padding: '8px 12px', background: 'none', border: 'none',
                  display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                  fontSize: 13, color: '#ef4444', borderRadius: '6px', textAlign: 'left',
                  marginTop: '4px'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#fef2f2'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <LogOut size={16} />
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
