import React from 'react';

export default function Icon({ name, size = 20, className = '', style = {} }) {
  return (
    <span
      className={`material-symbols-outlined select-none inline-flex items-center justify-center shrink-0 ${className}`}
      style={{
        fontSize: typeof size === 'number' ? `${size}px` : size,
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${size}px` : size,
        ...style,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
