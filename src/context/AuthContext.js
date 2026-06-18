import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          setUsuario({
            token,
            nombre:    decoded.name,
            email:     decoded.email,
            rol:       decoded.role,
            empresaId: decoded.EmpresaId || null
          });
        } else {
          localStorage.removeItem('token');
        }
      } catch {
        localStorage.removeItem('token');
      }
    }
    setCargando(false);
  }, []);

  const login = (datos) => {
    localStorage.setItem('token', datos.token);
    setUsuario({
      token:     datos.token,
      nombre:    datos.nombre,
      email:     datos.email,
      rol:       datos.rol,
      empresaId: datos.empresaId
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, cargando }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);