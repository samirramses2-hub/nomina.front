export default function Atajos() {
  const grupos = [
    {
      titulo: 'Flujo mensual recomendado',
      color: '#0ea5e9',
      items: [
        { accion: 'Inicio de periodo',    desc: 'Verifica que el periodo esté abierto en Generar periodos' },
        { accion: 'Captura incidencias',  desc: 'Descarga plantilla → llena → sube en Carga masiva' },
        { accion: 'Revisa alertas',       desc: 'Dashboard → sección de alertas' },
        { accion: 'Procesa nómina',       desc: 'Procesar todos → Calcular → Timbrar' },
        { accion: 'Descarga layout',      desc: 'Dispersión SPEI → Descargar layout bancario' },
        { accion: 'Cierra el periodo',    desc: 'Cierre automático → ejecutar' },
      ]
    },
    {
      titulo: 'Acciones urgentes',
      color: '#ef4444',
      items: [
        { accion: 'Empleado nuevo',       desc: 'Empleados → Agregar → Movimientos IMSS → Alta' },
        { accion: 'Baja de empleado',     desc: 'Movimientos IMSS → Baja → Finiquito y liquidación' },
        { accion: 'Cambio de salario',    desc: 'Historial salarial → Nuevo cambio → Movimientos IMSS → Modificación' },
        { accion: 'CFDI con error',       desc: 'Cancelación CFDI → Motivo 01 → Volver a timbrar' },
        { accion: 'SAT no responde',      desc: 'Cola de timbrado → los CFDIs quedan guardados con reintento automático' },
      ]
    },
    {
      titulo: 'Obligaciones anuales',
      color: '#22c55e',
      items: [
        { accion: 'Enero',    desc: 'Generar periodos del nuevo ejercicio' },
        { accion: 'Febrero',  desc: 'Constancias de retenciones a empleados' },
        { accion: 'Mayo',     desc: 'Cálculo y pago de PTU' },
        { accion: 'Diciembre',desc: 'Ajuste anual de ISR + pago de aguinaldo' },
        { accion: 'Todo el año', desc: 'Auditor fiscal mensual para prevenir multas' },
      ]
    },
    {
      titulo: 'Módulos por rol',
      color: '#8b5cf6',
      items: [
        { accion: 'Director',    desc: 'Modo directivo → Dashboard → Simulación avanzada' },
        { accion: 'Contador',    desc: 'Todo el sistema excepto Usuarios' },
        { accion: 'RRHH',        desc: 'Empleados → Vacaciones → Finiquito → Simulador' },
        { accion: 'Capturista',  desc: 'Carga masiva → Calcular nómina' },
        { accion: 'Empleado',    desc: 'Portal → ver recibos y vacaciones propias' },
      ]
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Atajos y flujos rápidos</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Referencia rápida de las acciones más comunes.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {grupos.map(grupo => (
          <div key={grupo.titulo} style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', borderTop: `3px solid ${grupo.color}` }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: grupo.color, marginBottom: 16 }}>{grupo.titulo}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {grupo.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{
                    background: `${grupo.color}15`, color: grupo.color,
                    fontSize: 11, fontWeight: 600, padding: '3px 8px',
                    borderRadius: 4, flexShrink: 0, marginTop: 1
                  }}>
                    {item.accion}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}