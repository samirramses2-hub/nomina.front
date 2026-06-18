import { useState, useEffect, useRef } from 'react';
import { empresasService, periodosService, cargaMasivaService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import FormGroup from '../components/FormGroup';
import Select from '../components/Select';
import Alert from '../components/Alert';
import { UploadCloud, CheckCircle, AlertCircle, FileSpreadsheet } from 'lucide-react';

export default function CargaMasiva() {
  const [empresas, setEmpresas]     = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [empresaId, setEmpresaId]   = useState('');
  const [periodoId, setPeriodoId]   = useState('');
  const [archivo, setArchivo]       = useState(null);
  const [resultado, setResultado]   = useState(null);
  const [cargando, setCargando]     = useState(false);
  const [arrastrado, setArrastrado] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    empresasService.getAll().then(r => setEmpresas(r.data)).catch(() => {});
  }, []);

  const seleccionarEmpresa = async (id) => {
    setEmpresaId(id); setPeriodoId(''); setResultado(null);
    if (!id) {
      setPeriodos([]);
      return;
    }
    const res = await periodosService.getByEmpresa(id);
    setPeriodos(res.data.filter(p => p.estado === 1)); // Solo periodos abiertos
  };

  const descargarPlantilla = async () => {
    const res = await cargaMasivaService.descargarPlantilla(periodoId);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a   = document.createElement('a');
    a.href = url; a.download = `plantilla_incidencias_${periodoId}.csv`;
    a.click();
  };

  const cargar = async () => {
    if (!archivo || !periodoId) return;
    setCargando(true); setResultado(null);
    try {
      const res = await cargaMasivaService.cargarIncidencias(periodoId, archivo);
      setResultado(res.data);
    } catch (e) {
      setResultado({ error: e.response?.data?.mensaje || e.response?.data || 'Error al procesar el archivo.' });
    }
    setCargando(false);
  };

  const onDrop = (e) => {
    e.preventDefault(); setArrastrado(false);
    const f = e.dataTransfer.files[0];
    if (f) setArchivo(f);
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Carga masiva de incidencias</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
        Sube un archivo Excel o CSV para procesar automáticamente las incidencias de múltiples empleados.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Panel izquierdo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card title="Configuración de carga">
            <FormGroup label="Empresa">
              <Select value={empresaId} onChange={e => seleccionarEmpresa(e.target.value)}>
                <option value="">Seleccionar...</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.razonSocial}</option>)}
              </Select>
            </FormGroup>

            <FormGroup label="Periodo (Abierto)">
              <Select value={periodoId} onChange={e => { setPeriodoId(e.target.value); setResultado(null); }} disabled={!empresaId}>
                <option value="">Seleccionar...</option>
                {periodos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.descripcion} ({new Date(p.fechaInicio).toLocaleDateString('es-MX')} — {new Date(p.fechaFin).toLocaleDateString('es-MX')})
                  </option>
                ))}
              </Select>
            </FormGroup>

            {periodoId && (
              <Button variant="outline" onClick={descargarPlantilla} style={{ width: '100%', marginTop: 8 }}>
                <FileSpreadsheet size={16} style={{ marginRight: 8 }} />
                Descargar plantilla CSV
              </Button>
            )}
          </Card>

          <Card title="Instrucciones">
            <ol style={{ paddingLeft: 20, fontSize: 13, color: '#475569', lineHeight: 2, margin: 0 }}>
              <li>Selecciona la empresa y el periodo de nómina activo.</li>
              <li>Descarga la plantilla CSV (incluye a todos los empleados de la empresa).</li>
              <li>Abre el archivo y llena las columnas de incidencias. Si un empleado no tiene incidencias de un tipo, déjalo en 0.</li>
              <li>Sube el archivo en la zona de la derecha y presiona <strong>Procesar</strong>.</li>
            </ol>
            <Alert type="info" style={{ marginTop: 16 }}>
              Formatos aceptados: <strong>.csv</strong>, <strong>.xls</strong> y <strong>.xlsx</strong>
            </Alert>
          </Card>
        </div>

        {/* Panel derecho */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card>
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setArrastrado(true); }}
              onDragLeave={() => setArrastrado(false)}
              onDrop={onDrop}
              style={{
                border: `2px dashed ${arrastrado ? '#38bdf8' : archivo ? '#22c55e' : '#cbd5e1'}`,
                borderRadius: 12, padding: '48px 24px', textAlign: 'center',
                cursor: 'pointer', background: arrastrado ? '#f0f9ff' : archivo ? '#f0fdf4' : '#f8fafc',
                transition: 'all 0.2s ease',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                style={{ display: 'none' }}
                onChange={e => setArchivo(e.target.files[0])}
              />
              
              {archivo ? (
                <>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#166534' }}>{archivo.name}</div>
                    <div style={{ fontSize: 13, color: '#16a34a', marginTop: 4 }}>
                      {(archivo.size / 1024).toFixed(1)} KB — clic para cambiar
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#f1f5f9', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UploadCloud size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#334155' }}>
                      Arrastra tu archivo aquí
                    </div>
                    <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>
                      o haz clic para explorar en tu equipo
                    </div>
                  </div>
                </>
              )}
            </div>

            <Button
              variant="primary"
              onClick={cargar}
              disabled={!archivo || !periodoId || cargando}
              style={{ width: '100%', marginTop: 20, padding: 12, fontSize: 15 }}
            >
              {cargando ? 'Analizando archivo...' : 'Procesar incidencias'}
            </Button>
          </Card>

          {/* Resultado */}
          {resultado && !resultado.error && (
            <Card title="Resultado de la carga">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                {[
                  { label: 'Procesados', valor: resultado.procesados, color: '#16a34a', bg: '#f0fdf4' },
                  { label: 'Omitidos',   valor: resultado.omitidos,   color: '#d97706', bg: '#fffbeb' },
                  { label: 'Errores',    valor: resultado.errores,     color: '#dc2626', bg: '#fef2f2' },
                ].map(({ label, valor, color, bg }) => (
                  <div key={label} style={{ background: bg, borderRadius: 8, padding: 16, textAlign: 'center', border: `1px solid ${color}20` }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color }}>{valor}</div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>{label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto', paddingRight: 4 }}>
                {resultado.resultados.map((r, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 16px', borderRadius: 8, border: '1px solid #e2e8f0',
                    background: r.procesado ? '#f8fafc' : r.omitido ? '#fff' : '#fef2f2'
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                        {r.nombre || r.codigo || r.rfc || 'Registro Desconocido'}
                      </div>
                      {r.error && (
                        <div style={{ fontSize: 12, color: '#dc2626', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <AlertCircle size={14} /> {r.error}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {r.incidencias > 0 && (
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#16a34a', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle size={14} /> {r.incidencias} registradas
                        </span>
                      )}
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20,
                        background: r.procesado ? '#dcfce7' : r.omitido ? '#f1f5f9' : '#fee2e2',
                        color: r.procesado ? '#166534' : r.omitido ? '#64748b' : '#991b1b'
                      }}>
                        {r.procesado ? 'PROCESADO' : r.omitido ? 'OMITIDO' : 'ERROR'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {resultado?.error && (
            <Alert type="error" style={{ marginTop: 0 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Error en la carga</div>
              {resultado.error}
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}