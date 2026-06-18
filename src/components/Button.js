import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({ 
  children, 
  variant = 'primary', 
  icon: Icon, 
  loading = false, 
  disabled = false, 
  className = '', 
  style = {},
  ...props 
}) {
  const baseClass = variant === 'primary' ? 'btn-primary' 
                  : variant === 'danger' ? 'btn-danger' 
                  : variant === 'success' ? 'btn-success' 
                  : 'btn-secondary'; // Agregamos un secondary por defecto si no es ninguno

  // Estilos inline si es outline o secundario, aunque idealmente irían a App.css
  const customStyles = variant === 'secondary' 
    ? { background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', ...style }
    : variant === 'outline-primary'
    ? { background: '#fff', color: '#0ea5e9', border: '1px solid #0ea5e9', ...style }
    : style;

  return (
    <button 
      className={`${baseClass} ${className}`} 
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', ...customStyles }}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="lucide-spin" style={{ animation: 'spin 1s linear infinite' }} />
      ) : Icon ? (
        <Icon size={16} />
      ) : null}
      {children}
    </button>
  );
}
