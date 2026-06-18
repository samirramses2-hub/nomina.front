import React from 'react';

export default function FormGroup({ label, children, className = '', style = {} }) {
  return (
    <div className={`form-group ${className}`} style={style}>
      {label && <label>{label}</label>}
      {children}
    </div>
  );
}
