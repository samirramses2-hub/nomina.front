import { useState, useEffect } from 'react';
import { empresasService, auditorService } from '../services/api';

const NIVEL_CONFIG = {
  alto:  { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', label: 'Riesgo alto',  icon: '🚨' },
  medio: { color: '#d97706', bg: '#fffbeb', border: '#fde68a', label: 'Riesgo medio', icon: '⚠️' },
  bajo:  { color: '#16a34a', bg: '#f0fdf4', border: '#86efac', label: 'Riesgo bajo',  icon: '✓' },
};

const CATEGORIA_ICON = {
  RFC: '🪪', CURP: '📋', NSS: '🏥', Salario: '💰',
  SBC: '📊', ISR: '📑', Duplicados: '🔁', Bancario: '🏦',
  IMSS: '🏥', Periodo: '📅'
};

export default function Auditor() {
  const [empresas, setEmpresas]   = useState([]);
  const [empresaId, setEmpresaId] = useState('');
  const [reporte, setReporte]     = useState(null);
  const [cargando, setCargando]   = useState(false);
  const [filtro, setFiltro]       = useState('todos');
  const [categoriaFiltro, setCat] = useState('todas');

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const auditar = async () => {
    if (!empresaId) return;
    setCargando(true); setReporte(null);
    try {
      const res = await auditorService.auditar(empresaId);
      setReporte(res.data);
    } catch {}
    setCargando(false);
  };

  const hallazgosFiltrados = reporte?.hallazgos.filter(h => {
    const porNivel = filtro === 'todos' || h.nivel === filtro;
    const porCat   = categoriaFiltro === 'todas' || h.categoria === categoriaFiltro;
    return porNivel && porCat;
  }) || [];

  const categorias = reporte ? [...new Set(reporte.hallazgos.map(h => h.categoria))] : [];
  const cfg        = reporte ? NIVEL_CONFIG[reporte.nivelGeneral] : null;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Auditor fiscal automático</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
        Valida RFC, CURP, NSS, SBC, ISR, duplicados y riesgos fiscales automáticamente.
      </p>

      {/* Selector + botón */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'flex-end' }}>
        <div className="form-group" style={{ flex: 1, maxWidth: 400, marginBottom: 0 }}>
          <label>Empresa a auditar</label>
          <select value={empresaId} onChange={e => { setEmpresaId(e.target.value); setReporte(null); }}>
            <option value="">Seleccionar...</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
          </select>
        </div>
        <button
          onClick={auditar}
          disabled={!empresaId || cargando}
          style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: '#1e293b', color: '#fff', cursor: 'pointer',
            fontSize: 14, fontWeight: 500
          }}
        >
          {cargando ? 'Auditando...' : 'Ejecutar auditoría'}
        </button>
      </div>

      {reporte && (
        <>
          {/* Banner nivel general */}
          <div style={{
            background: cfg.bg, border: `2px solid ${cfg.border}`,
            borderRadius: 12, padding: 20, marginBottom: 20,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 28 }}>{cfg.icon}</span>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: cfg.color }}>{cfg.label}</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    {reporte.empresa} · {reporte.rfc} · Auditado: {reporte.fechaAuditoria}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 13, color: '#374151' }}>
                {reporte.totalEmpleados} empleados revisados · {reporte.totalHallazgos} hallazgos encontrados
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { nivel: 'alto',  label: 'Críticos', count: reporte.resumen.altos },
                { nivel: 'medio', label: 'Medios',   count: reporte.resumen.medios },
                { nivel: 'bajo',  label: 'Bajos',    count: reporte.resumen.bajos },
              ].map(({ nivel, label, count }) => {
                const c = NIVEL_CONFIG[nivel];
                return (
                  <div key={nivel} style={{ textAlign: 'center', background: c.bg, borderRadius: 10, padding: '12px 20px', border: `1px solid ${c.border}` }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{count}</div>
                    <div style={{ fontSize: 11, color: c.color }}>{label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sin hallazgos */}
          {reporte.totalHallazgos === 0 && (
            <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: 24, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#166534' }}>Sin hallazgos fiscales</div>
              <div style={{ fontSize: 13, color: '#16a34a', marginTop: 4 }}>
                Todos los datos de empleados son correctos y no se detectaron riesgos.
              </div>
            </div>
          )}

          {reporte.totalHallazgos > 0 && (
            <>
              {/* Filtros */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>Nivel:</span>
                {['todos', 'alto', 'medio', 'bajo'].map(n => (
                  <button key={n} onClick={() => setFiltro(n)} style={{
                    padding: '4px 14px', borderRadius: 20, border: 'none', cursor: 'pointer',
                    fontSize: 12, fontWeight: 500,
                    background: filtro === n ? '#1e293b' : '#f1f5f9',
                    color: filtro === n ? '#fff' : '#475569'
                  }}>
                    {n === 'todos' ? 'Todos' : NIVEL_CONFIG[n].label}
                  </button>
                ))}
                <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>Categoría:</span>
                <select value={categoriaFiltro} onChange={e => setCat(e.target.value)} style={{ fontSize: 12, padding: '4px 8px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <option value="todas">Todas</option>
                  {categorias.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Lista de hallazgos */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {hallazgosFiltrados.map((h, i) => {
                  const c = NIVEL_CONFIG[h.nivel];
                  return (
                    <div key={i} style={{
                      background: c.bg, border: `1px solid ${c.border}`,
                      borderRadius: 10, padding: '14px 16px',
                      display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 14, alignItems: 'start'
                    }}>
                      <div style={{ textAlign: 'center', paddingTop: 2 }}>
                        <div style={{ fontSize: 20 }}>{CATEGORIA_ICON[h.categoria] || '📌'}</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{h.empleado}</span>
                          <span style={{
                            fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 20,
                            background: `${c.color}20`, color: c.color
                          }}>
                            {h.categoria}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, color: '#374151', marginBottom: 4 }}>{h.mensaje}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>{h.detalle}</div>
                      </div>
                      <div>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: '4px 12px', borderRadius: 20,
                          background: c.color + '20', color: c.color, whiteSpace: 'nowrap'
                        }}>
                          {c.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Resumen por categoría */}
              <div className="card" style={{ marginTop: 20 }}>
                <h2>Resumen por categoría</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
                  {categorias.map(cat => {
                    const items  = reporte.hallazgos.filter(h => h.categoria === cat);
                    const maxNivel = items.some(h => h.nivel === 'alto') ? 'alto' : items.some(h => h.nivel === 'medio') ? 'medio' : 'bajo';
                    const c      = NIVEL_CONFIG[maxNivel];
                    return (
                      <div key={cat} onClick={() => setCat(cat)} style={{
                        background: c.bg, border: `1px solid ${c.border}`,
                        borderRadius: 8, padding: 12, textAlign: 'center', cursor: 'pointer'
                      }}>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>{CATEGORIA_ICON[cat] || '📌'}</div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: c.color }}>{cat}</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: c.color, marginTop: 4 }}>{items.length}</div>
                        <div style={{ fontSize: 10, color: '#94a3b8' }}>hallazgo(s)</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}