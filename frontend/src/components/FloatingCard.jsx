import React from 'react';

export default function FloatingCard({ icon, text }) {
  return (
    <div className={`floating-card floating-card-${text.toLowerCase()}`}>
      <span className="floating-card-icon">{React.cloneElement(icon, { 'aria-hidden': true })}</span>
      <span>{text}</span>
    </div>
  );
}
