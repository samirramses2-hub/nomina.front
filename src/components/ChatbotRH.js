import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatbotService } from '../services/api';

export default function ChatbotRH() {
  const { usuario } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([
    { remitente: 'bot', texto: '¡Hola! Soy tu asistente de RH virtual. ¿En qué te puedo ayudar hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [escribiendo, setEscribiendo] = useState(false);
  const mensajesEndRef = useRef(null);

  const scrollToBottom = () => {
    mensajesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [mensajes, escribiendo]);

  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const textoUsuario = input.trim();
    setMensajes(prev => [...prev, { remitente: 'usuario', texto: textoUsuario }]);
    setInput('');
    setEscribiendo(true);

    try {
      const res = await chatbotService.preguntar({
        empleadoId: usuario.empleadoId || 1, // Fallback si no es empleado
        mensaje: textoUsuario
      });
      
      setMensajes(prev => [...prev, { remitente: 'bot', texto: res.data.respuesta || res.data.Respuesta }]);
    } catch (error) {
      setMensajes(prev => [...prev, { remitente: 'bot', texto: 'Tuve un error de conexión, por favor intenta más tarde.' }]);
    }
    setEscribiendo(false);
  };

  return (
    <>
      {/* Botón Flotante */}
      <button
        onClick={() => setAbierto(true)}
        style={{
          position: 'fixed', bottom: 24, right: 24,
          background: '#0ea5e9', color: '#fff',
          border: 'none', borderRadius: '50%',
          width: 60, height: 60,
          display: abierto ? 'none' : 'flex',
          alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.5)',
          cursor: 'pointer', zIndex: 1000,
          transition: 'transform 0.2s',
        }}
        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageCircle size={32} />
      </button>

      {/* Ventana del Chatbot */}
      {abierto && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24,
          width: 350, height: 500,
          background: '#fff', borderRadius: 16,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          display: 'flex', flexDirection: 'column',
          zIndex: 1000, overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
            padding: 16, color: '#fff',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: '50%' }}>
                <Bot size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Asistente RH</h3>
                <span style={{ fontSize: 12, opacity: 0.8 }}>En línea</span>
              </div>
            </div>
            <button onClick={() => setAbierto(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <X size={24} />
            </button>
          </div>

          {/* Cuerpo del chat */}
          <div style={{ flex: 1, padding: 16, overflowY: 'auto', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mensajes.map((msg, idx) => (
              <div key={idx} style={{
                display: 'flex', gap: 8,
                alignSelf: msg.remitente === 'bot' ? 'flex-start' : 'flex-end',
                maxWidth: '85%'
              }}>
                {msg.remitente === 'bot' && (
                  <div style={{ background: '#e0f2fe', color: '#0369a1', padding: 6, borderRadius: '50%', height: 32, width: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Bot size={18} />
                  </div>
                )}
                <div style={{
                  background: msg.remitente === 'bot' ? '#fff' : '#0ea5e9',
                  color: msg.remitente === 'bot' ? '#334155' : '#fff',
                  padding: '10px 14px',
                  borderRadius: msg.remitente === 'bot' ? '2px 16px 16px 16px' : '16px 2px 16px 16px',
                  fontSize: 14, lineHeight: '1.4',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }}>
                  {msg.texto}
                </div>
              </div>
            ))}
            
            {escribiendo && (
              <div style={{ display: 'flex', gap: 8, alignSelf: 'flex-start' }}>
                <div style={{ background: '#e0f2fe', color: '#0369a1', padding: 6, borderRadius: '50%', height: 32, width: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={18} />
                </div>
                <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '2px 16px 16px 16px', display: 'flex', gap: 4, alignItems: 'center' }}>
                  <div className="typing-dot"></div>
                  <div className="typing-dot" style={{ animationDelay: '0.2s' }}></div>
                  <div className="typing-dot" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={mensajesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: 12, borderTop: '1px solid #e2e8f0', background: '#fff' }}>
            <form onSubmit={enviarMensaje} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Escribe tu duda..."
                value={input}
                onChange={e => setInput(e.target.value)}
                style={{
                  flex: 1, padding: '10px 14px',
                  border: '1px solid #cbd5e1', borderRadius: 20,
                  outline: 'none', fontSize: 14
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || escribiendo}
                style={{
                  background: input.trim() && !escribiendo ? '#0ea5e9' : '#cbd5e1',
                  color: '#fff', border: 'none', borderRadius: '50%',
                  width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: input.trim() && !escribiendo ? 'pointer' : 'not-allowed',
                  transition: 'background 0.2s'
                }}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .typing-dot {
          width: 6px; height: 6px; background: #94a3b8; border-radius: 50%;
          animation: typing 1s infinite alternate;
        }
        @keyframes typing {
          0% { transform: translateY(0); opacity: 0.5; }
          100% { transform: translateY(-4px); opacity: 1; }
        }
      `}} />
    </>
  );
}
