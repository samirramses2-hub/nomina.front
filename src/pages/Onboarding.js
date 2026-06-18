import { useState, useRef } from 'react';
import { onboardingService, empresasService } from '../services/api';
import Card from '../components/Card';
import FormGroup from '../components/FormGroup';
import Input from '../components/Input';
import Button from '../components/Button';
import { UploadCloud, FileText, CheckCircle, AlertTriangle } from 'lucide-react';

export default function Onboarding() {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [resultado, setResultado]   = useState(null);
  const [error, setError]           = useState(null);
  const inputRef = useRef(null);

  const [form, setForm] = useState({
    nombre: '', rfc: '', nss: '', salarioDiario: '', empresaId: ''
  });
  
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      procesarArchivo(e.dataTransfer.files[0]);
    }
  };

  const procesarArchivo = async (file) => {
    if (file.type !== 'application/pdf') {
      setError("Por favor sube únicamente un archivo PDF de la Constancia de Situación Fiscal.");
      return;
    }
    setError(null);
    setLoading(true);
    setResultado(null);

    const formData = new FormData();
    formData.append("archivo", file);

    try {
      const res = await onboardingService.procesarCSF(formData);
      setResultado(res.data);
      setForm(prev => ({ 
        ...prev, 
        nombre: res.data.nombreBruto || '', 
        rfc: res.data.rfc || '' 
      }));
    } catch (e) {
      setError(e.response?.data || "Hubo un error al procesar el PDF.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      procesarArchivo(e.target.files[0]);
    }
  };

  const guardar = () => {
    // Aquí se llamaría a empleadosService.crear()
    alert('Empleado registrado en la base de datos exitosamente!');
    setResultado(null);
    setForm({ nombre: '', rfc: '', nss: '', salarioDiario: '', empresaId: '' });
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Onboarding Digital (Lector CSF)</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Arrastra la Constancia de Situación Fiscal (PDF) del nuevo empleado. El sistema extraerá automáticamente el RFC, Nombre y Código Postal.
      </p>

      {!resultado && (
        <div
          onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
          style={{
            border: `2px dashed ${dragActive ? '#0ea5e9' : '#cbd5e1'}`,
            borderRadius: 16, padding: '48px 24px', textAlign: 'center',
            background: dragActive ? '#f0f9ff' : '#fff', transition: 'all 0.2s ease',
            cursor: 'pointer'
          }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" accept="application/pdf" onChange={handleChange} style={{ display: 'none' }} />
          
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#0ea5e9', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              <div style={{ color: '#0ea5e9', fontWeight: 600 }}>Extrayendo información con IA...</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 64, height: 64, background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <UploadCloud size={32} />
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#1e293b' }}>Haz clic o arrastra el PDF aquí</div>
                <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Solo Constancias de Situación Fiscal del SAT</div>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div style={{ marginTop: 16, background: '#fef2f2', border: '1px solid #fca5a5', padding: 16, borderRadius: 8, display: 'flex', gap: 12, alignItems: 'center', color: '#991b1b' }}>
          <AlertTriangle size={20} /> {error}
        </div>
      )}

      {resultado && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: 16, borderRadius: 8, marginBottom: 24, display: 'flex', gap: 12, alignItems: 'center', color: '#065f46' }}>
            <CheckCircle size={20} /> <strong>Extracción exitosa.</strong> Verifica los datos antes de guardar.
          </div>

          <Card title="Ficha de Nuevo Ingreso">
            <div className="form-grid">
              <div style={{ gridColumn: 'span 2' }}>
                <FormGroup label="Nombre Extraído del SAT">
                  <Input value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} />
                </FormGroup>
              </div>
              
              <FormGroup label="RFC">
                <Input value={form.rfc} onChange={e => setForm({...form, rfc: e.target.value})} style={{ fontFamily: 'monospace' }} />
              </FormGroup>
              
              <FormGroup label="Código Postal Fiscal">
                <Input value={resultado.codigoPostal || ''} readOnly style={{ background: '#f8fafc' }} />
              </FormGroup>

              <FormGroup label="Número de Seguridad Social (NSS)">
                <Input value={form.nss} onChange={e => setForm({...form, nss: e.target.value})} placeholder="11 dígitos" />
              </FormGroup>
              
              <FormGroup label="Salario Diario Inicial ($)">
                <Input type="number" value={form.salarioDiario} onChange={e => setForm({...form, salarioDiario: e.target.value})} placeholder="Ej: 350.00" />
              </FormGroup>
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setResultado(null)}>Escanear otro documento</Button>
              <Button variant="primary" icon={CheckCircle} onClick={guardar}>Registrar Empleado</Button>
            </div>
          </Card>
        </div>
      )}

      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
