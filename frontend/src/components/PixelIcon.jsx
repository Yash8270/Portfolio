import React from 'react';

const patterns = {
  heart: ['01110', '11111', '11111', '01110', '00100'],
  bulb: ['00100', '01110', '01110', '01110', '00100', '01110'],
  question: ['01110', '10001', '00010', '00100', '00000', '00100'],
  star: ['00100', '10101', '01110', '11111', '01110'],
};

export default function PixelIcon({ kind = 'star' }) {
  const rows = patterns[kind] || patterns.star;
  return (
    <span className="pixel-icon" aria-hidden="true" style={{ '--pixel-rows': rows.length }}>
      {rows.join('').split('').map((pixel, index) => <i className={pixel === '1' ? 'is-filled' : ''} key={index} />)}
    </span>
  );
}
