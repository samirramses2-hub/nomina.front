import React from 'react';

export default function Card({ children, className = '', style = {}, title }) {
  return (
    <div className={`card ${className}`} style={style}>
      {title && <h2>{title}</h2>}
      {children}
    </div>
  );
}
