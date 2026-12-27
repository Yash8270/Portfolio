import React, { useEffect, useRef, useState } from 'react';

export default function PortfolioCursor() {
  const [cursor, setCursor] = useState({ x: -100, y: -100, label: 'Drag', visible: false, pressed: false });
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });

  useEffect(() => {
    let frameId = 0;
    const follow = () => {
      current.current.x += (target.current.x - current.current.x) * 0.15;
      current.current.y += (target.current.y - current.current.y) * 0.15;
      setCursor((previous) => ({ ...previous, x: current.current.x, y: current.current.y }));
      if (Math.abs(target.current.x - current.current.x) + Math.abs(target.current.y - current.current.y) > 0.15) {
        frameId = window.requestAnimationFrame(follow);
      }
    };
    const startFollowing = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(follow);
    };
    const move = (event) => {
      if (event.pointerType === 'touch') return;
      const targetElement = event.target instanceof Element ? event.target : null;
      const inTextField = targetElement?.closest('input, textarea, select, [contenteditable="true"]');
      const labelled = targetElement?.closest('[data-cursor]')?.getAttribute('data-cursor');
      const onAction = targetElement?.closest('a, button');
      target.current = { x: event.clientX, y: event.clientY };
      setCursor((previous) => ({ ...previous, label: labelled || (onAction ? 'Open' : 'Drag'), visible: !inTextField }));
      startFollowing();
    };
    const down = (event) => {
      if (event.pointerType === 'touch') return;
      setCursor((current) => ({ ...current, pressed: true }));
    };
    const up = () => setCursor((current) => ({ ...current, pressed: false }));
    const leave = () => setCursor((current) => ({ ...current, visible: false, pressed: false }));

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      className={`portfolio-cursor${cursor.visible ? ' is-visible' : ''}${cursor.pressed ? ' is-pressed' : ''}`}
      style={{ left: cursor.x, top: cursor.y }}
      aria-hidden="true"
    >
      <span>{cursor.pressed ? 'Drop' : cursor.label}</span>
    </div>
  );
}
