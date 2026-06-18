import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate  = useNavigate();
  const { login } = useAuth();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showRecover, setShowRecover] = useState(false);
  const [recoverMsg, setRecoverMsg] = useState('');

  const handleLogin = async () => {
    if (!form.email || !form.password) { setError('Completa todos los campos.'); return; }
    setLoading(true); setError('');
    try {
      const res = await authService.login(form);
      login(res.data);
      navigate('/');
    } catch {
      setError('Email o contraseña incorrectos.');
    }
    setLoading(false);
  };

  const handleRecover = async () => {
    if (!form.email) { setError('Ingresa tu correo primero.'); return; }
    setLoading(true); setError(''); setRecoverMsg('');
    try {
      const res = await authService.recuperarPassword({ email: form.email });
      setRecoverMsg(res.data.tempPassword ? `Contraseña temporal: ${res.data.tempPassword}` : res.data.message);
    } catch {
      setError('Error al intentar recuperar la contraseña.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0f172a',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: '#1e293b', borderRadius: 16, padding: 40,
        width: 380, boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
            <img src="/logo.png" alt="CONTALIX NOMINA" style={{ width: '85%', maxHeight: 110, objectFit: 'contain', marginBottom: 2 }} onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='block'; }} />
            <div style={{ display: 'block', color: '#f8fafc', fontWeight: 900, fontFamily: "'Montserrat', sans-serif", fontSize: 24, textAlign: 'center', lineHeight: 1.1, letterSpacing: '1px' }}>
              CONTALIX<br/>
              <span style={{color: '#38bdf8', fontSize: 15, fontWeight: 700, letterSpacing: '3px'}}>NÓMINA</span>
            </div>
          </div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Sistema de nómina inteligente</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>
            Correo electrónico
          </label>
          <input
            type="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="admin@nomina.com"
            style={{
              width: '100%', padding: '10px 14px', borderRadius: 8,
              border: '1px solid #334155', background: '#0f172a',
              color: '#f1f5f9', fontSize: 14, outline: 'none'
            }}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>
            Contraseña
          </label>
          <input
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="••••••••"
            style={{
              width: '100%', padding: '10px 14px', borderRadius: 8,
              border: '1px solid #334155', background: '#0f172a',
              color: '#f1f5f9', fontSize: 14, outline: 'none'
            }}
          />
        </div>

        {error && (
          <div style={{
            background: '#FAECE7', color: '#712B13',
            borderRadius: 6, padding: '8px 12px',
            fontSize: 13, marginBottom: 16
          }}>
            {error}
          </div>
        )}

        {recoverMsg && (
          <div style={{
            background: '#dcfce7', color: '#166534',
            borderRadius: 6, padding: '8px 12px',
            fontSize: 13, marginBottom: 16
          }}>
            {recoverMsg}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <span 
            onClick={() => setShowRecover(!showRecover)} 
            style={{ fontSize: 12, color: '#38bdf8', cursor: 'pointer' }}
          >
            ¿Olvidaste tu contraseña?
          </span>
        </div>

        <button
          onClick={showRecover ? handleRecover : handleLogin}
          disabled={loading}
          style={{
            width: '100%', padding: '12px', borderRadius: 8,
            border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            background: '#0ea5e9', color: '#fff',
            fontSize: 14, fontWeight: 600
          }}
        >
          {loading ? 'Procesando...' : (showRecover ? 'Recuperar contraseña' : 'Iniciar sesión')}
        </button>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 13, marginBottom: 16 }}>
            <span style={{ color: '#94a3b8' }}>¿Nueva empresa? </span>
            <span 
              onClick={() => navigate('/registro')} 
              style={{ color: '#0ea5e9', cursor: 'pointer', fontWeight: 600 }}
            >
              Regístrate aquí
            </span>
          </div>

          <div style={{ fontSize: 11, color: '#475569' }}>Roles disponibles</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            {['Administrador', 'Contador', 'RRHH', 'Capturista', 'Solo lectura'].map(r => (
              <span key={r} style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 20,
                background: '#0f172a', color: '#64748b', border: '1px solid #1e293b'
              }}>{r}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}