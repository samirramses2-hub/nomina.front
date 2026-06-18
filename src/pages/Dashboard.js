import { useState, useEffect } from 'react';
import { empresasService, dashboardService } from '../services/api';
import Card from '../components/Card';
import Select from '../components/Select';

export default function Dashboard() {
  const [empresas, setEmpresas]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [data, setData]             = useState(null);
  const [cargando, setCargando]     = useState(false);

  useEffect(() => {
    empresasService.getAll().then(r => {
      setEmpresas(r.data);
      if (r.data.length > 0) {
        setEmpresaId(r.data[0].id);
        cargarDashboard(r.data[0].id);
      }
    }).catch(() => {});
  }, []);

  const cargarDashboard = async (id) => {
    setCargando(true);
    try {
      const res = await dashboardService.get(id);
      setData(res.data);
    } catch {}
    setCargando(false);
  };

  const seleccionar = (id) => {
    setEmpresaId(id);
    cargarDashboard(id);
  };



  const maxCosto = data ? Math.max(...data.costosPorPeriodo.map(p => p.costoEmpresa), 1) : 1;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b' }}>Dashboard</h1>
        <div style={{ width: 300 }}>
          <Select
            value={empresaId}
            onChange={e => seleccionar(e.target.value)}
          >
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
          </Select>
        </div>
      </div>

      {cargando && <p style={{ color: '#94a3b8', fontSize: 14 }}>Calculando...</p>}

      {data && (
        <>
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Empleados activos',     valor: data.totalEmpleados,                       color: '#0ea5e9' },
              { label: 'Neto a pagar',           valor: `$${data.netoTotalUltimoPeriodo.toFixed(2)}`, color: '#22c55e' },
              { label: 'IMSS patronal',          valor: `$${data.imssPatronalUltimoPeriodo.toFixed(2)}`, color: '#f59e0b' },
              { label: 'Costo total empresa',    valor: `$${data.costoTotalUltimoPeriodo.toFixed(2)}`,  color: '#ef4444' },
              { label: 'Ausentismo',             valor: `${data.indiceAusentismo}%`,              color: data.indiceAusentismo > 5 ? '#ef4444' : '#8b5cf6' },
              { label: 'Rotación',               valor: `${data.rotacionPersonal}%`,              color: data.rotacionPersonal > 10 ? '#ef4444' : '#64748b' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{
                background: '#fff', borderRadius: 10, padding: 20,
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                borderLeft: `4px solid ${color}`
              }}>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color }}>{valor}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Último periodo</div>
              </div>
            ))}
          </div>

          {/* Gráfica de costos */}
          <Card title="Costo por periodo" style={{ marginBottom: 20 }}>

            {data.costosPorPeriodo.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: 13 }}>Sin periodos calculados aún.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 200, maxWidth: data.costosPorPeriodo.length * 120 }}>
                {data.costosPorPeriodo.map((p, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontSize: 10, color: '#64748b', fontWeight: 500 }}>
                      ${(p.costoEmpresa / 1000).toFixed(1)}k
                    </div>
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'flex-end', height: 160 }}>
                      <div style={{
                        width: '100%',
                        height: `${(p.costoEmpresa - p.totalNeto) / maxCosto * 160}px`,
                        background: '#fef3c7',
                        borderRadius: '4px 4px 0 0',
                        minHeight: 4
                      }} title={`IMSS: $${(p.costoEmpresa - p.totalPercepciones).toFixed(2)}`} />
                      <div style={{
                        width: '100%',
                        height: `${p.totalNeto / maxCosto * 160}px`,
                        background: '#0ea5e9',
                        borderRadius: p.costoEmpresa === p.totalNeto ? '4px 4px 0 0' : '0',
                        minHeight: 4
                      }} title={`Neto: $${p.totalNeto.toFixed(2)}`} />
                    </div>
                    <div style={{ fontSize: 9, color: '#94a3b8', textAlign: 'center', lineHeight: 1.3 }}>{p.periodo}</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748b' }}>
                <div style={{ width: 12, height: 12, background: '#0ea5e9', borderRadius: 2 }} />
                Neto a pagar
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748b' }}>
                <div style={{ width: 12, height: 12, background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 2 }} />
                IMSS + cargas patronales
              </div>
            </div>
          </Card>

          {/* Gráfica de Costos por Departamento */}
          {data.costosPorDepartamento && data.costosPorDepartamento.length > 0 && (
            <Card title="Distribución de Costo por Departamento" style={{ marginBottom: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                {data.costosPorDepartamento.map((d, i) => (
                  <div key={i} style={{ 
                    padding: 16, borderRadius: 12, border: '1px solid #f1f5f9', background: '#f8fafc',
                    display: 'flex', flexDirection: 'column', gap: 8
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{d.departamento}</span>
                      <span style={{ fontSize: 12, color: '#0ea5e9', fontWeight: 700, background: '#e0f2fe', padding: '2px 8px', borderRadius: 12 }}>
                        {d.porcentajeDelTotal}%
                      </span>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b' }}>
                      ${d.costoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      {d.numEmpleados} empleado(s)
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Alertas */}
{data.alertas.length > 0 && (
  <Card title="Alertas del sistema">
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>
        Alertas del sistema
      </h2>
      <div style={{ display: 'flex', gap: 8 }}>
        {['danger', 'warning', 'info'].map(nivel => {
          const count = data.alertas.filter(a => a.nivel === nivel).length;
          if (count === 0) return null;
          const colors = {
            danger:  { bg: '#FAECE7', color: '#712B13' },
            warning: { bg: '#FAEEDA', color: '#633806' },
            info:    { bg: '#E6F1FB', color: '#0C447C' },
          };
          const labels = { danger: 'Crítica', warning: 'Aviso', info: 'Info' };
          return (
            <span key={nivel} style={{
              background: colors[nivel].bg, color: colors[nivel].color,
              fontSize: 11, fontWeight: 500, padding: '3px 10px', borderRadius: 20
            }}>
              {count} {labels[nivel]}
            </span>
          );
        })}
      </div>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {['danger', 'warning', 'info'].map(nivel =>
        data.alertas
          .filter(a => a.nivel === nivel)
          .map((a, i) => {
            const c = {
              danger:  { bg: '#FAECE7', border: '#F0997B', color: '#712B13', icon: '⚠' },
              warning: { bg: '#FAEEDA', border: '#EF9F27', color: '#633806', icon: '!' },
              info:    { bg: '#E6F1FB', border: '#85B7EB', color: '#0C447C', icon: 'i' },
            }[nivel];
            return (
              <div key={`${nivel}-${i}`} style={{
                background: c.bg, border: `1px solid ${c.border}`,
                borderRadius: 8, padding: '10px 14px',
                display: 'flex', alignItems: 'flex-start', gap: 12
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: c.border, color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, flexShrink: 0, marginTop: 1
                }}>
                  {c.icon}
                </div>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: c.color, marginBottom: 2 }}>
                    {a.tipo.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 13, color: c.color }}>{a.mensaje}</div>
                </div>
              </div>
            );
          })
      )}
    </div>
  </Card>
)}

{data.alertas.length === 0 && (
  <div style={{
    background: '#f0fdf4', border: '1px solid #86efac',
    borderRadius: 10, padding: 20,
    display: 'flex', alignItems: 'center', gap: 12
  }}>
    <div style={{
      width: 24, height: 24, borderRadius: '50%', background: '#22c55e',
      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 14, fontWeight: 700
    }}>✓</div>
    <div style={{ fontSize: 14, color: '#166534', fontWeight: 500 }}>
      Todo en orden. No hay alertas pendientes.
    </div>
  </div>
)}
        </>
      )}
    </div>
  );
}