import { useState, useEffect } from 'react';
import { asistenciaService, empleadosService } from '../services/api';
import { Clock, LogIn, LogOut, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RelojChecador() {
  const [codigo, setCodigo] = useState('');
  const [horaLocal, setHoraLocal] = useState(new Date());
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setHoraLocal(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getEmpleadoIdByCodigo = async (codigoStr) => {
    // En un sistema real, el QR tendría el ID o llamaríamos a un endpoint de búsqueda
    // Para simplificar, obtenemos todos los empleados y filtramos (solo demo)
    const res = await empleadosService.getAll();
    const empleados = res.data;
    // Buscamos por CodigoEmpleado (ej: EMP-001) o ID directo si el usuario teclea "1"
    const emp = empleados.find(e => e.codigoEmpleado === codigoStr || e.id.toString() === codigoStr);
    return emp ? emp.id : null;
  };

  const handleEntrada = async () => {
    if (!codigo) return;
    setLoading(true); setMensaje(null); setError(null);
    try {
      const empId = await getEmpleadoIdByCodigo(codigo);
      if (!empId) { setError('Empleado no encontrado.'); setLoading(false); return; }
      
      const res = await asistenciaService.registrarEntrada({
        empleadoId: empId,
        metodo: 'Kiosko'
      });
      setMensaje({ texto: res.data.mensaje, tipo: 'success', detalles: `Hora: ${res.data.horaEntrada}` });
      setCodigo('');
    } catch (e) {
      setError(e.response?.data || 'Error al registrar entrada.');
    } finally {
      setLoading(false);
    }
  };

  const handleSalida = async () => {
    if (!codigo) return;
    setLoading(true); setMensaje(null); setError(null);
    try {
      const empId = await getEmpleadoIdByCodigo(codigo);
      if (!empId) { setError('Empleado no encontrado.'); setLoading(false); return; }

      const res = await asistenciaService.registrarSalida({
        empleadoId: empId,
        metodo: 'Kiosko'
      });
      setMensaje({ texto: res.data.mensaje, tipo: 'success', detalles: `Trabajado: ${res.data.horasTrabajadas} hrs` });
      setCodigo('');
    } catch (e) {
      setError(e.response?.data || 'Error al registrar salida.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}>
      
      <div style={{ position: 'absolute', top: 20, right: 20 }}>
        <button onClick={() => navigate('/login')} style={{ background: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' }}>
          Volver al Sistema
        </button>
      </div>

      <div style={{ background: '#1e293b', padding: 40, borderRadius: 24, border: '1px solid #334155', width: '100%', maxWidth: 500, textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
        <div style={{ width: 80, height: 80, background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <Clock size={40} />
        </div>
        
        <h1 style={{ color: '#f8fafc', fontSize: 48, margin: '0 0 8px 0', fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>
          {horaLocal.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </h1>
        <p style={{ color: '#94a3b8', margin: '0 0 32px 0', fontSize: 18 }}>
          {horaLocal.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>

        <div style={{ marginBottom: 32 }}>
          <label style={{ display: 'block', color: '#94a3b8', marginBottom: 8, fontSize: 14 }}>Escanea tu QR o ingresa tu ID</label>
          <input 
            type="text" 
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ej: EMP-001"
            style={{ width: '100%', padding: 16, borderRadius: 12, background: '#0f172a', border: '2px solid #38bdf8', color: '#f8fafc', fontSize: 18, textAlign: 'center', outline: 'none' }}
            autoFocus
          />
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <button 
            onClick={handleEntrada}
            disabled={loading || !codigo}
            style={{ flex: 1, padding: 16, borderRadius: 12, border: 'none', background: '#22c55e', color: 'white', fontSize: 16, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading || !codigo ? 0.5 : 1 }}
          >
            <LogIn size={20} /> Entrada
          </button>
          
          <button 
            onClick={handleSalida}
            disabled={loading || !codigo}
            style={{ flex: 1, padding: 16, borderRadius: 12, border: 'none', background: '#ef4444', color: 'white', fontSize: 16, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading || !codigo ? 0.5 : 1 }}
          >
            <LogOut size={20} /> Salida
          </button>
        </div>

        {mensaje && (
          <div style={{ marginTop: 24, padding: 16, background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
            <CheckCircle size={24} style={{ flexShrink: 0 }} />
            <div>
              <p style={{ margin: '0 0 4px 0', fontWeight: 600 }}>{mensaje.texto}</p>
              <p style={{ margin: 0, fontSize: 14, opacity: 0.8 }}>{mensaje.detalles}</p>
            </div>
          </div>
        )}

        {error && (
          <div style={{ marginTop: 24, padding: 16, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
            <AlertCircle size={24} style={{ flexShrink: 0 }} />
            <p style={{ margin: 0, fontWeight: 600 }}>{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
