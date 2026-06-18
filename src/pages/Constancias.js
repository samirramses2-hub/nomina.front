import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { empleadosService, constanciasService } from '../services/api';
import { FileText, Download, Briefcase, DollarSign } from 'lucide-react';

export default function Constancias() {
  const { usuario } = useAuth();
  const [empleados, setEmpleados] = useState([]);
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState('');
  const [ejercicio, setEjercicio] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);

  // Si es empleado, se autoselecciona
  const esEmpleado = usuario?.rol === 'Empleado';
  const empleadoId = esEmpleado ? usuario.empleadoId : empleadoSeleccionado;

  useEffect(() => {
    if (!esEmpleado) {
      empleadosService.getAll().then(res => setEmpleados(res.data)).catch(() => {});
    }
  }, [esEmpleado]);

  const descargarCarta = async () => {
    if (!empleadoId) return alert('Selecciona un empleado');
    try {
      setLoading(true);
      const res = await constanciasService.cartaTrabajo(empleadoId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Carta_Trabajo_${empleadoId}.pdf`;
      a.click();
    } catch (e) {
      alert('Error al descargar carta: ' + (e.response?.data || e.message));
    } finally {
      setLoading(false);
    }
  };

  const descargarPercepciones = async () => {
    if (!empleadoId) return alert('Selecciona un empleado');
    try {
      setLoading(true);
      const res = await constanciasService.constanciaPercepciones(empleadoId, ejercicio);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Constancia_Percepciones_${ejercicio}_${empleadoId}.pdf`;
      a.click();
    } catch (e) {
      alert('Error al descargar constancia: ' + (e.response?.data || e.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: '#f8fafc', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <FileText color="#38bdf8" /> 
        {esEmpleado ? 'Mis Documentos y Constancias' : 'Generación de Constancias y Cartas'}
      </h2>

      {!esEmpleado && (
        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, marginBottom: 24, border: '1px solid #334155' }}>
          <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 8 }}>Seleccionar Empleado</label>
          <select 
            value={empleadoSeleccionado} 
            onChange={(e) => setEmpleadoSeleccionado(e.target.value)}
            style={{ width: '100%', maxWidth: 400, padding: 10, borderRadius: 8, background: '#0f172a', color: '#f1f5f9', border: '1px solid #334155' }}
          >
            <option value="">-- Seleccione un empleado --</option>
            {empleados.map(e => (
              <option key={e.id} value={e.id}>{e.nombre} {e.apellidoPaterno} - {e.rfc}</option>
            ))}
          </select>
        </div>
      )}

      {(empleadoId) ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          
          {/* Carta de Trabajo */}
          <div style={{ background: '#1e293b', padding: 24, borderRadius: 16, border: '1px solid #334155' }}>
            <div style={{ width: 48, height: 48, background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Briefcase size={24} />
            </div>
            <h3 style={{ color: '#f1f5f9', margin: '0 0 8px 0' }}>Carta Patronal de Trabajo</h3>
            <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 24px 0', lineHeight: 1.5 }}>
              Genera una carta oficial con sello de la empresa que hace constar el puesto, antigüedad y salario diario del empleado. Ideal para trámites bancarios, visas o guarderías.
            </p>
            <button 
              onClick={descargarCarta}
              disabled={loading}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
            >
              <Download size={18} /> {loading ? 'Generando PDF...' : 'Descargar PDF'}
            </button>
          </div>

          {/* Constancia de Percepciones */}
          <div style={{ background: '#1e293b', padding: 24, borderRadius: 16, border: '1px solid #334155' }}>
            <div style={{ width: 48, height: 48, background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <DollarSign size={24} />
            </div>
            <h3 style={{ color: '#f1f5f9', margin: '0 0 8px 0' }}>Constancia de Percepciones y Retenciones</h3>
            <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 16px 0', lineHeight: 1.5 }}>
              Genera el acumulado anual de ingresos y retenciones de ISR de este empleado para su declaración anual.
            </p>
            
            <div style={{ marginBottom: 24 }}>
              <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 8 }}>Ejercicio Fiscal</label>
              <input 
                type="number" 
                value={ejercicio} 
                onChange={(e) => setEjercicio(e.target.value)}
                style={{ width: '100%', padding: 10, borderRadius: 8, background: '#0f172a', color: '#f1f5f9', border: '1px solid #334155' }}
              />
            </div>

            <button 
              onClick={descargarPercepciones}
              disabled={loading}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, background: '#22c55e', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
            >
              <Download size={18} /> {loading ? 'Generando PDF...' : 'Descargar PDF'}
            </button>
          </div>

        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 48, background: '#1e293b', borderRadius: 16, border: '1px dashed #334155' }}>
          <FileText size={48} color="#475569" style={{ marginBottom: 16 }} />
          <h3 style={{ color: '#94a3b8', margin: 0 }}>Selecciona un empleado para ver sus documentos disponibles</h3>
        </div>
      )}
    </div>
  );
}