import { useState } from 'react';
import { conciliacionService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, ShieldAlert, CheckCircle, AlertTriangle, CloudDownload, RefreshCcw } from 'lucide-react';

export default function Conciliacion() {
  const { usuario } = useAuth();
  const [ejercicio, setEjercicio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [simulando, setSimulando] = useState(false);

  const meses = [
    { id: 1, nombre: 'Enero' }, { id: 2, nombre: 'Febrero' }, { id: 3, nombre: 'Marzo' },
    { id: 4, nombre: 'Abril' }, { id: 5, nombre: 'Mayo' }, { id: 6, nombre: 'Junio' },
    { id: 7, nombre: 'Julio' }, { id: 8, nombre: 'Agosto' }, { id: 9, nombre: 'Septiembre' },
    { id: 10, nombre: 'Octubre' }, { id: 11, nombre: 'Noviembre' }, { id: 12, nombre: 'Diciembre' }
  ];

  const auditar = async () => {
    setLoading(true); setSimulando(true); setResultado(null);
    try {
      // Simulamos tiempo de espera conectando al SAT
      await new Promise(resolve => setTimeout(resolve, 2000));
      const res = await conciliacionService.auditar(usuario?.empresaId || 1, ejercicio, mes);
      setResultado(res.data);
    } catch (error) {
      alert(error.response?.data || "Error al conectar con SAT.");
    } finally {
      setLoading(false);
      setSimulando(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: '#f8fafc', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert color="#38bdf8" /> Auditoría y Conciliación SAT
      </h2>

      <div style={{ background: '#1e293b', padding: 24, borderRadius: 16, border: '1px solid #334155', marginBottom: 24 }}>
        <p style={{ color: '#94a3b8', margin: '0 0 24px 0', fontSize: 14 }}>
          Este módulo conecta con el web service del SAT para descargar masivamente los CFDI de nómina emitidos por tu RFC y los compara contra nuestra base de datos para detectar diferencias que podrían causar multas.
        </p>
        
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', color: '#94a3b8', marginBottom: 8, fontSize: 13 }}>Ejercicio</label>
            <input 
              type="number" 
              value={ejercicio} 
              onChange={e => setEjercicio(e.target.value)}
              style={{ width: 120, padding: '10px 16px', borderRadius: 8, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', color: '#94a3b8', marginBottom: 8, fontSize: 13 }}>Mes a auditar</label>
            <select 
              value={mes} 
              onChange={e => setMes(parseInt(e.target.value))}
              style={{ padding: '10px 16px', borderRadius: 8, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc' }}
            >
              {meses.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </div>
          
          <button 
            onClick={auditar}
            disabled={loading}
            style={{ background: '#38bdf8', color: '#0f172a', border: 'none', padding: '10px 24px', borderRadius: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}
          >
            {simulando ? <RefreshCcw size={18} className="spin-animation" /> : <CloudDownload size={18} />}
            {simulando ? 'Descargando XMLs del SAT...' : 'Ejecutar Cruce'}
          </button>
        </div>
      </div>

      {resultado && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 32 }}>
            <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155', textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>CFDIs en Sistema</div>
              <div style={{ fontSize: 32, color: '#f8fafc', fontWeight: 600 }}>{resultado.resumen.totalSistema}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Total: ${resultado.resumen.montoTotalSistema.toLocaleString()}</div>
            </div>
            
            <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155', textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>CFDIs en SAT</div>
              <div style={{ fontSize: 32, color: '#38bdf8', fontWeight: 600 }}>{resultado.resumen.totalSat}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Total: ${resultado.resumen.montoTotalSat.toLocaleString()}</div>
            </div>

            <div style={{ background: resultado.resumen.totalDiscrepancias === 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', padding: 20, borderRadius: 12, border: `1px solid ${resultado.resumen.totalDiscrepancias === 0 ? '#22c55e' : '#ef4444'}`, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: resultado.resumen.totalDiscrepancias === 0 ? '#22c55e' : '#ef4444', marginBottom: 8 }}>Discrepancias Encontradas</div>
              <div style={{ fontSize: 32, color: resultado.resumen.totalDiscrepancias === 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>{resultado.resumen.totalDiscrepancias}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{resultado.resumen.totalDiscrepancias === 0 ? 'Auditoría perfecta' : 'Requiere acción inmediata'}</div>
            </div>
          </div>

          <h3 style={{ color: '#f8fafc', marginBottom: 16 }}>Detalle de Discrepancias</h3>
          
          {resultado.discrepancias.length === 0 ? (
            <div style={{ background: '#1e293b', padding: 48, borderRadius: 16, border: '1px dashed #22c55e', textAlign: 'center' }}>
              <CheckCircle size={48} color="#22c55e" style={{ marginBottom: 16 }} />
              <h3 style={{ color: '#f8fafc', margin: '0 0 8px 0' }}>¡Todo está en orden!</h3>
              <p style={{ color: '#94a3b8', margin: 0 }}>La base de datos de CONTALIX cuadra perfectamente con los registros del SAT.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {resultado.discrepancias.map((d, i) => (
                <div key={i} style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #ef4444', display: 'flex', gap: 20 }}>
                  <div style={{ width: 48, height: 48, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <AlertTriangle size={24} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: '#f8fafc', fontWeight: 600 }}>{d.empleado}</span>
                      <span style={{ color: '#ef4444', fontWeight: 600, fontSize: 12, background: 'rgba(239, 68, 68, 0.2)', padding: '4px 8px', borderRadius: 12 }}>
                        {d.tipoDiferencia}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 12 }}>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: 12 }}>UUID</div>
                        <div style={{ color: '#f1f5f9', fontSize: 13, fontFamily: 'monospace' }}>{d.uuid}</div>
                      </div>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: 12 }}>Fecha Emisión</div>
                        <div style={{ color: '#f1f5f9', fontSize: 13 }}>{d.fecha}</div>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, background: '#0f172a', padding: 12, borderRadius: 8 }}>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>En Nuestro Sistema</div>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <span style={{ color: '#f8fafc', fontSize: 14 }}>${d.montoSistema}</span>
                          <span style={{ color: d.estadoSistema === 'Vigente' || d.estadoSistema === 'Timbrado' ? '#22c55e' : '#64748b', fontSize: 14 }}>{d.estadoSistema}</span>
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>En Portal del SAT</div>
                        <div style={{ display: 'flex', gap: 12 }}>
                          <span style={{ color: '#f8fafc', fontSize: 14 }}>${d.montoSat}</span>
                          <span style={{ color: d.estadoSat === 'Vigente' ? '#22c55e' : '#ef4444', fontSize: 14 }}>{d.estadoSat}</span>
                        </div>
                      </div>
                    </div>
                    <p style={{ margin: '12px 0 0 0', color: '#f8fafc', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Search size={16} color="#38bdf8" /> {d.observaciones}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <style>
        {`
          @keyframes spin { 100% { transform: rotate(360deg); } }
          .spin-animation { animation: spin 1s linear infinite; }
        `}
      </style>
    </div>
  );
}
