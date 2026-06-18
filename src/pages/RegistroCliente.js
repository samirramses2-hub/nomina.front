import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function RegistroCliente() {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    nombreEmpresa: '',
    nombreUsuario: '',
    email: '',
    password: ''
  });
  const [codigo, setCodigo] = useState('');
  
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!form.nombreEmpresa || !form.nombreUsuario || !form.email || !form.password) {
      setError('Por favor, completa todos los campos.');
      return;
    }
    setLoading(true); setError(''); setMsg('');
    try {
      const res = await authService.registroCliente(form);
      setMsg(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data || 'Hubo un error al registrar.');
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    if (!codigo || codigo.length < 6) {
      setError('Por favor ingresa el código completo.');
      return;
    }
    setLoading(true); setError(''); setMsg('');
    try {
      const res = await authService.verificarEmail({ email: form.email, codigo });
      login(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data || 'Código incorrecto o error de verificación.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0f172a',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
    }}>
      <div style={{
        background: '#1e293b', borderRadius: 16, padding: 40,
        width: '100%', maxWidth: 450, boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ color: '#f8fafc', fontWeight: 900, fontSize: 24 }}>CONTALIX NÓMINA</div>
          <div style={{ fontSize: 14, color: '#38bdf8', marginTop: 4 }}>Registro de Nueva Empresa</div>
        </div>

        {error && (
          <div style={{ background: '#FAECE7', color: '#712B13', borderRadius: 6, padding: '12px', fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}
        
        {msg && (
          <div style={{ background: '#dcfce7', color: '#166534', borderRadius: 6, padding: '12px', fontSize: 13, marginBottom: 16 }}>
            {msg}
          </div>
        )}

        {step === 1 && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Nombre de la Empresa</label>
              <input
                type="text"
                value={form.nombreEmpresa}
                onChange={e => setForm({ ...form, nombreEmpresa: e.target.value })}
                placeholder="Ej. Mi Empresa S.A de C.V"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Tu Nombre Completo</label>
              <input
                type="text"
                value={form.nombreUsuario}
                onChange={e => setForm({ ...form, nombreUsuario: e.target.value })}
                placeholder="Juan Pérez"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Correo Electrónico</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="admin@empresa.com"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>Contraseña</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', outline: 'none' }}
              />
            </div>

            <button
              onClick={handleRegister}
              disabled={loading}
              style={{ width: '100%', padding: '12px', borderRadius: 8, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: '#0ea5e9', color: '#fff', fontSize: 14, fontWeight: 600, marginBottom: 16 }}
            >
              {loading ? 'Registrando...' : 'Crear Cuenta'}
            </button>
            
            <div style={{ textAlign: 'center' }}>
              <span onClick={() => navigate('/login')} style={{ fontSize: 13, color: '#38bdf8', cursor: 'pointer' }}>
                ¿Ya tienes cuenta? Inicia sesión
              </span>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p style={{ color: '#cbd5e1', fontSize: 14, marginBottom: 24, textAlign: 'center' }}>
              Hemos enviado un código de 6 dígitos a <strong>{form.email}</strong>. Ingrésalo a continuación para activar tu cuenta.
            </p>
            
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6, textAlign: 'center' }}>Código de Verificación</label>
              <input
                type="text"
                value={codigo}
                onChange={e => setCodigo(e.target.value)}
                placeholder="123456"
                maxLength={6}
                style={{ width: '100%', padding: '14px', borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#f1f5f9', outline: 'none', fontSize: 24, textAlign: 'center', letterSpacing: 8 }}
              />
            </div>

            <button
              onClick={handleVerify}
              disabled={loading}
              style={{ width: '100%', padding: '12px', borderRadius: 8, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: '#22c55e', color: '#fff', fontSize: 14, fontWeight: 600 }}
            >
              {loading ? 'Verificando...' : 'Verificar e Ingresar'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
