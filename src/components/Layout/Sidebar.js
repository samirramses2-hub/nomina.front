import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Building2, Banknote, FileText, 
  Wallet, Users, Calculator, HelpCircle, 
  ChevronUp, ChevronDown, Database 
} from 'lucide-react';

const MENU_GRUPOS = [
  {
    id: 'mi-espacio',
    label: 'Mi Espacio',
    icon: LayoutDashboard,
    items: [
      { to: '/portal', label: 'Mi Portal', roles: ['Empleado'] },
      { to: '/constancias', label: 'Mis Documentos', roles: ['Empleado'] },
    ]
  },
  {
    id: 'general',
    label: 'General',
    icon: LayoutDashboard,
    items: [
      { to: '/dashboard',  label: 'Dashboard',     roles: ['Administrador','Contador','RRHH','Capturista','SoloLectura'] },
      { to: '/directivo',  label: 'Modo directivo', roles: ['Administrador'] },
      { to: '/chat-ia',    label: '✦ Asistente IA', roles: ['Administrador','Contador','RRHH'] },
    ]
  },
  {
    id: 'empresa',
    label: 'Empresa',
    icon: Building2,
    items: [
      { to: '/empresas',   label: 'Empresas',       roles: ['Administrador','Contador'] },
      { to: '/empleados',  label: 'Empleados',      roles: ['Administrador','Contador','RRHH'] },
      { to: '/usuarios',   label: 'Usuarios',       roles: ['Administrador'] },
      { to: '/multiempresa', label: 'Multiempresa', roles: ['Administrador'] },
      { to: '/departamentos', label: 'Departamentos', roles: ['Administrador', 'Contador', 'RRHH'] },
    ]
  },
  {
    id: 'nomina',
    label: 'Nómina',
    icon: Banknote,
    items: [
      { to: '/periodos',             label: 'Periodos',          roles: ['Administrador','Contador'] },
      { to: '/generacion-periodos',  label: 'Generar periodos',  roles: ['Administrador','Contador'] },
      { to: '/carga-masiva',         label: 'Carga masiva',      roles: ['Administrador','Contador','Capturista'] },
      { to: '/nomina',               label: 'Pre-Nómina y Cálculo', roles: ['Administrador','Contador','Capturista'] },
      { to: '/procesamiento',        label: 'Procesar todos',    roles: ['Administrador','Contador'] },
      { to: '/cierre',               label: 'Cierre automático', roles: ['Administrador','Contador'] },
    ]
  },
  {
    id: 'fiscal',
    label: 'Fiscal y CFDI',
    icon: FileText,
    items: [
      { to: '/cola-timbrado', label: 'Cola de Timbrado', roles: ['Administrador', 'Contador'] },
      { to: '/cancelacion', label: 'Cancelación de CFDI', roles: ['Administrador', 'Contador'] },
      { to: '/conciliacion', label: 'Auditoría SAT', roles: ['Administrador', 'Contador'] },
      { to: '/sua-descarga', label: 'Descarga SUA', roles: ['Administrador', 'Contador'] },
      { to: '/polizas',        label: 'Pólizas contables', roles: ['Administrador','Contador'] },
      { to: '/auditor',        label: 'Auditor fiscal',    roles: ['Administrador','Contador'] },
      { to: '/sua', label: 'IMSS / SUA', roles: ['Administrador', 'Contador'] },
      { to: '/notificaciones', label: 'Notificaciones', roles: ['Administrador', 'Contador'] },
      { to: '/ajuste-isr', label: 'Ajuste Anual ISR', roles: ['Administrador', 'Contador'] },
    ]
  },
  {
    id: 'pagos',
    label: 'Pagos y reportes',
    icon: Wallet,
    items: [
      { to: '/pagos',    label: 'Dispersión SPEI', roles: ['Administrador','Contador'] },
      { to: '/reportes', label: 'Reportes',        roles: ['Administrador','Contador','RRHH','SoloLectura'] },
    ]
  },
  {
    id: 'rrhh',
    label: 'RH y prestaciones',
    icon: Users,
    items: [
      { to: '/vacaciones',         label: 'Vacaciones',         roles: ['Administrador','Contador','RRHH'] },
      { to: '/historial-salarial', label: 'Historial salarial', roles: ['Administrador','Contador','RRHH'] },
      { to: '/imss-movimientos',   label: 'Movimientos IMSS',   roles: ['Administrador','Contador'] },
      { to: '/ptu',                label: 'Cálculo PTU',        roles: ['Administrador','Contador'] },
      { to: '/finiquito',          label: 'Finiquito',          roles: ['Administrador','Contador','RRHH'] },
      { to: '/onboarding', label: 'Alta Rápida (CSF)', roles: ['Administrador', 'RRHH'] },
      { to: '/empleados', label: 'Directorio', roles: ['Administrador', 'Contador', 'RRHH', 'Capturista'] },
      { to: '/asistencia-admin', label: 'Asistencia Avanzada', roles: ['Administrador', 'RRHH'] },
      { to: '/herramientas/generador', label: 'Constancias y Contratos', roles: ['Administrador', 'Contador', 'RRHH'] },
      { to: '/herramientas/calculadora-inversa', label: 'Calculadora de Ofertas', roles: ['Administrador', 'Contador', 'RRHH'] },
      { to: '/constancias', label: 'Constancias y docs', roles: ['Administrador', 'Contador', 'RRHH'] },
      { to: '/predictor-ia', label: 'Predictor IA (Rotación)', roles: ['Administrador', 'RRHH'] },
      { to: '/portal', label: 'Portal del Empleado', roles: ['Administrador', 'RRHH'] },
      { to: '/reloj-checador', label: 'Reloj Checador (Kiosko)', roles: ['Administrador', 'RRHH'] },
    ]
  },
  {
    id: 'configuracion',
    label: 'Configuración',
    icon: Database,
    items: [
      { to: '/motor-reglas', label: 'Motor de Reglas', roles: ['Administrador', 'RRHH'] },
      { to: '/backups', label: 'Respaldos', roles: ['Administrador'] },
    ]
  },
  {
    id: 'simulacion',
    label: 'Simulación',
    icon: Calculator,
    items: [
      { to: '/simulador',          label: 'Simulador rápido',   roles: ['Administrador','Contador','RRHH'] },
      { to: '/simulacion-avanzada',label: 'Simulación avanzada',roles: ['Administrador','Contador','RRHH'] },
    ]
  },
  {
    id: 'ayuda',
    label: 'Ayuda',
    icon: HelpCircle,
    items: [
      { to: '/ayuda',    label: 'Guía del sistema',  roles: ['Administrador','Contador','RRHH','Capturista','SoloLectura'] },
      { to: '/atajos',   label: 'Atajos rápidos',    roles: ['Administrador','Contador','RRHH','Capturista','SoloLectura'] },
    ]
  },
];

