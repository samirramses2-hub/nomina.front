import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard          from './pages/Dashboard';
import Empresas           from './pages/Empresas';
import Empleados          from './pages/Empleados';
import PerfilEmpleado     from './pages/PerfilEmpleado';
import Periodos           from './pages/Periodos';
import GeneracionPeriodos from './pages/GeneracionPeriodos';
import Nomina             from './pages/Nomina';
import ProcesamientoMasivo from './pages/ProcesamientoMasivo';
import CierrePeriodo      from './pages/CierrePeriodo';
import CargaMasiva        from './pages/CargaMasiva';
import Reportes           from './pages/Reportes';
import Pagos              from './pages/Pagos';
import Simulador          from './pages/Simulador';
import AjusteISR          from './pages/AjusteISR';
import Polizas            from './pages/Polizas';
import Usuarios           from './pages/Usuarios';
import Login              from './pages/Login';
import RegistroCliente    from './pages/RegistroCliente';
import './App.css';
import Portal from './pages/Portal';
import PTU from './pages/PTU';
import Finiquito from './pages/Finiquito';
import MovimientosIMSS from './pages/MovimientosIMSS';
import Vacaciones from './pages/Vacaciones';
import CalculadoraInversa from './pages/CalculadoraInversa';
import Onboarding from './pages/Onboarding';
import Beneficios from './pages/Beneficios';
import SimulacionAvanzada from './pages/SimulacionAvanzada';
import ChatIA from './pages/ChatIA';
import Auditor from './pages/Auditor';
import HistorialSalarial from './pages/HistorialSalarial';
import Cancelacion from './pages/Cancelacion';
import Directivo from './pages/Directivo';
import ColaTimbrado from './pages/ColaTimbrado';
import Ayuda   from './pages/Ayuda';
import Atajos  from './pages/Atajos';
import SUA from './pages/SUA';
import Notificaciones from './pages/Notificaciones';
import Asistencia from './pages/Asistencia';
import Prestamos from './pages/Prestamos';
import PredictorRotacion from './pages/PredictorRotacion';
import Constancias from './pages/Constancias';
import RelojChecador from './pages/RelojChecador';
import AsistenciaAdmin from './pages/AsistenciaAdmin';
import Multiempresa from './pages/Multiempresa';
import Departamentos from './pages/Departamentos';
import Backups from './pages/Backups';
import Conciliacion from './pages/Conciliacion';
import MotorReglas from './pages/MotorReglas';

function AppLayout() {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario && location.pathname !== '/reloj-checador') return <Navigate to="/login" />;

  if (location.pathname === '/reloj-checador') {
    return <RelojChecador />;
  }

  // Redirigir al empleado a su portal si intenta acceder al root
  const RootElement = usuario.rol === 'Empleado' ? <Navigate to="/portal" /> : <Navigate to="/dashboard" />;

  return (
    <Layout>
        <Routes>
          <Route path="/"                     element={RootElement} />
          <Route path="/dashboard"            element={<Dashboard />} />
          <Route path="/directivo"            element={<Directivo />} />
          <Route path="/chat-ia"              element={<ChatIA />} />
          <Route path="/empleados"            element={<Empleados />} />
          <Route path="/empresas"             element={<Empresas />} />
          <Route path="/periodos"             element={<Periodos />} />
          <Route path="/carga-masiva"         element={<CargaMasiva />} />
          <Route path="/nomina"               element={<Nomina />} />
          <Route path="/cierre-periodo"       element={<CierrePeriodo />} />
          <Route path="/cola-timbrado"        element={<ColaTimbrado />} />
          <Route path="/cancelacion"          element={<Cancelacion />} />
          <Route path="/sua-descarga"         element={<SUA />} />
          <Route path="/historial-salarial"   element={<HistorialSalarial />} />
          <Route path="/perfil-empleado/:id"  element={<PerfilEmpleado />} />
          <Route path="/vacaciones"           element={<Vacaciones />} />
          <Route path="/prestamos"            element={<Prestamos />} />
          <Route path="/backups"              element={<Backups />} />
          <Route path="/departamentos"        element={<Departamentos />} />
          <Route path="/portal"               element={<Portal />} />
          <Route path="/constancias"          element={<Constancias />} />
          <Route path="/asistencia-admin"     element={<AsistenciaAdmin />} />
          <Route path="/conciliacion"         element={<Conciliacion />} />
          <Route path="/motor-reglas"         element={<MotorReglas />} />
          <Route path="/imss-movimientos"     element={<MovimientosIMSS />} />
          <Route path="/ptu"                  element={<PTU />} />
          <Route path="/finiquito"            element={<Finiquito />} />
          <Route path="/simulador"            element={<Simulador />} />
          <Route path="/simulacion-avanzada"  element={<SimulacionAvanzada />} />
          <Route path="/ayuda"                element={<Ayuda />} />
          <Route path="/sua"                  element={<SUA />} />
          <Route path="/notificaciones"       element={<Notificaciones />} />
          <Route path="/asistencia"           element={<Asistencia />} />
          <Route path="/prestamos"            element={<Prestamos />} />
          <Route path="/polizas"              element={<Polizas />} />
          <Route path="/auditor"              element={<Auditor />} />
          <Route path="/ajuste-isr"           element={<AjusteISR />} />
          <Route path="/predictor-ia"         element={<PredictorRotacion />} />
          <Route path="/constancias"          element={<Constancias />} />
          <Route path="/multiempresa"         element={<Multiempresa />} />
          <Route path="/departamentos"        element={<Departamentos />} />
          <Route path="/backups"              element={<Backups />} />
          <Route path="/usuarios"             element={<Usuarios />} />
          <Route path="/generacion-periodos"  element={<GeneracionPeriodos />} />
          <Route path="/procesamiento-masivo" element={<ProcesamientoMasivo />} />
          <Route path="/pagos"                element={<Pagos />} />
          <Route path="/reportes"             element={<Reportes />} />
          <Route path="/beneficios"           element={<Beneficios />} />
          <Route path="/onboarding"           element={<Onboarding />} />
          <Route path="/herramientas/calculadora-inversa" element={<CalculadoraInversa />} />
        </Routes>
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<RegistroCliente />} />
          <Route path="/*"     element={<AppLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;