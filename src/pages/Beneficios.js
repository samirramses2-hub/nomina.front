import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { beneficiosService } from '../services/api';
import { ArrowLeft, Star, Award, Gift, Clock, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';

export default function Beneficios() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  const empleadoId = usuario?.empleadoId || (usuario?.rol === 'Administrador' ? 1 : null);

  useEffect(() => {
    if (empleadoId) {
      cargarDatos();
    }
  }, [usuario, empleadoId]);

  const cargarDatos = async () => {
    try {
      const res = await beneficiosService.get(empleadoId);
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const canjear = async (recompensa) => {
    if (data.saldoPuntos < recompensa.puntosCosto) {
      alert(`Necesitas ${recompensa.puntosCosto - data.saldoPuntos} puntos más para esto.`);
      return;
    }

    if (window.confirm(`¿Seguro que deseas canjear ${recompensa.puntosCosto} puntos por "${recompensa.titulo}"?`)) {
      try {
        await beneficiosService.canjear(empleadoId, recompensa.id);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
        cargarDatos();
      } catch (e) {
        alert(e.response?.data || "Error al canjear");
      }
    }
  };

  if (loading) return <div style={{ color: '#fff', padding: 40, textAlign: 'center' }}>Cargando tus beneficios...</div>;

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f8fafc', padding: '40px 24px', fontFamily: 'system-ui' }}>
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}
      
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <button onClick={() => navigate('/portal')} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', marginBottom: 24, fontSize: 14 }}>
          <ArrowLeft size={16} /> Volver al Portal
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32 }}>
          
          {/* Columna Izquierda: Nivel y Catálogo */}
          <div>
            {/* Tarjeta de Nivel */}
            <div style={{ 
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', 
              borderRadius: 24, padding: 32, border: '1px solid #334155', position: 'relative', overflow: 'hidden',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
            }}>
              <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, background: data?.nivelActual === 'Oro' ? '#f59e0b' : data?.nivelActual === 'Plata' ? '#94a3b8' : '#d97706', opacity: 0.1, borderRadius: '50%', filter: 'blur(30px)' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                <div>
                  <div style={{ fontSize: 14, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Award size={16} color={data?.nivelActual === 'Oro' ? '#f59e0b' : '#94a3b8'} />
                    Nivel {data?.nivelActual}
                  </div>
                  <div style={{ fontSize: 48, fontWeight: 800, color: '#fff', lineHeight: 1, display: 'flex', alignItems: 'center', gap: 12 }}>
                    {data?.saldoPuntos.toLocaleString()} <span style={{ fontSize: 16, fontWeight: 600, color: '#38bdf8' }}>Contalix Points</span>
                  </div>
                </div>
                <div style={{ width: 64, height: 64, background: 'rgba(56, 189, 248, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Star size={32} color="#38bdf8" fill="#38bdf8" />
                </div>
              </div>

              <div style={{ marginTop: 32, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#cbd5e1', marginBottom: 8 }}>
                  <span>Progreso al siguiente nivel</span>
                  <span>{data?.progresoNivel}% ({data?.puntosSiguienteNivel.toLocaleString()} pts)</span>
                </div>
                <div style={{ background: '#0f172a', height: 8, borderRadius: 8, overflow: 'hidden', border: '1px solid #334155' }}>
                  <div style={{ background: 'linear-gradient(90deg, #38bdf8 0%, #818cf8 100%)', height: '100%', width: `${data?.progresoNivel}%`, borderRadius: 8 }} />
                </div>
              </div>
            </div>

            {/* Catálogo de Recompensas */}
            <h2 style={{ fontSize: 20, marginTop: 40, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Gift size={24} color="#f59e0b" /> Catálogo de Beneficios Flexibles
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
              {data?.catalogo.map(item => {
                const alcanzable = data.saldoPuntos >= item.puntosCosto;
                return (
                  <div key={item.id} style={{ 
                    background: '#1e293b', borderRadius: 16, padding: 20, border: `1px solid ${alcanzable ? item.color + '50' : '#334155'}`,
                    display: 'flex', flexDirection: 'column', transition: 'transform 0.2s',
                    opacity: alcanzable ? 1 : 0.6
                  }}
                  onMouseOver={e => alcanzable && (e.currentTarget.style.transform = 'translateY(-4px)')}
                  onMouseOut={e => alcanzable && (e.currentTarget.style.transform = 'translateY(0)')}
                  >
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{item.icono}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{item.titulo}</div>
                    <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16, flex: 1 }}>{item.descripcion}</div>
                    
                    <button 
                      onClick={() => canjear(item)}
                      disabled={!alcanzable}
                      style={{ 
                        width: '100%', padding: '10px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 14,
                        background: alcanzable ? item.color : '#334155', color: '#fff', cursor: alcanzable ? 'pointer' : 'not-allowed',
                        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8
                      }}>
                      {item.puntosCosto.toLocaleString()} pts
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Columna Derecha: Historial */}
          <div>
            <div style={{ background: '#1e293b', borderRadius: 16, padding: 24, border: '1px solid #334155' }}>
              <h3 style={{ fontSize: 16, marginTop: 0, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} color="#818cf8" /> Historial de Puntos
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {data?.historial.map(h => (
                  <div key={h.id} style={{ borderBottom: '1px solid #334155', paddingBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{h.descripcion}</span>
                      <span style={{ fontSize: 14, fontWeight: 700, color: h.tipo === 'ganado' ? '#22c55e' : '#f43f5e', display: 'flex', alignItems: 'center', gap: 4 }}>
                        {h.tipo === 'ganado' ? '+' : '-'}{h.puntos} <Zap size={12} />
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{h.fecha}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