export default function Sidebar() {
  const { usuario } = useAuth();
  const location = useLocation();
  const [grupoAbierto, setGrupoAbierto] = useState('');

  useEffect(() => {
    const grupo = MENU_GRUPOS.find(g => g.items.some(i => location.pathname === i.to));
    if (grupo) {
      setGrupoAbierto(grupo.id);
    }
  }, [location.pathname]);

  if (!usuario) return null;

  return (
    <nav style={{
      width: 260, 
      background: '#0f172a', 
      color: '#fff',
      display: 'flex', 
      flexDirection: 'column',
      flexShrink: 0, 
      overflowY: 'auto',
      boxShadow: '4px 0 15px rgba(0,0,0,0.1)',
      zIndex: 10
    }}>
      {/* Logo */}
      <div className="sidebar-logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 20px 16px', marginBottom: 16 }}>
        <img src="/logo.png" alt="Logo" style={{ width: '100%', maxHeight: 110, objectFit: 'contain', marginBottom: 2 }} onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
        <div style={{ display: 'block', color: '#f8fafc', fontWeight: 900, fontFamily: "'Montserrat', sans-serif", fontSize: 19, textAlign: 'center', lineHeight: 1.1, letterSpacing: '1px' }}>
          CONTALIX<br/>
          <span style={{color: '#38bdf8', fontSize: 13, fontWeight: 700, letterSpacing: '3px'}}>NÓMINA</span>
        </div>
      </div>

      {/* Grupos del menú */}
      <div style={{ flex: 1, padding: '8px 12px' }}>
        {MENU_GRUPOS.map(grupo => {
          const itemsVisibles = grupo.items.filter(i => i.roles.includes(usuario.rol));
          if (!itemsVisibles.length) return null;

          const estaAbierto  = grupoAbierto === grupo.id;
          const tieneActivo  = itemsVisibles.some(i => location.pathname === i.to);

          const IconComponent = grupo.icon;

          return (
            <div key={grupo.id} style={{ marginBottom: '4px' }}>
              {/* Header del grupo */}
              <div
                onClick={() => setGrupoAbierto(estaAbierto ? '' : grupo.id)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', cursor: 'pointer',
                  background: tieneActivo ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <IconComponent size={18} color={tieneActivo ? '#38bdf8' : '#64748b'} strokeWidth={tieneActivo ? 2.5 : 2} />
                  <span style={{
                    fontSize: 13, fontWeight: tieneActivo ? 600 : 500,
                    color: tieneActivo ? '#f1f5f9' : '#94a3b8'
                  }}>
                    {grupo.label}
                  </span>
                </div>
                {estaAbierto ? (
                  <ChevronUp size={16} color="#64748b" />
                ) : (
                  <ChevronDown size={16} color="#64748b" />
                )}
              </div>

              {/* Items del grupo */}
              {estaAbierto && (
                <div style={{ padding: '4px 0 4px 14px', marginTop: '2px' }}>
                  {itemsVisibles.map(({ to, label }) => {
                    const activo = location.pathname === to;
                    return (
                      <NavLink key={to} to={to} style={{
                        display: 'block',
                        padding: '8px 16px 8px 18px',
                        fontSize: 13,
                        color: activo ? '#38bdf8' : '#64748b',
                        fontWeight: activo ? 600 : 500,
                        textDecoration: 'none',
                        borderLeft: activo ? '2px solid #38bdf8' : '2px solid #1e293b',
                        transition: 'all 0.15s ease'
                      }}>
                        {label}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
