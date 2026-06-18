import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { empleadosService, empresasService } from '../services/api';
import React from 'react';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Alert from '../components/Alert';
import { Save } from 'lucide-react';

export default function Empleados() {
  const [empleados, setEmpleados] = useState([]);
  const [empresas, setEmpresas] = useState([]);
  const [form, setForm] = useState({
    empresaId: '',codigoEmpleado: '', nombre: '', apellidoPaterno: '', apellidoMaterno: '',
    rfc: '', curp: '', nss: '', salarioDiario: '', tipoContrato: 1, tipoPeriodo: 2,
    fechaIngreso: '',
    banco: '', cuentaBancaria: '', clabe: ''
});

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  

  useEffect(() => {
    empleadosService.getAll().then(r => setEmpleados(r.data)).catch(() => {});
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
}, []);

  const guardar = async () => {
    if (!form.empresaId || !form.nombre || !form.rfc) { setError('Empresa, nombre y RFC son obligatorios.'); return; }
    setLoading(true); setError('');
    try {
      await empleadosService.create({ ...form, empresaId: parseInt(form.empresaId), salarioDiario: parseFloat(form.salarioDiario) });
      setForm({ empresaId: '', codigoEmpleado: '', nombre: '', apellidoPaterno: '', apellidoMaterno: '', rfc: '', curp: '', nss: '', salarioDiario: '', tipoContrato: 1, tipoPeriodo: 2, fechaIngreso: '', banco: '', cuentaBancaria: '', clabe: '' });
      empleadosService.getAll().then(r => setEmpleados(r.data));
    } catch { setError('Error al guardar empleado.'); }
    setLoading(false);
  };

  const f = (key, val) => setForm({ ...form, [key]: val });

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 24 }}>Empleados</h1>

      <Card title="Nuevo empleado">
        <div className="form-grid">
          <FormGroup label="Empresa">
            <Select value={form.empresaId} onChange={e => f('empresaId', e.target.value)}>
              <option value="">Seleccionar...</option>
              {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Código de empleado">
            <Input value={form.codigoEmpleado} onChange={e => f('codigoEmpleado', e.target.value)} placeholder="EMP001" />
          </FormGroup>
          <FormGroup label="Nombre">
            <Input value={form.nombre} onChange={e => f('nombre', e.target.value)} placeholder="Juan" />
          </FormGroup>
          <FormGroup label="Apellido paterno">
            <Input value={form.apellidoPaterno} onChange={e => f('apellidoPaterno', e.target.value)} placeholder="García" />
          </FormGroup>
          <FormGroup label="Apellido materno">
            <Input value={form.apellidoMaterno} onChange={e => f('apellidoMaterno', e.target.value)} placeholder="López" />
          </FormGroup>
          <FormGroup label="RFC">
            <Input value={form.rfc} onChange={e => f('rfc', e.target.value.toUpperCase())} placeholder="GALJ900101ABC" maxLength={13} />
          </FormGroup>
          <FormGroup label="CURP">
            <Input value={form.curp} onChange={e => f('curp', e.target.value.toUpperCase())} placeholder="GALJ900101HDFXXX01" maxLength={18} />
          </FormGroup>
          <FormGroup label="NSS">
            <Input value={form.nss} onChange={e => f('nss', e.target.value)} placeholder="12345678901" maxLength={11} />
          </FormGroup>
          <FormGroup label="Salario diario ($)">
            <Input type="number" value={form.salarioDiario} onChange={e => f('salarioDiario', e.target.value)} placeholder="350.00" />
          </FormGroup>
          <FormGroup label="Tipo de contrato">
            <Select value={form.tipoContrato} onChange={e => f('tipoContrato', parseInt(e.target.value))}>
              <option value={1}>Tiempo indefinido</option>
              <option value={2}>Tiempo determinado</option>
              <option value={3}>Honorarios</option>
            </Select>
          </FormGroup>
          <FormGroup label="Tipo de periodo">
            <Select value={form.tipoPeriodo} onChange={e => f('tipoPeriodo', parseInt(e.target.value))}>
              <option value={1}>Semanal</option>
              <option value={2}>Quincenal</option>
              <option value={3}>Mensual</option>
            </Select>
          </FormGroup>
          <FormGroup label="Fecha de ingreso">
            <Input type="date" value={form.fechaIngreso} onChange={e => f('fechaIngreso', e.target.value)} />
          </FormGroup>
          <FormGroup label="Banco">
            <Select value={form.banco} onChange={e => f('banco', e.target.value)}>
              <option value="">Seleccionar...</option>
              <option value="BBVA">BBVA</option>
              <option value="BANAMEX">Banamex</option>
              <option value="SANTANDER">Santander</option>
              <option value="BANORTE">Banorte</option>
              <option value="HSBC">HSBC</option>
              <option value="SCOTIABANK">Scotiabank</option>
              <option value="INBURSA">Inbursa</option>
            </Select>
          </FormGroup>
          <FormGroup label="CLABE interbancaria (18 dígitos)">
            <Input value={form.clabe} onChange={e => f('clabe', e.target.value)} placeholder="000000000000000000" maxLength={18} />
          </FormGroup>
          <FormGroup label="Cuenta bancaria">
            <Input value={form.cuentaBancaria} onChange={e => f('cuentaBancaria', e.target.value)} placeholder="0000000000" maxLength={16} />
          </FormGroup>
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <Button variant="primary" icon={Save} onClick={guardar} loading={loading}>
          {loading ? 'Guardando...' : 'Guardar empleado'}
        </Button>
      </Card>

      <Card title="Empleados registrados">
        <table>
          <thead>
            <tr><th>Nombre</th><th>RFC</th><th>NSS</th><th>Salario diario</th><th>Contrato</th><th>Ingreso</th></tr>
          </thead>
          <tbody>
            {empleados.map(e => (
              <tr key={e.id}>
                <td
                  onClick={() => navigate(`/empleados/${e.id}`)}
                  style={{ cursor: 'pointer', color: '#0ea5e9', fontWeight: 500 }}
                >
                  {e.nombre} {e.apellidoPaterno} {e.apellidoMaterno}
                </td>
                <td><code>{e.rfc}</code></td>
                <td>{e.nss}</td>
                <td>${parseFloat(e.salarioDiario).toFixed(2)}</td>
                <td>{['', 'Indefinido', 'Determinado', 'Honorarios'][e.tipoContrato]}</td>
                <td>{new Date(e.fechaIngreso).toLocaleDateString('es-MX')}</td>
              </tr>
            ))}
            {empleados.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: '#94a3b8' }}>Sin empleados registrados</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}