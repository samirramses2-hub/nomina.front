import { useState, useEffect } from 'react';
import { authService, empresasService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 1, label: 'Administrador', color: '#712B13', bg: '#FAECE7' },
  { value: 2, label: 'Contador',      color: '#0C447C', bg: '#E6F1FB' },
  { value: 3, label: 'RRHH',          color: '#27500A', bg: '#EAF3DE' },
  { value: 4, label: 'Capturista',    color: '#633806', bg: '#FAEEDA' },
  { value: 5, label: 'Solo lectura',  color: '#444441', bg: '#F1EFE8' },
];

export default function Usuarios() {
  const { usuario }           = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [form, setForm]         = useState({ nombre: '', email: '', password: '', rol: 4, empresaId: '' });
  const [error, setError]       = useState('');
  const [exito, setExito]       = useState('');

  useEffect(() => {
    authService.usuarios().then(r => setUsuarios(r.data)).catch(() => {});
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const crear = async () => {
    if (!form.nombre || !form.email || !form.password) { setError('Todos los campos son obligatorios.'); return; }
    setError(''); setExito('');
    try {
      await authService.register({
        ...form,
        empresaId: form.empresaId ? parseInt(form.empresaId) : null
      });
      setExito('Usuario creado correctamente.');
      setForm({ nombre: '', email: '', password: '', rol: 4, empresaId: '' });
      authService.usuarios().then(r => setUsuarios(r.data));
    } catch { setError('Error al crear usuario. El email puede estar duplicado.'); }
  };

  if (usuario?.rol !== 'Administrador')
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
        No tienes permisos para ver esta sección.
      </div>
    );

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Usuarios y roles</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h2>Nuevo usuario</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre completo</label>
              <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Juan García" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="usuario@empresa.com" />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="form-group">
              <label>Rol</label>
              <select value={form.rol} onChange={e => setForm({ ...form, rol: parseInt(e.target.value) })}>
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Empresa (opcional — deja vacío para acceso a todas)</label>
              <select value={form.empresaId} onChange={e => setForm({ ...form, empresaId: e.target.value })}>
                <option value="">Todas las empresas</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
              </select>
            </div>
          </div>
          {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{error}</p>}
          {exito && <p style={{ color: '#22c55e', fontSize: 13, marginBottom: 12 }}>{exito}</p>}
          <button className="btn-primary" onClick={crear}>Crear usuario</button>
        </div>

        <div className="card">
          <h2>Usuarios registrados</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {usuarios.map((u, i) => {
              const rol = ROLES.find(r => r.label === u.rol) || ROLES[4];
              return (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 14px', borderRadius: 8, background: '#f8fafc',
                  border: '1px solid #e2e8f0'
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>{u.nombre}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{u.email}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{u.empresa}</div>
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 500, padding: '3px 10px', borderRadius: 20,
                    background: rol.bg, color: rol.color
                  }}>
                    {u.rol}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}