import React, { useState, useEffect } from 'react';
import { predictorService, empresasService } from '../services/api';
import { Brain, AlertTriangle, TrendingUp, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';

export default function PredictorRotacion() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    empresasService.getAll().then(r => {
      if (r.data.length > 0) {
        cargarPredicciones(r.data[0].id);
      }
    }).catch(() => {});
  }, []);

  const cargarPredicciones = async (id) => {
    try {
      setLoading(true);
      const res = await predictorService.getRiesgos(id);
      setData(res.data);
    } catch (e) {
      alert('Error al cargar predicciones de IA');
    } finally {
      setLoading(false);
    }
  };

  if (!data && loading) return <p style={{ color: '#fff', padding: 24 }}>Analizando datos con IA...</p>;
  if (!data) return null;

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ color: '#f8fafc', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Brain color="#a855f7" /> Predictor de Rotación (IA)
      </h2>

      {/* Tarjetas de Resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24, marginBottom: 32 }}>
        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <AlertTriangle color="#ef4444" size={24} />
            <h3 style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>En Alto Riesgo</h3>
          </div>
          <p style={{ color: '#f8fafc', fontSize: 32, fontWeight: 'bold', margin: 0 }}>{data.altoRiesgo}</p>
        </div>

        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <TrendingUp color="#eab308" size={24} />
            <h3 style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>Riesgo Promedio</h3>
          </div>
          <p style={{ color: '#f8fafc', fontSize: 32, fontWeight: 'bold', margin: 0 }}>{data.riesgoPromedio}%</p>
        </div>

        <div style={{ background: '#1e293b', padding: 20, borderRadius: 12, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Users color="#38bdf8" size={24} />
            <h3 style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>Empleados Analizados</h3>
          </div>
          <p style={{ color: '#f8fafc', fontSize: 32, fontWeight: 'bold', margin: 0 }}>{data.totalAnalizados}</p>
        </div>
      </div>

      {/* Gráfico */}
      <div style={{ background: '#1e293b', padding: 24, borderRadius: 12, border: '1px solid #334155', marginBottom: 32 }}>
        <h3 style={{ color: '#e2e8f0', marginBottom: 24, fontSize: 16 }}>Top 10 Empleados en Riesgo de Renuncia</h3>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.predicciones.slice(0, 10)} layout="vertical" margin={{ left: 50 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" />
              <YAxis dataKey="nombre" type="category" stroke="#94a3b8" width={150} />
              <RechartsTooltip 
                contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
                itemStyle={{ color: '#f8fafc' }}
              />
              <Bar dataKey="riesgoPorcentaje" name="Probabilidad de Fuga (%)" radius={[0, 4, 4, 0]}>
                {data.predicciones.slice(0, 10).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.riesgoPorcentaje > 70 ? '#ef4444' : entry.riesgoPorcentaje > 40 ? '#eab308' : '#22c55e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabla Detallada */}
      <div style={{ background: '#1e293b', borderRadius: 12, border: '1px solid #334155', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#0f172a', color: '#94a3b8', fontSize: 12, textTransform: 'uppercase' }}>
              <th style={{ padding: '16px 24px' }}>Empleado</th>
              <th style={{ padding: '16px 24px' }}>Puesto</th>
              <th style={{ padding: '16px 24px' }}>Riesgo (%)</th>
              <th style={{ padding: '16px 24px' }}>Nivel</th>
              <th style={{ padding: '16px 24px' }}>Motivo Principal Detectado por IA</th>
            </tr>
          </thead>
          <tbody>
            {data.predicciones.map(p => (
              <tr key={p.empleadoId} style={{ borderTop: '1px solid #334155', color: '#f8fafc' }}>
                <td style={{ padding: '16px 24px' }}>{p.nombre}</td>
                <td style={{ padding: '16px 24px', color: '#cbd5e1' }}>{p.puesto}</td>
                <td style={{ padding: '16px 24px', fontWeight: 'bold', color: p.riesgoPorcentaje > 70 ? '#ef4444' : p.riesgoPorcentaje > 40 ? '#eab308' : '#22c55e' }}>
                  {p.riesgoPorcentaje}%
                </td>
                <td style={{ padding: '16px 24px' }}>
                  <span style={{ 
                    padding: '4px 8px', borderRadius: 12, fontSize: 12, fontWeight: 'bold',
                    background: p.nivel === 'Alto' ? '#7f1d1d' : p.nivel === 'Medio' ? '#713f12' : '#14532d',
                    color: p.nivel === 'Alto' ? '#fca5a5' : p.nivel === 'Medio' ? '#fde047' : '#86efac'
                  }}>
                    {p.nivel}
                  </span>
                </td>
                <td style={{ padding: '16px 24px', color: '#94a3b8', fontSize: 13 }}>{p.motivoPrincipal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
