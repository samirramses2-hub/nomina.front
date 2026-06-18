import { useState, useEffect } from 'react';
import { empresasService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Save } from 'lucide-react';

export default function Empresas() {
  const [empresas, setEmpresas] = useState([]);
  const [form, setForm] = useState({ razonSocial: '', rfc: '', regimenFiscal: '', domicilioFiscal: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { cargar(); }, []);

 const cargar = async () => {
    try {
        const res = await empresasService.getAll();
        setEmpresas(res.data);
    } catch {}
};

  const guardar = async () => {
    if (!form.razonSocial || !form.rfc) { setError('Razón social y RFC son obligatorios.'); return; }
    setLoading(true); setError('');
    try {
      await empresasService.create(form);
      setForm({ razonSocial: '', rfc: '', regimenFiscal: '', domicilioFiscal: '' });
      cargar();
    } catch (e) {
      setError('Error al guardar. Verifica que el RFC no esté duplicado.');
    }
    setLoading(false);
  };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Empresas</h1>

      <Card title="Nueva empresa">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
          <FormGroup label="Razón social">
            <Input value={form.razonSocial} onChange={e => setForm({ ...form, razonSocial: e.target.value })} placeholder="Mi Empresa SA de CV" />
          </FormGroup>
          <FormGroup label="RFC">
            <Input value={form.rfc} onChange={e => setForm({ ...form, rfc: e.target.value.toUpperCase() })} placeholder="MEM123456789" maxLength={13} />
          </FormGroup>
          <FormGroup label="Régimen fiscal">
            <Select value={form.regimenFiscal} onChange={e => setForm({ ...form, regimenFiscal: e.target.value })}>
              <option value="">Seleccionar...</option>
              <option value="601">601 - General de Ley Personas Morales</option>
              <option value="603">603 - Personas Morales con Fines no Lucrativos</option>
              <option value="612">612 - Personas Físicas con Actividades Empresariales</option>
              <option value="626">626 - Régimen Simplificado de Confianza</option>
            </Select>
          </FormGroup>
          <FormGroup label="Domicilio fiscal">
            <Input value={form.domicilioFiscal} onChange={e => setForm({ ...form, domicilioFiscal: e.target.value })} placeholder="Calle, Ciudad" />
          </FormGroup>
        </div>
        {error && <div style={{ marginTop: 12, marginBottom: 12 }}><Alert variant="danger" message={error} /></div>}
        <div style={{ marginTop: 16 }}>
          <Button variant="primary" icon={Save} onClick={guardar} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar empresa'}
          </Button>
        </div>
      </Card>

      <Card title="Empresas registradas">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '8px 0' }}>Razón social</th>
                <th>RFC</th>
                <th>Régimen</th>
                <th>Domicilio</th>
              </tr>
            </thead>
            <tbody>
              {empresas.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 0', fontWeight: 500, color: '#1e293b' }}>{e.razonSocial}</td>
                  <td><code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{e.rfc}</code></td>
                  <td style={{ color: '#64748b' }}>{e.regimenFiscal}</td>
                  <td style={{ color: '#64748b' }}>{e.domicilioFiscal}</td>
                </tr>
              ))}
              {empresas.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20, color: '#94a3b8' }}>Sin empresas registradas</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}