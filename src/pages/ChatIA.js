import { useState, useEffect, useRef } from 'react';
import { empresasService, chatIAService } from '../services/api';
import Select from '../components/Select';
import Button from '../components/Button';
import { Send, Bot, CheckCircle } from 'lucide-react';

const PREGUNTAS_RAPIDAS = [
  '¿Cuánto ISR pagó cada empleado este periodo?',
  '¿Cuál es el costo total de nómina para la empresa?',
  '¿Qué empleado tiene el mayor neto a pagar?',
  '¿Cuánto paga la empresa en cuotas patronales IMSS?',
  '¿Algún empleado tuvo incidencias este periodo?',
  '¿Cómo se calculó el ISR de cada empleado?',
  '¿Cuál es el costo anual estimado de la nómina?',
  '¿Qué empleado tiene más antigüedad?',
];

export default function ChatIA() {
  const [empresas, setEmpresas]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [contexto, setContexto]     = useState(null);
  const [mensajes, setMensajes]     = useState([]);
  const [input, setInput]           = useState('');
  const [cargando, setCargando]     = useState(false);
  const [loadingCtx, setLoadingCtx] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const cargarContexto = async (id) => {
    setEmpresaId(id); setContexto(null); setMensajes([]);
    if (!id) return;
    setLoadingCtx(true);
    try {
      const res = await chatIAService.getContexto(id);
      setContexto(res.data);
      setMensajes([{
        rol: 'assistant',
        contenido: `Hola, soy tu asistente fiscal de CONTALIX NOMINA. Tengo acceso a los datos de **${res.data.empresa.nombre}** con ${res.data.empresa.totalEmpleados} empleado(s) y ${res.data.periodosActivos} periodo(s) recientes.\n\n¿Qué quieres analizar?`,
        tiempo: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch {}
    setLoadingCtx(false);
  };

  const enviar = async (texto) => {
  const pregunta = texto || input.trim();
  if (!pregunta || !contexto || cargando) return;

  const msgUsuario = {
    rol:      'user',
    contenido: pregunta,
    tiempo:   new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
  };

  const mensajesActualizados = [...mensajes, msgUsuario];
  setMensajes(mensajesActualizados);
  setInput('');
  setCargando(true);

  const historialFiltrado = mensajesActualizados
    .filter(m => m.rol === 'user' || m.rol === 'assistant')
    .slice(-10)
    .map(m => ({ rol: m.rol, contenido: m.contenido }));

  try {
    const res = await chatIAService.preguntar({
      empresaId: parseInt(empresaId),
      pregunta,
      historial: historialFiltrado.slice(0, -1)
    });

    setMensajes(prev => [...prev, {
      rol:      'assistant',
      contenido: res.data.respuesta,
      tiempo:   new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    }]);
  } catch {
    setMensajes(prev => [...prev, {
      rol:      'assistant',
      contenido: 'Ocurrió un error al conectar con el asistente.',
      tiempo:   new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
      error:    true
    }]);
  }
  setCargando(false);
};

  const formatearMensaje = (texto) => {
    return texto
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Asistente fiscal IA</h1>
        <p style={{ fontSize: 13, color: '#64748b' }}>
          Pregunta sobre nómina, ISR, IMSS o cualquier dato de la empresa. El asistente tiene acceso a tus datos reales.
        </p>
      </div>

      {/* Selector de empresa */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <div style={{ width: 300 }}>
          <Select
            value={empresaId}
            onChange={e => cargarContexto(e.target.value)}
          >
            <option value="">Seleccionar empresa...</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
          </Select>
        </div>
        {contexto && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#22c55e', background: '#f0fdf4', padding: '6px 12px', borderRadius: 20, border: '1px solid #86efac', fontWeight: 500 }}>
            <CheckCircle size={14} /> {contexto.empresa.totalEmpleados} empleados cargados
          </span>
        )}
        {loadingCtx && <span style={{ fontSize: 12, color: '#94a3b8' }}>Cargando contexto...</span>}
      </div>

      {!empresaId ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
          <Bot size={64} color="#94a3b8" />
          <div style={{ fontSize: 16, fontWeight: 500, color: '#1e293b' }}>Selecciona una empresa para comenzar</div>
          <div style={{ fontSize: 13, color: '#94a3b8' }}>El asistente analizará los datos reales de tu nómina</div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0 }}>

          {/* Panel izquierdo — preguntas rápidas */}
          <div style={{ width: 220, flexShrink: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Preguntas rápidas
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {PREGUNTAS_RAPIDAS.map((p, i) => (
                <button
                  key={i}
                  onClick={() => enviar(p)}
                  disabled={!contexto || cargando}
                  style={{
                    padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0',
                    background: '#fff', cursor: 'pointer', fontSize: 12,
                    textAlign: 'left', color: '#374151', lineHeight: 1.4,
                    transition: 'all 0.15s'
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Chat */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>

            {/* Mensajes */}
            <div style={{
              flex: 1, overflowY: 'auto', padding: '16px',
              background: '#f8fafc', borderRadius: '12px 12px 0 0',
              border: '1px solid #e2e8f0', borderBottom: 'none',
              display: 'flex', flexDirection: 'column', gap: 16
            }}>
              {mensajes.map((msg, i) => (
                <div key={i} style={{
                  display: 'flex',
                  flexDirection: msg.rol === 'user' ? 'row-reverse' : 'row',
                  gap: 10, alignItems: 'flex-start'
                }}>
                  {/* Avatar */}
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 600,
                    background: msg.rol === 'user' ? '#0ea5e9' : '#7c3aed',
                    color: '#fff'
                  }}>
                    {msg.rol === 'user' ? 'U' : '✦'}
                  </div>

                  {/* Burbuja */}
                  <div style={{
                    maxWidth: '75%',
                    background: msg.rol === 'user' ? '#0ea5e9' : '#fff',
                    color: msg.rol === 'user' ? '#fff' : '#1e293b',
                    borderRadius: msg.rol === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
                    padding: '10px 14px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    border: msg.rol === 'assistant' ? '1px solid #e2e8f0' : 'none'
                  }}>
                    <div
                      style={{ fontSize: 13, lineHeight: 1.6 }}
                      dangerouslySetInnerHTML={{ __html: formatearMensaje(msg.contenido) }}
                    />
                    <div style={{ fontSize: 10, marginTop: 6, opacity: 0.6, textAlign: 'right' }}>
                      {msg.tiempo}
                    </div>
                  </div>
                </div>
              ))}

              {/* Indicador de escritura */}
              {cargando && (
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: '#7c3aed', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14
                  }}>✦</div>
                  <div style={{
                    background: '#fff', border: '1px solid #e2e8f0',
                    borderRadius: '4px 12px 12px 12px', padding: '12px 16px',
                    display: 'flex', gap: 4, alignItems: 'center'
                  }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        width: 6, height: 6, borderRadius: '50%', background: '#94a3b8',
                        animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`
                      }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{
              background: '#fff', border: '1px solid #e2e8f0',
              borderRadius: '0 0 12px 12px', padding: '12px 16px',
              display: 'flex', gap: 10, alignItems: 'flex-end'
            }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); }
                }}
                placeholder="Escribe tu pregunta... (Enter para enviar, Shift+Enter para nueva línea)"
                disabled={!contexto || cargando}
                rows={2}
                style={{
                  flex: 1, padding: '8px 12px', borderRadius: 8,
                  border: '1px solid #e2e8f0', fontSize: 13,
                  resize: 'none', outline: 'none', fontFamily: 'inherit',
                  lineHeight: 1.5
                }}
              />
              <Button
                variant="primary"
                icon={Send}
                onClick={() => enviar()}
                disabled={!input.trim() || !contexto || cargando}
                style={{ flexShrink: 0 }}
              >
                Enviar
              </Button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}