import { useState } from 'react';
import Card from '../components/Card';
import { Download, Database, Server, RefreshCw } from 'lucide-react';
import { backupsService } from '../services/api';

export default function Backups() {
  const [cargando, setCargando] = useState(false);
  const [historial] = useState([
    { id: 1, fecha: '2026-05-29 23:00', tipo: 'Automático', tamano: '45 MB' },
    { id: 2, fecha: '2026-05-28 23:00', tipo: 'Automático', tamano: '43 MB' },
    { id: 3, fecha: '2026-05-27 15:30', tipo: 'Manual', tamano: '40 MB' },
  ]);

  const descargarBackup = async () => {
    setCargando(true);
    try {
      const res = await backupsService.descargar();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `NominaApp_Backup_${new Date().getTime()}.bak`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (e) {
      alert('Error al generar el respaldo. Verifique la conexión al servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Respaldos y Seguridad</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Administra las copias de seguridad de la base de datos del sistema para mantener tu información segura.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 24 }}>
        
        <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', borderRadius: 16, padding: 24, color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.1 }}>
            <Database size={150} />
          </div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ background: '#38bdf8', padding: 8, borderRadius: 8 }}>
                <Server size={24} color="#0f172a" />
              </div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Generar Respaldo Manual</div>
            </div>
            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 24, lineHeight: 1.5 }}>
              Genera una copia de seguridad completa (.bak) de la base de datos SQL Server en este instante. Descarga el archivo para guardarlo en un lugar seguro.
            </p>
            <button
              onClick={descargarBackup}
              disabled={cargando}
              style={{
                background: '#38bdf8', color: '#0f172a', padding: '10px 20px', borderRadius: 8, border: 'none',
                fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, cursor: cargando ? 'not-allowed' : 'pointer',
                opacity: cargando ? 0.7 : 1
              }}
            >
              {cargando ? <RefreshCw size={18} className="spin" /> : <Download size={18} />}
              {cargando ? 'Generando...' : 'Generar y Descargar'}
            </button>
            <style>{`
              @keyframes spin { 100% { transform: rotate(360deg); } }
              .spin { animation: spin 1s linear infinite; }
            `}</style>
          </div>
        </div>

        <Card title="Configuración Automática">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>Copias diarias</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>Se ejecuta todos los días a las 23:00</div>
              </div>
              <div style={{ width: 40, height: 24, background: '#22c55e', borderRadius: 12, position: 'relative' }}>
                <div style={{ width: 20, height: 20, background: '#fff', borderRadius: '50%', position: 'absolute', top: 2, right: 2 }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>Retención</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>Eliminar backups mayores a 30 días</div>
              </div>
              <div style={{ width: 40, height: 24, background: '#22c55e', borderRadius: 12, position: 'relative' }}>
                <div style={{ width: 20, height: 20, background: '#fff', borderRadius: '50%', position: 'absolute', top: 2, right: 2 }} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Historial Reciente">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px' }}>Fecha y Hora</th>
                <th style={{ padding: '12px 16px' }}>Tipo</th>
                <th style={{ padding: '12px 16px' }}>Tamaño</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((h) => (
                <tr key={h.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: '#1e293b' }}>{h.fecha}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600, background: h.tipo === 'Automático' ? '#e0f2fe' : '#f1f5f9', color: h.tipo === 'Automático' ? '#0284c7' : '#475569' }}>
                      {h.tipo}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: '#64748b' }}>{h.tamano}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <button style={{ background: 'transparent', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: 6, cursor: 'pointer', color: '#0ea5e9', fontWeight: 600 }}>
                      Restaurar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
