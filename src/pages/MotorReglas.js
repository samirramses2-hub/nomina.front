import { useState } from 'react';
import { Settings, Plus, Play, Save, ChevronRight, X, Box } from 'lucide-react';

export default function MotorReglas() {
  const [reglas, setReglas] = useState([
    { id: 1, nombre: 'Bono de Puntualidad', condicion: 'Si Faltas == 0 y Retardos == 0', accion: 'Agregar 10% del Salario Diario' }
  ]);

  const [mostrarModal, setMostrarModal] = useState(false);
  const [nuevaRegla, setNuevaRegla] = useState({ nombre: '', variable: 'Faltas', operador: '==', valor: '0', accionVariable: 'Salario Diario', accionOperador: 'Agregar %', accionValor: '10' });

  const variables = ['Faltas', 'Retardos', 'Horas Extra', 'Antigüedad (Años)', 'Ventas Brutas'];
  const operadoresCondicion = ['==', '>', '<', '>=', '<=', '!='];
  const acciones = ['Agregar %', 'Descontar %', 'Agregar Monto Fijo', 'Descontar Monto Fijo'];
  const accionVariables = ['Salario Diario', 'Salario Base Integrado', 'Neto a Pagar'];

  const guardarRegla = () => {
    const condicion = `Si ${nuevaRegla.variable} ${nuevaRegla.operador} ${nuevaRegla.valor}`;
    const accion = `${nuevaRegla.accionOperador.replace('%', '')} ${nuevaRegla.accionValor}${nuevaRegla.accionOperador.includes('%') ? '%' : ' MXN'} a ${nuevaRegla.accionVariable}`;
    setReglas([...reglas, { id: Date.now(), nombre: nuevaRegla.nombre, condicion, accion }]);
    setMostrarModal(false);
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Settings color="#a855f7" /> Motor de Reglas sin Código
          </h2>
          <p style={{ color: '#94a3b8', margin: '8px 0 0 0', fontSize: 14 }}>Construye tus propios bonos y deducciones usando lógica visual sin necesidad de programar.</p>
        </div>
        <button 
          onClick={() => setMostrarModal(true)}
          style={{ background: '#a855f7', color: 'white', border: 'none', padding: '10px 16px', borderRadius: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
        >
          <Plus size={18} /> Nueva Regla Visual
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {reglas.map(r => (
          <div key={r.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, overflow: 'hidden', display: 'flex' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid #334155' }}>
              <Box size={32} color="#a855f7" />
            </div>
            <div style={{ padding: 20, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ color: '#f8fafc', margin: '0 0 8px 0', fontSize: 18 }}>{r.nombre}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ background: '#0f172a', padding: '6px 12px', borderRadius: 6, color: '#f59e0b', fontSize: 13, fontFamily: 'monospace', border: '1px solid #334155' }}>
                    {r.condicion}
                  </div>
                  <ChevronRight size={16} color="#64748b" />
                  <div style={{ background: '#0f172a', padding: '6px 12px', borderRadius: 6, color: '#22c55e', fontSize: 13, fontFamily: 'monospace', border: '1px solid #334155' }}>
                    {r.accion}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', border: 'none', padding: 8, borderRadius: 8, cursor: 'pointer' }} title="Probar Regla">
                  <Play size={18} />
                </button>
                <button onClick={() => setReglas(reglas.filter(reg => reg.id !== r.id))} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', padding: 8, borderRadius: 8, cursor: 'pointer' }}>
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {mostrarModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#1e293b', width: 600, borderRadius: 24, padding: 32, border: '1px solid #334155', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ color: '#f8fafc', margin: 0, fontSize: 20 }}>Constructor de Reglas</h3>
              <button onClick={() => setMostrarModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X /></button>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', color: '#94a3b8', marginBottom: 8, fontSize: 13 }}>Nombre del Concepto (Bono/Deducción)</label>
              <input 
                type="text" 
                value={nuevaRegla.nombre} 
                onChange={e => setNuevaRegla({...nuevaRegla, nombre: e.target.value})}
                placeholder="Ej. Bono Nocturno"
                style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#0f172a', border: '1px solid #334155', color: '#f8fafc' }}
              />
            </div>

            <div style={{ background: '#0f172a', padding: 20, borderRadius: 12, border: '1px dashed #64748b', marginBottom: 24 }}>
              <h4 style={{ color: '#f59e0b', margin: '0 0 16px 0', fontSize: 14 }}>1. Condición Lógica (Bloque IF)</h4>
              <div style={{ display: 'flex', gap: 12 }}>
                <select value={nuevaRegla.variable} onChange={e => setNuevaRegla({...nuevaRegla, variable: e.target.value})} style={{ flex: 2, padding: '10px', borderRadius: 6, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}>
                  {variables.map(v => <option key={v}>{v}</option>)}
                </select>
                <select value={nuevaRegla.operador} onChange={e => setNuevaRegla({...nuevaRegla, operador: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: 6, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc', textAlign: 'center' }}>
                  {operadoresCondicion.map(o => <option key={o}>{o}</option>)}
                </select>
                <input type="number" value={nuevaRegla.valor} onChange={e => setNuevaRegla({...nuevaRegla, valor: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: 6, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }} />
              </div>
            </div>

            <div style={{ background: '#0f172a', padding: 20, borderRadius: 12, border: '1px dashed #64748b', marginBottom: 24 }}>
              <h4 style={{ color: '#22c55e', margin: '0 0 16px 0', fontSize: 14 }}>2. Acción Resultante (Bloque THEN)</h4>
              <div style={{ display: 'flex', gap: 12 }}>
                <select value={nuevaRegla.accionOperador} onChange={e => setNuevaRegla({...nuevaRegla, accionOperador: e.target.value})} style={{ flex: 2, padding: '10px', borderRadius: 6, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}>
                  {acciones.map(a => <option key={a}>{a}</option>)}
                </select>
                <input type="number" value={nuevaRegla.accionValor} onChange={e => setNuevaRegla({...nuevaRegla, accionValor: e.target.value})} style={{ flex: 1, padding: '10px', borderRadius: 6, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }} />
                <span style={{ color: '#94a3b8', alignSelf: 'center' }}>sobre</span>
                <select value={nuevaRegla.accionVariable} onChange={e => setNuevaRegla({...nuevaRegla, accionVariable: e.target.value})} style={{ flex: 2, padding: '10px', borderRadius: 6, background: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}>
                  {accionVariables.map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button onClick={() => setMostrarModal(false)} style={{ background: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '10px 20px', borderRadius: 8, cursor: 'pointer' }}>Cancelar</button>
              <button onClick={guardarRegla} disabled={!nuevaRegla.nombre} style={{ background: '#a855f7', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 8, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', opacity: !nuevaRegla.nombre ? 0.5 : 1 }}>
                <Save size={18} /> Guardar Regla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
