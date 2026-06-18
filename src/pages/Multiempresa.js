import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { empresasService, multiempresaService } from '../services/api';
import { jwtDecode } from 'jwt-decode';

const ROLES_EMPRESA = [
  { value: 1, label: 'Administrador', color: '#712B13', bg: '#FAECE7' },
  { value: 2, label: 'Contador',      color: '#0C447C', bg: '#E6F1FB' },
  { value: 3, label: 'Capturista',    color: '#633806', bg: '#FAEEDA' },
  { value: 4, label: 'Solo lectura',  color: '#444441', bg: '#F1EFE8' },
];

export default function Multiempresa() {
  const { usuario, login } = useAuth();
  const [tab, setTab]               = useState('dashboard');
  const [dashboard, setDashboard]   = useState(null);
  const [usuarios, setUsuarios]     = useState([]);
  const [empresas, setEmpresas]     = useState([]);

  const [mensaje, setMensaje]       = useState(null);
  const [form, setForm]             = useState({ usuarioId: '', empresaId: '', rol: 2 });

  const usuarioId = usuario ? parseInt(jwtDecode(localStorage.getItem('token') || '').nameid || 0) : 0;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [dash, usrs, emps] = await Promise.all([
        multiempresaService.dashboard(usuarioId),
        multiempresaService.usuariosEmpresas(),
        empresasService.getAll()
      ]);
      setDashboard(dash.data);
      setUsuarios(usrs.data);
      setEmpresas(emps.data);
    } catch {}
  };

  const mostrarMensaje = (texto, tipo = 'exito') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 4000);
  };

  const asignar = async () => {
    if (!form.usuarioId || !form.empresaId) return;
    try {
      const res = await multiempresaService.asignar({
        usuarioId: parseInt(form.usuarioId),
        empresaId: parseInt(form.empresaId),
        rol:       parseInt(form.rol)
      });
      mostrarMensaje(res.data.mensaje);
      cargarDatos();
    } catch (e) { mostrarMensaje(e.response?.data || 'Error', 'error'); }
  };

  const revocar = async (uid, eid, nombre, empresa) => {
    if (!window.confirm(`¿Revocar acceso de ${nombre} a ${empresa}?`)) return;
    await multiempresaService.revocar(uid, eid);
    mostrarMensaje('Acceso revocado correctamente.');
    cargarDatos();
  };

  const cambiarContexto = async (empId) => {
    try {
      const res = await multiempresaService.cambiarEmpresa({ usuarioId, empresaId: empId });
      const decoded = jwtDecode(res.data.token);
      login({
        token:     res.data.token,
        nombre:    decoded.name || usuario?.nombre,
        email:     decoded.email || usuario?.email,
        rol:       decoded.role || usuario?.rol,
        empresaId: empId
      });
      mostrarMensaje(`Contexto cambiado a ${res.data.empresaActiva}`);
    } catch { mostrarMensaje('Error al cambiar empresa', 'error'); }
  };

  const fmt = (n) => `$${parseFloat(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  if (usuario?.rol !== 'Administrador')
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
        Solo los administradores pueden gestionar el acceso multiempresa.
      </div>
    );

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Multiempresa</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Gestiona el acceso de contadores y usuarios a múltiples empresas desde una sola cuenta.
      </p>

      {mensaje && (
        <div style={{
          background: mensaje.tipo === 'exito' ? '#f0fdf4' : '#fef2f2',
          border: `1px solid ${mensaje.tipo === 'exito' ? '#86efac' : '#fca5a5'}`,
          borderRadius: 8, padding: '10px 16px', marginBottom: 16,
          fontSize: 13, color: mensaje.tipo === 'exito' ? '#166534' : '#991b1b'
        }}>
          {mensaje.texto}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#f1f5f9', padding: 4, borderRadius: 8, width: 'fit-content' }}>
        {[
          { id: 'dashboard', label: 'Dashboard global' },
          { id: 'accesos',   label: 'Gestionar accesos' },
          { id: 'usuarios',  label: 'Usuarios y empresas' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '7px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 500,
            background: tab === t.id ? '#fff' : 'transparent',
            color: tab === t.id ? '#1e293b' : '#64748b',
            boxShadow: tab === t.id ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
          }}>{t.label}</button>
        ))}
      </div>

      {/* Dashboard global */}
      {tab === 'dashboard' && dashboard && (
        <>
          {/* KPIs globales */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Empresas activas',    valor: dashboard.totalEmpresas,  color: '#0ea5e9' },
              { label: 'Total empleados',     valor: dashboard.totalEmpleados, color: '#22c55e' },
              { label: 'Costo total nómina',  valor: fmt(dashboard.costoTotal),color: '#7c3aed' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}` }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color }}>{valor}</div>
              </div>
            ))}
          </div>

          {/* Tarjetas por empresa */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {dashboard.empresas.map((emp, i) => (
              <div key={i} style={{
                background: '#fff', borderRadius: 12, overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                border: emp.alertas.total > 0 ? '1px solid #fde68a' : '1px solid #e2e8f0'
              }}>
                {/* Header */}
                <div style={{ background: '#1e293b', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{emp.empresa}</div>
                    <div style={{ fontSize: 11, color: '#64748b', fontFamily: 'monospace' }}>{emp.rfc}</div>
                  </div>
                  <button
                    onClick={() => cambiarContexto(emp.empresaId)}
                    style={{
                      padding: '5px 12px', borderRadius: 6, border: 'none',
                      background: '#0ea5e9', color: '#fff', cursor: 'pointer', fontSize: 11
                    }}
                  >
                    Ir a empresa →
                  </button>
                </div>

                {/* Métricas */}
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
                    {[
                      { label: 'Empleados', valor: emp.empleadosActivos, color: '#22c55e' },
                      { label: 'Costo periodo', valor: fmt(emp.costoUltimoPeriodo), color: '#7c3aed' },
                      { label: 'Periodos abiertos', valor: emp.periodosAbiertos, color: emp.periodosAbiertos > 1 ? '#ef4444' : '#0ea5e9' },
                    ].map(({ label, valor, color }) => (
                      <div key={label} style={{ background: '#f8fafc', borderRadius: 6, padding: 10, textAlign: 'center' }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color }}>{valor}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>{label}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>
                    Último periodo: <span style={{ color: '#374151', fontWeight: 500 }}>{emp.ultimoPeriodo}</span>
                    <span style={{
                      marginLeft: 8, fontSize: 10, padding: '1px 6px', borderRadius: 10,
                      background: emp.estadoUltimoPeriodo === 'Abierto' ? '#dcfce7' : '#f1f5f9',
                      color: emp.estadoUltimoPeriodo === 'Abierto' ? '#166534' : '#64748b'
                    }}>{emp.estadoUltimoPeriodo}</span>
                  </div>

                  {/* Alertas */}
                  {emp.alertas.total > 0 && (
                    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 6, padding: '6px 10px', fontSize: 11, color: '#854d0e' }}>
                      ⚠️ {emp.alertas.sinClabe > 0 && `${emp.alertas.sinClabe} sin CLABE`}
                      {emp.alertas.sinClabe > 0 && emp.alertas.salarioMinimo > 0 && ' · '}
                      {emp.alertas.salarioMinimo > 0 && `${emp.alertas.salarioMinimo} con salario menor al mínimo`}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Gestionar accesos */}
      {tab === 'accesos' && (
        <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20, alignItems: 'start' }}>

          {/* Formulario asignación */}
          <div className="card">
            <h2>Asignar acceso</h2>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Usuario</label>
              <select value={form.usuarioId} onChange={e => setForm(p => ({ ...p, usuarioId: e.target.value }))}>
                <option value="">Seleccionar...</option>
                {usuarios.filter(u => u.rol !== 'Administrador').map(u => (
                  <option key={u.id} value={u.id}>{u.nombre} — {u.rol}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Empresa</label>
              <select value={form.empresaId} onChange={e => setForm(p => ({ ...p, empresaId: e.target.value }))}>
                <option value="">Seleccionar...</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Rol en esta empresa</label>
              <select value={form.rol} onChange={e => setForm(p => ({ ...p, rol: e.target.value }))}>
                {ROLES_EMPRESA.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <button className="btn-primary" onClick={asignar} disabled={!form.usuarioId || !form.empresaId} style={{ width: '100%' }}>
              Asignar acceso
            </button>

            <div style={{ marginTop: 16, background: '#eff6ff', borderRadius: 8, padding: 12, fontSize: 12, color: '#1d4ed8' }}>
              <strong>Roles disponibles:</strong><br/>
              <strong>Administrador</strong> → acceso total<br/>
              <strong>Contador</strong> → nómina, CFDI, reportes<br/>
              <strong>Capturista</strong> → incidencias y carga masiva<br/>
              <strong>Solo lectura</strong> → solo consultas
            </div>
          </div>

          {/* Accesos actuales */}
          <div className="card">
            <h2>Accesos configurados</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {usuarios.filter(u => u.rol !== 'Administrador' && u.empresas?.length > 0).map((u, i) => (
                <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ background: '#f8fafc', padding: '10px 14px', display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{u.nombre}</span>
                      <span style={{ fontSize: 11, color: '#64748b', marginLeft: 8 }}>{u.email}</span>
                    </div>
                    <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, background: '#e2e8f0', color: '#64748b' }}>
                      {u.rol}
                    </span>
                  </div>
                  <div style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(u.empresas || []).map((emp, j) => {
                      const rolCfg = ROLES_EMPRESA.find(r => r.label === emp.rol) || ROLES_EMPRESA[1];
                      return (
                        <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: '#f8fafc', borderRadius: 6 }}>
                          <div>
                            <span style={{ fontSize: 12, fontWeight: 500 }}>{emp.nombre}</span>
                            <span style={{ fontSize: 10, marginLeft: 8, padding: '1px 6px', borderRadius: 10, background: rolCfg.bg, color: rolCfg.color }}>
                              {emp.rol}
                            </span>
                          </div>
                          {emp.id > 0 && (
                            <button onClick={() => revocar(u.id, emp.id, u.nombre, emp.nombre)} style={{
                              padding: '3px 10px', borderRadius: 4, border: 'none',
                              background: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontSize: 11
                            }}>
                              Revocar
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Usuarios y empresas */}
      {tab === 'usuarios' && (
        <div className="card">
          <h2>Mapa de accesos — usuarios y empresas</h2>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol global</th>
                  {empresas.map(e => (
                    <th key={e.id} style={{ textAlign: 'center', fontSize: 10, maxWidth: 100 }}>
                      {e.razonSocial.substring(0, 15)}...
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{u.nombre}</div>
                      <div style={{ fontSize: 10, color: '#94a3b8' }}>{u.email}</div>
                    </td>
                    <td>
                      <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 10, background: '#f1f5f9', color: '#64748b' }}>
                        {u.rol}
                      </span>
                    </td>
                    {empresas.map(emp => {
                      const tieneAcceso = u.rol === 'Administrador' ||
                        (u.empresas || []).some(e => e.id === emp.id);
                      const rolEmp = (u.empresas || []).find(e => e.id === emp.id);
                      const cfg = ROLES_EMPRESA.find(r => r.label === rolEmp?.rol) || null;
                      return (
                        <td key={emp.id} style={{ textAlign: 'center' }}>
                          {tieneAcceso ? (
                            <span style={{
                              fontSize: 10, padding: '2px 8px', borderRadius: 10,
                              background: u.rol === 'Administrador' ? '#f1f5f9' : (cfg?.bg || '#f1f5f9'),
                              color: u.rol === 'Administrador' ? '#64748b' : (cfg?.color || '#64748b')
                            }}>
                              {u.rol === 'Administrador' ? 'Admin' : (rolEmp?.rol || '✓')}
                            </span>
                          ) : (
                            <span style={{ color: '#e2e8f0' }}>—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}