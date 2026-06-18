import { useState, useEffect } from 'react';
import { periodosService, empresasService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Save, Lock } from 'lucide-react';

export default function Periodos() {
  const [periodos, setPeriodos] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [form, setForm] = useState({ empresaId: '', fechaInicio: '', fechaFin: '', tipoPeriodo: 2, ejercicioFiscal: new Date().getFullYear() });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { 
  empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {}); 
}, []);

  const cargarPeriodos = async (empresaId) => {
    if (!empresaId) return;
    const res = await periodosService.getByEmpresa(empresaId);
    setPeriodos(res.data);
  };

  const guardar = async () => {
    if (!form.empresaId || !form.fechaInicio || !form.fechaFin) { setError('Todos los campos son obligatorios.'); return; }
    setLoading(true); setError('');
    try {
      await periodosService.create({ ...form, empresaId: parseInt(form.empresaId) });
      cargarPeriodos(form.empresaId);
    } catch (e) {
      setError(e.response?.data || 'Error al crear periodo.');
    }
    setLoading(false);
  };

  const cerrar = async (id) => {
    if (!window.confirm('¿Cerrar este periodo? No podrás agregar más incidencias.')) return;
    await periodosService.cerrar(id);
    cargarPeriodos(form.empresaId);
  };

  const estados = ['', 'Abierto', 'Calculado', 'Cerrado'];
  const f = (key, val) => setForm({ ...form, [key]: val });

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Periodos de nómina</h1>

      <Card title="Nuevo periodo">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          <FormGroup label="Empresa">
            <Select value={form.empresaId} onChange={e => { f('empresaId', e.target.value); cargarPeriodos(e.target.value); }}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Ejercicio fiscal">
            <Input type="number" value={form.ejercicioFiscal} onChange={e => f('ejercicioFiscal', parseInt(e.target.value))} />
          </FormGroup>
          <FormGroup label="Fecha inicio">
            <Input type="date" value={form.fechaInicio} onChange={e => f('fechaInicio', e.target.value)} />
          </FormGroup>
          <FormGroup label="Fecha fin">
            <Input type="date" value={form.fechaFin} onChange={e => f('fechaFin', e.target.value)} />
          </FormGroup>
          <FormGroup label="Tipo de periodo">
            <Select value={form.tipoPeriodo} onChange={e => f('tipoPeriodo', parseInt(e.target.value))}>
              <option value={1}>Semanal</option>
              <option value={2}>Quincenal</option>
              <option value={3}>Mensual</option>
            </Select>
          </FormGroup>
        </div>
        {error && <div style={{ marginTop: 12, marginBottom: 12 }}><Alert variant="danger" message={error} /></div>}
        <div style={{ marginTop: 16 }}>
          <Button variant="primary" icon={Save} onClick={guardar} disabled={loading}>
            {loading ? 'Guardando...' : 'Crear periodo'}
          </Button>
        </div>
      </Card>

      <Card title="Periodos registrados">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '8px 0' }}>Inicio</th>
                <th>Fin</th>
                <th>Tipo</th>
                <th>Ejercicio</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {periodos.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 0', color: '#1e293b' }}>{new Date(p.fechaInicio).toLocaleDateString('es-MX')}</td>
                  <td style={{ color: '#1e293b' }}>{new Date(p.fechaFin).toLocaleDateString('es-MX')}</td>
                  <td style={{ color: '#64748b' }}>{['', 'Semanal', 'Quincenal', 'Mensual'][p.tipoPeriodo]}</td>
                  <td style={{ color: '#64748b' }}>{p.ejercicioFiscal}</td>
                  <td>
                    <span style={{ 
                      background: p.estado === 1 ? '#dcfce7' : '#f1f5f9', 
                      color: p.estado === 1 ? '#166534' : '#475569',
                      padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 500
                    }}>
                      {estados[p.estado]}
                    </span>
                  </td>
                  <td>{p.estado === 1 && <Button variant="danger" icon={Lock} style={{ padding: '4px 8px', fontSize: 11 }} onClick={() => cerrar(p.id)}>Cerrar</Button>}</td>
                </tr>
              ))}
              {periodos.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20, color: '#94a3b8' }}>Selecciona una empresa para ver sus periodos</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}