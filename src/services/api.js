import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5106/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authService = {
  login:    (datos) => api.post('/auth/login', datos),
  register: (datos) => api.post('/auth/register', datos),
  registroCliente: (datos) => api.post('/auth/registro-cliente', datos),
  verificarEmail: (datos) => api.post('/auth/verificar-email', datos),
  recuperarPassword: (datos) => api.post('/auth/recuperar-password', datos),
  usuarios: ()      => api.get('/auth/usuarios')
};

export const empresasService = {
  getAll: () => api.get('/empresas'),
  getById: (id) => api.get(`/empresas/${id}`),
  create: (data) => api.post('/empresas', data)
};

export const empleadosService = {
  getAll: () => api.get('/empleados'),
  getByEmpresa: (empresaId) => api.get(`/empleados/empresa/${empresaId}`),
  getById: (id) => api.get(`/empleados/${id}`),
  create: (data) => api.post('/empleados', data),
  update: (id, data) => api.put(`/empleados/${id}`, data),
};

export const periodosService = {
  getByEmpresa: (empresaId) => api.get(`/periodosNomina/empresa/${empresaId}`),
  create: (data) => api.post('/periodosNomina', data),
  cerrar: (id) => api.patch(`/periodosNomina/${id}/cerrar`)
};

export const incidenciasService = {
  getByPeriodo: (periodoId) => api.get(`/incidencias/periodo/${periodoId}`),
  create: (data) => api.post('/incidencias', data),
  delete: (id) => api.delete(`/incidencias/${id}`)
};

export const calculoService = {
  simular: (empleadoId, periodoId) => api.get(`/calculo/simular/${empleadoId}/${periodoId}`),
  recibo: (empleadoId, periodoId) => api.get(`/calculo/recibo/${empleadoId}/${periodoId}`, { responseType: 'blob' })
};

export const contratosService = {
  generar: (empleadoId, datos) => api.post(`/contratos/generar/${empleadoId}`, datos, { responseType: 'blob' })
};

export const imssService = {
  calcular: (empleadoId, periodoId) => api.get(`/calculo/imss/${empleadoId}/${periodoId}`)
};

export const reportesService = {
  getNomina: (periodoId) => api.get(`/reportes/nomina/${periodoId}`)
};

export const cfdiService = {
  timbrar: (empleadoId, periodoId, overrideCalculo = null) => api.post(`/cfdi/timbrar/${empleadoId}/${periodoId}`, overrideCalculo)
};

export const dashboardService = {
  get: (empresaId) => api.get(`/dashboard/${empresaId}`)
};

export const simuladorService = {
  calcular: (datos) => api.post('/Simulador', datos),
  calcularInverso: (datos) => api.post('/Simulador/inverso', datos)
};

export const pagosService = {
  getResumen: (periodoId) => api.get(`/pagos/resumen/${periodoId}`),
  descargarLayout: (periodoId) => api.get(`/pagos/layout/${periodoId}`, { responseType: 'blob' })
};

export const ajusteISRService = {
  calcular: (empresaId, ejercicio) => api.get(`/ajusteISR/${empresaId}/${ejercicio}`)
};

export const polizasService = {
  get: (periodoId) => api.get(`/polizas/${periodoId}`)
};

export const procesamientoService = {
  calcularMasivo: (periodoId) => api.get(`/procesamiento/calcular/${periodoId}`)
};

export const perfilService = {
  get: (empleadoId) => api.get(`/empleados/${empleadoId}/perfil`)
};

export const generacionService = {
  preview:  (ejercicio, tipoPeriodo, diasPago) => api.get(`/generacionPeriodos/preview?ejercicio=${ejercicio}&tipoPeriodo=${tipoPeriodo}&diasPago=${diasPago}`),
  generar:  (datos) => api.post('/generacionPeriodos', datos)
};

export const cierreService = {
  verificar: (periodoId) => api.get(`/cierre/verificar/${periodoId}`),
  ejecutar:  (periodoId) => api.post(`/cierre/ejecutar/${periodoId}`)
};

