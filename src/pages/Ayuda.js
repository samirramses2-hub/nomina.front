import { useState } from 'react';

export default function Ayuda() {
  const [seccion, setSeccion] = useState('inicio');

  const SECCIONES = [
    { id: 'inicio',      label: 'Por dónde empezar' },
    { id: 'nomina',      label: 'Procesar nómina' },
    { id: 'cfdi',        label: 'CFDI y timbrado' },
    { id: 'fiscal',      label: 'Obligaciones fiscales' },
    { id: 'imss',        label: 'IMSS y seguridad social' },
    { id: 'ia',          label: 'Nuevos Módulos IA 🤖' },
    { id: 'preguntas',   label: 'Preguntas frecuentes' },
  ];

  const contenido = {
    inicio: {
      titulo: 'Por dónde empezar',
      pasos: [
        { num: '1', titulo: 'Registra tu empresa', desc: 'Ve a Empresas → llena RFC, razón social y régimen fiscal. Sin empresa no puedes hacer nada más.' },
        { num: '2', titulo: 'Agrega tus empleados', desc: 'Ve a Empleados → captura RFC, CURP, NSS, salario diario y datos bancarios (CLABE de 18 dígitos).' },
        { num: '3', titulo: 'Genera los periodos del año', desc: 'Ve a Generar periodos → selecciona quincenal o semanal → un clic crea los 24 o 52 periodos del año.' },
        { num: '4', titulo: 'Captura incidencias', desc: 'Ve a Carga masiva → descarga la plantilla CSV → llena faltas, vacaciones, horas extra → sube el archivo.' },
        { num: '5', titulo: 'Procesa la nómina', desc: 'Ve a Procesar todos → selecciona el periodo → Calcular nómina completa → Timbrar todos los CFDIs.' },
        { num: '6', titulo: 'Genera el layout bancario', desc: 'Ve a Dispersión SPEI → descarga el archivo → súbelo al portal de tu banco.' },
      ]
    },
    nomina: {
      titulo: 'Cómo procesar nómina',
      pasos: [
        { num: '①', titulo: 'Carga masiva (recomendado)', desc: 'Descarga la plantilla, llena incidencias de todos los empleados en Excel y sube el archivo. Ahorra horas.' },
        { num: '②', titulo: 'Captura individual', desc: 'En Calcular nómina puedes agregar incidencias empleado por empleado si prefieres mayor control.' },
        { num: '③', titulo: 'Procesamiento masivo', desc: 'Calcula y timbra toda la nómina en un clic. Muestra barra de progreso en tiempo real.' },
        { num: '④', titulo: 'Cierre automático', desc: 'El flujo más completo: verifica → calcula → timbra → cierra el periodo. Todo en un botón.' },
        { num: '⑤', titulo: 'Cola de timbrado', desc: 'Si el SAT falla, los CFDIs quedan en cola con reintentos automáticos. Nunca pierdes un timbrado.' },
      ]
    },
    cfdi: {
      titulo: 'CFDI de nómina',
      pasos: [
        { num: '!', titulo: '¿Qué es el CFDI de nómina?', desc: 'Es el comprobante fiscal que la empresa debe emitir por cada pago de nómina. El SAT lo exige desde 2014.' },
        { num: '!', titulo: '¿Cuándo timbrar?', desc: 'El CFDI debe timbrarse a más tardar en la fecha de pago. Timbrarlo después puede generar multas.' },
        { num: '!', titulo: 'UUID válido', desc: 'Después de timbrar verás un UUID (folio fiscal). Ese código es la prueba válida ante el SAT.' },
        { num: '!', titulo: 'Cancelación', desc: 'Si hay errores usa el módulo Cancelación CFDI. Motivo 01 = hay sustituto, Motivo 02 = sin sustituto.' },
        { num: '!', titulo: 'Producción', desc: 'En producción necesitas CSD real de la empresa cargado en Facturama y RFC correcto del empleado.' },
      ]
    },
    fiscal: {
      titulo: 'Obligaciones fiscales',
      pasos: [
        { num: 'E', titulo: 'ISR mensual (retención)', desc: 'El ISR se retiene a cada empleado en cada periodo. El sistema calcula automáticamente según tablas del SAT.' },
        { num: 'E', titulo: 'Ajuste anual ISR (diciembre)', desc: 'En diciembre debes calcular si retuviste de más o de menos ISR. El módulo Ajuste anual ISR lo hace automático.' },
        { num: 'E', titulo: 'PTU (mayo)', desc: 'En mayo se reparte el 10% de utilidades. El módulo Cálculo PTU lo reparte automáticamente por días y salarios.' },
        { num: 'E', titulo: 'Pólizas contables', desc: 'Cada periodo el módulo Pólizas contables genera los asientos automáticamente con cuentas del catálogo SAT.' },
        { num: 'E', titulo: 'Auditoría preventiva', desc: 'Usa el Auditor fiscal periódicamente para detectar RFC inválidos, SBC incorrecto o ISR fuera de rango.' },
      ]
    },
    imss: {
      titulo: 'IMSS y seguridad social',
      pasos: [
        { num: '#', titulo: 'SBC (Salario Base de Cotización)', desc: 'El SBC = Salario diario × Factor de integración (prestaciones). Es la base para cuotas IMSS. Se calcula automáticamente.' },
        { num: '#', titulo: 'Alta ante el IMSS', desc: 'Cuando contratas un empleado debes darle de alta en el IMSS dentro de los 5 días hábiles. Usa Movimientos IMSS.' },
        { num: '#', titulo: 'Baja ante el IMSS', desc: 'Al terminar la relación laboral debes dar de baja en el IMSS dentro de los 5 días. Genera el archivo IDSE.' },
        { num: '#', titulo: 'Modificación de salario', desc: 'Si cambias el salario debes reportar la modificación al IMSS en los 5 días siguientes. El módulo genera el aviso.' },
        { num: '#', titulo: 'Cuotas patronales', desc: 'La empresa paga ~30% adicional al salario en cuotas IMSS (EM, IV, Guard, Riesgo), SAR e INFONAVIT.' },
      ]
    },
    preguntas: {
      titulo: 'Preguntas frecuentes',
      pasos: [
        { num: '?', titulo: '¿Por qué no puedo timbrar?', desc: 'Verifica que el RFC del empleado tenga 13 caracteres, la CURP 18 caracteres y que Facturama tenga el CSD cargado.' },
        { num: '?', titulo: '¿Por qué el ISR es diferente cada periodo?', desc: 'El ISR cambia si hay incidencias (bonos, horas extra, faltas) que modifican la base gravable del periodo.' },
        { num: '?', titulo: '¿Qué es el subsidio al empleo?', desc: 'Es un beneficio del SAT que reduce el ISR a pagar para salarios bajos. El sistema lo aplica automáticamente.' },
        { num: '?', titulo: '¿Cómo agrego un nuevo ejercicio fiscal?', desc: 'Ve a Generar periodos, selecciona el año nuevo y genera los periodos. Los anteriores quedan guardados.' },
        { num: '?', titulo: '¿Puedo modificar una nómina ya timbrada?', desc: 'No directamente. Debes cancelar el CFDI (Cancelación CFDI) y generar uno nuevo con los datos correctos.' },
        { num: '?', titulo: '¿El sistema cumple con la reforma LFT 2023?', desc: 'Sí. La tabla de vacaciones incluye la reforma que aumentó los días mínimos. Actualizada a 12 días desde el primer año.' },
      ]
    },
    ia: {
      titulo: 'Herramientas de Inteligencia Artificial 🤖',
      pasos: [
        { num: '1', titulo: 'Predictor de Rotación (IA)', desc: 'Ubica la pestaña "Predictor IA (Rotación)". Muestra un modelo predictivo que analiza el historial de tus empleados y te avisa quién es más probable que renuncie para que le ofrezcas incentivos.' },
        { num: '2', titulo: 'Firma de Contratos en PDF', desc: 'Dentro del Perfil de cada Empleado (hasta abajo), encontrarás la firma electrónica en pantalla (Canvas). Al firmar, se auto-genera un PDF con validez legal y cláusulas personalizadas.' },
        { num: '3', titulo: 'Chatbot RH para Empleados', desc: 'Cuando un empleado inicia sesión en el Portal del Empleado, verá un asistente virtual flotante azul en la esquina. ¡Puede preguntarle sobre sus vacaciones, incidencias o nómina en lenguaje natural!' },
      ]
    }
  };

  const sec    = contenido[seccion];
  const colors = { '1':'#0ea5e9','2':'#22c55e','3':'#f59e0b','4':'#8b5cf6','5':'#ef4444','6':'#0ea5e9','①':'#0ea5e9','②':'#22c55e','③':'#f59e0b','④':'#8b5cf6','⑤':'#ef4444','!':'#f59e0b','E':'#22c55e','#':'#0ea5e9','?':'#8b5cf6' };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Guía del sistema</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Todo lo que necesitas saber para usar CONTALIX NOMINA.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 20, alignItems: 'start' }}>

        {/* Navegación lateral */}
        <div style={{ background: '#fff', borderRadius: 10, padding: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          {SECCIONES.map(s => (
            <button key={s.id} onClick={() => setSeccion(s.id)} style={{
              width: '100%', padding: '9px 12px', borderRadius: 6,
              border: 'none', cursor: 'pointer', textAlign: 'left',
              fontSize: 13, fontWeight: seccion === s.id ? 500 : 400,
              background: seccion === s.id ? '#eff6ff' : 'transparent',
              color: seccion === s.id ? '#0ea5e9' : '#374151',
              marginBottom: 2
            }}>
              {s.label}
            </button>
          ))}
        </div>

        {/* Contenido */}
        <div style={{ background: '#fff', borderRadius: 10, padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1e293b', marginBottom: 24 }}>{sec.titulo}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {sec.pasos.map((paso, i) => {
              const color = colors[paso.num] || '#0ea5e9';
              return (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                    background: `${color}15`, border: `2px solid ${color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700, color
                  }}>
                    {paso.num}
                  </div>
                  <div style={{ paddingTop: 4 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>{paso.titulo}</div>
                    <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{paso.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}