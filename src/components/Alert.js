import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function Alert({ type = 'info', children, style = {} }) {
  const styles = {
    info: { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8', icon: <Info size={18} /> },
    success: { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', icon: <CheckCircle2 size={18} /> },
    error: { bg: '#fef2f2', border: '#fecaca', text: '#b91c1c', icon: <AlertCircle size={18} /> }
  };

  const current = styles[type] || styles.info;

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'flex-start',
      gap: '8px',
      background: current.bg, 
      border: `1px solid ${current.border}`, 
      borderRadius: '8px', 
      padding: '12px 16px', 
      marginBottom: '16px', 
      fontSize: '13px', 
      color: current.text,
      ...style
    }}>
      <div style={{ flexShrink: 0, marginTop: '2px' }}>
        {current.icon}
      </div>
      <div>
        {children}
      </div>
    </div>
  );
}