export const cargaMasivaService = {
  descargarPlantilla: (periodoId) => api.get(`/cargaMasiva/plantilla/${periodoId}`, { responseType: 'blob' }),
  cargarIncidencias:  (periodoId, archivo) => {
    const form = new FormData();
    form.append('archivo', archivo);
    return api.post(`/cargaMasiva/incidencias/${periodoId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export const portalService = {
  get: (empleadoId) => api.get(`/portal/${empleadoId}`)
};

export const ptuService = {
  calcular: (datos) => api.post('/ptu/calcular', datos)
};

export const finiquitoService = {
  calcular: (empleadoId, fechaBaja, tipoSeparacion, sdi) =>
    api.get(`/finiquito/calcular/${empleadoId}?fechaBaja=${fechaBaja}&tipoSeparacion=${tipoSeparacion}${sdi ? `&salarioDiarioIntegrado=${sdi}` : ''}`)
};

export const imssMovService = {
  getByEmpresa:   (empresaId)  => api.get(`/movimientosIMSS/empresa/${empresaId}`),
  crear:          (datos)      => api.post('/movimientosIMSS', datos),
  marcarReportado:(id)         => api.patch(`/movimientosIMSS/${id}/reportado`),
  generarIDSE:    (empresaId)  => api.get(`/movimientosIMSS/generar-idse/${empresaId}`, { responseType: 'blob' }),
  alertas:        (empresaId)  => api.get(`/movimientosIMSS/alertas/${empresaId}`)
};

export const vacacionesService = {
  getByEmpresa: (empresaId)  => api.get(`/vacaciones/empresa/${empresaId}`),
  getByEmpleado:(empleadoId) => api.get(`/vacaciones/empleado/${empleadoId}`),
  getSolicitudes: (empresaId) => api.get(`/vacaciones/solicitudes/${empresaId}`),
  solicitar: (data) => api.post('/vacaciones/solicitar', data),
  resolver: (id, data) => api.put(`/vacaciones/solicitudes/${id}/resolver`, data)
};

export const simAvanzadaService = {
  simular: (datos) => api.post('/simulacionAvanzada/nomina', datos)
};

export const motorReglasService = {
  getConceptos: (empresaId) => api.get(`/motorReglas/conceptos/${empresaId}`),
  guardarConcepto: (datos)  => api.post('/motorReglas/conceptos', datos)
};

export const predictorService = {
  getRiesgos: (empresaId) => api.get(`/PredictorIA/riesgos/${empresaId}`)
};

export const auditorService = {
  auditar: (empresaId) => api.get(`/auditor/${empresaId}`)
};

export const chatIAService = {
  getContexto: (empresaId) => api.get(`/chatIA/contexto/${empresaId}`),
  preguntar:   (datos)     => api.post('/chatIA/preguntar', datos)
};


export const salarioService = {
  getHistorial:  (empleadoId) => api.get(`/salario/historial/${empleadoId}`),
  registrarCambio: (datos)   => api.post('/salario/cambio', datos),
  getByEmpresa:  (empresaId) => api.get(`/salario/empresa/${empresaId}`),
  getVigente:    (empleadoId, fecha) => api.get(`/salario/vigente/${empleadoId}?fecha=${fecha}`)
};

export const cancelacionService = {
  getCFDIs:  (empresaId) => api.get(`/cancelacion/empresa/${empresaId}`),
  cancelar:  (cfdiId, datos) => api.post(`/cancelacion/cancelar/${cfdiId}`, datos)
};

export const directivoService = {
  get: (empresaId, ejercicio) => api.get(`/directivo/${empresaId}?ejercicio=${ejercicio}`)
};

export const colaService = {
  encolar:          (periodoId, diferido, fecha) => api.post(`/colaTimbrado/encolar/${periodoId}?diferido=${diferido}${fecha ? `&fechaDiferido=${fecha}` : ''}`),
  getEstado:        (periodoId) => api.get(`/colaTimbrado/estado/${periodoId}`),
  procesar:         (periodoId) => api.post(`/colaTimbrado/procesar/${periodoId}`),
  reintentar:       (itemId)    => api.post(`/colaTimbrado/reintentar/${itemId}`),
  cancelar:         (itemId)    => api.post(`/colaTimbrado/cancelar/${itemId}`),
  activarDiferidos: ()          => api.post('/colaTimbrado/activar-diferidos')
};

export const suaService = {
  getCedula:      (empresaId, mes, anio) => api.get(`/sua/cedula/${empresaId}?mes=${mes}&anio=${anio}`),
  descargarSUA:   (empresaId, mes, anio) => api.get(`/sua/archivo-sua/${empresaId}?mes=${mes}&anio=${anio}`, { responseType: 'blob' }),
  getComparativo: (empresaId, anio)      => api.get(`/sua/comparativo/${empresaId}?anio=${anio}`)
};

export const notificacionesService = {
  notificarRecibo:   (datos)     => api.post('/notificaciones/recibo-timbrado', datos),
  alertaCierre:      (periodoId) => api.post('/notificaciones/alerta-cierre', { periodoId }),
  notificarError:    (datos)     => api.post('/notificaciones/error-timbrado', datos),
  resumenNomina:     (datos)     => api.post('/notificaciones/resumen-nomina', datos),
  verificarAlertas:  ()          => api.post('/notificaciones/verificar-alertas')
};

export const asistenciaService = {
  registrarEntrada:      (datos)              => api.post('/asistencia/entrada', datos),
  registrarSalida:       (datos)              => api.post('/asistencia/salida', datos),
  registrarFalta:        (datos)              => api.post('/asistencia/falta', datos),
  getByEmpresa:          (empresaId, d, h)    => api.get(`/asistencia/empresa/${empresaId}?desde=${d}&hasta=${h}`),
  getHorario:            (empleadoId)         => api.get(`/asistencia/horario/${empleadoId}`),
  guardarHorario:        (datos)              => api.post('/asistencia/horario', datos),
  generarQR:             (empleadoId)         => api.get(`/asistencia/qr/${empleadoId}`),
  convertirIncidencias:  (periodoId)          => api.post(`/asistencia/convertir-incidencias/${periodoId}`)
};

export const prestamosService = {
  getByEmpresa:      (empresaId) => api.get(`/prestamos/empresa/${empresaId}`),
  getAmortizacion:   (id)        => api.get(`/prestamos/${id}/amortizacion`),
  crear:             (datos)     => api.post('/prestamos', datos),
  registrarPago:     (id, datos) => api.post(`/prestamos/${id}/pago`, datos),
  aplicarDescuentos: (periodoId) => api.post(`/prestamos/aplicar-descuentos/${periodoId}`)
};

export const constanciasService = {
  constanciaPercepciones: (empleadoId, ejercicio) => api.get(`/constancias/percepciones/${empleadoId}/${ejercicio}`, { responseType: 'blob' }),
  cartaTrabajo: (empleadoId) => api.get(`/constancias/carta-trabajo/${empleadoId}`, { responseType: 'blob' })
};

export const multiempresaService = {
  getMisEmpresas:     (usuarioId)          => api.get(`/multiempresa/mis-empresas/${usuarioId}`),
  asignar:            (datos)              => api.post('/multiempresa/asignar', datos),
  revocar:            (usuarioId, empId)   => api.delete(`/multiempresa/revocar/${usuarioId}/${empId}`),
  dashboard:          (usuarioId)          => api.get(`/multiempresa/dashboard/${usuarioId}`),
  cambiarEmpresa:     (datos)              => api.post('/multiempresa/cambiar-empresa', datos),
  usuariosEmpresas:   ()                   => api.get('/multiempresa/usuarios-empresas')
};

export const chatbotService = {
  preguntar: (datos) => api.post('/chatbot/preguntar', datos)
};

export const departamentosService = {
  getByEmpresa:    (empresaId)           => api.get(`/departamentos/empresa/${empresaId}`),
  crear:           (datos)               => api.post('/departamentos', datos),
  actualizar:      (id, datos)           => api.put(`/departamentos/${id}`, datos),
  eliminar:        (id)                  => api.delete(`/departamentos/${id}`),
  asignarEmpleado: (id, datos)           => api.post(`/departamentos/${id}/asignar-empleado`, datos),
  costo:           (empresaId, periodoId)=> api.get(`/departamentos/costo/${empresaId}/${periodoId}`),
  organigrama:     (empresaId)           => api.get(`/departamentos/organigrama/${empresaId}`)
};

export const backupsService = {
  getHistorial: () => api.get('/Backups'),
  generar: () => api.post('/Backups/generar'),
  descargar: (id) => api.get(`/backup/descargar/${id}`, { responseType: 'blob' })
};

export const onboardingService = {
  procesarCSF: (formData) => api.post('/Onboarding/procesar-csf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

export const conciliacionService = {
  auditar: (empresaId, ejercicio, mes) => api.get(`/conciliacion/${empresaId}/${ejercicio}/${mes}`)
};

export const beneficiosService = {
  get: (empleadoId) => api.get(`/Beneficios/${empleadoId}`),
  canjear: (empleadoId, recompensaId) => api.post('/Beneficios/canjear', { empleadoId, recompensaId })
};