import React, { useEffect, useRef, useState } from 'react';
import { Shuffle, X } from 'lucide-react';
import profile from '../assets/profile_copy.jpg';
import { usePortfolioSound } from '../sound/SoundContext';

const photoItems = Array.from({ length: 25 }, (_, index) => ({ id: index, isProvided: index === 0 }));

function startingPositions() {
  const compactLayout = window.innerWidth <= 620;
  const columns = compactLayout ? 4 : 5;
  return photoItems.map((photo, index) => ({
    id: photo.id,
    left: 3 + (index % columns) * (compactLayout ? 22 : 19),
    top: 2 + Math.floor(index / columns) * (compactLayout ? 12 : 18),
    rotation: ((index + Math.floor(index / 5)) % 3 - 1) * 1.5,
    z: index + 1,
  }));
}

export default function PhotoGallery() {
  const galleryRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClick = useRef(false);
  const [positions, setPositions] = useState(startingPositions);
  const [topLayer, setTopLayer] = useState(photoItems.length + 1);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const { playSound, startSound } = usePortfolioSound();

  const movePhoto = (event) => {
    if (!dragRef.current || !galleryRef.current) return;
    const drag = dragRef.current;
    const { id, startX, startY, startLeft, startTop } = drag;
    const bounds = galleryRef.current.getBoundingClientRect();
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    const now = window.performance.now();
    const maxLeft = Math.max(0, 100 - (drag.cardWidth / bounds.width) * 100);
    const maxTop = Math.max(0, 100 - (drag.cardHeight / bounds.height) * 100);
    if (!drag.didMove && Math.abs(dx) + Math.abs(dy) > 4) {
      drag.didMove = true;
      drag.lastSoundAt = now;
      playSound('dragStart');
    } else if (drag.didMove && now - drag.lastSoundAt >= 145) {
      drag.lastSoundAt = now;
      playSound('drag');
    }
    setPositions((current) => current.map((item) => item.id === id ? {
      ...item,
      left: Math.max(0, Math.min(maxLeft, startLeft + (dx / bounds.width) * 100)),
      top: Math.max(0, Math.min(maxTop, startTop + (dy / bounds.height) * 100)),
    } : item));
  };

  const finishDrag = () => {
    if (!dragRef.current) return;
    if (dragRef.current.didMove) {
      suppressClick.current = true;
      playSound('drop');
      window.setTimeout(() => { suppressClick.current = false; }, 250);
    }
    dragRef.current = null;
  };

  const scatterAgain = () => {
    const bounds = galleryRef.current?.getBoundingClientRect();
    const card = galleryRef.current?.querySelector('.photo-card');
    const maxLeft = bounds && card ? Math.max(0, 100 - (card.offsetWidth / bounds.width) * 100) : 87;
    const maxTop = bounds && card ? Math.max(0, 100 - (card.offsetHeight / bounds.height) * 100) : 79;
    setPositions(startingPositions().map((item) => ({
      ...item,
      left: Math.random() * maxLeft,
      top: Math.random() * maxTop,
      rotation: Math.round(Math.random() * 24) - 12,
      z: Math.floor(Math.random() * 60) + 1,
    })));
    setTopLayer((value) => value + 1);
    playSound('shuffle');
  };

  useEffect(() => {
    if (selectedPhoto === null) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSelectedPhoto(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedPhoto]);

  return (
    <section className="photo-gallery-section" aria-labelledby="gallery-heading">
      <header className="gallery-header">
        <div><span className="eyebrow">A visual collection</span><h3 id="gallery-heading">Photo scatter</h3></div>
        <button type="button" className="scatter-button" onClick={scatterAgain}><Shuffle aria-hidden="true" /> Scatter again</button>
      </header>
      <div className="photo-scatter" ref={galleryRef}>
        {photoItems.map((photo) => {
          const position = positions[photo.id];
          return (
            <button
              type="button"
              className={`photo-card${photo.isProvided ? ' has-photo' : ' is-placeholder'}`}
              key={photo.id}
              style={{ left: `${position.left}%`, top: `${position.top}%`, zIndex: position.z, '--photo-rotation': `${position.rotation}deg`, '--photo-delay': `${(photo.id % 5) * 18}ms` }}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                startSound();
                event.currentTarget.setPointerCapture(event.pointerId);
                setTopLayer((value) => value + 1);
                const item = positions[photo.id];
                dragRef.current = { id: photo.id, startX: event.clientX, startY: event.clientY, startLeft: item.left, startTop: item.top, cardWidth: event.currentTarget.offsetWidth, cardHeight: event.currentTarget.offsetHeight, didMove: false, lastSoundAt: 0 };
                setPositions((current) => current.map((entry) => entry.id === photo.id ? { ...entry, z: topLayer } : entry));
              }}
              onPointerMove={movePhoto}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              onClick={() => {
                if (suppressClick.current) return;
                setSelectedPhoto(photo.id);
                playSound('click');
              }}
              aria-label={photo.isProvided ? 'Open profile photo' : `Decorative collage tile ${photo.id + 1}`}
            >
              {photo.isProvided ? <img src={profile} alt="Yash Limbachiya" draggable="false" /> : <span className={`photo-placeholder photo-art photo-art-${photo.id % 8}`} aria-hidden="true"><i /><b /><em /></span>}
              <span className="photo-caption">{photo.isProvided ? 'Yash Limbachiya' : ''}</span>
            </button>
          );
        })}
        <p className="gallery-instruction">Drag them around · click one to see it big</p>
      </div>

      {selectedPhoto !== null && (
        <div className="photo-lightbox" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPhoto(null); }}>
          <div className="photo-lightbox-window" role="dialog" aria-modal="true" aria-label="Photo preview">
            <button type="button" className="photo-lightbox-close" onClick={() => setSelectedPhoto(null)} aria-label="Close photo"><X aria-hidden="true" /></button>
            {photoItems[selectedPhoto].isProvided ? <img src={profile} alt="Yash Limbachiya" /> : <div className={`lightbox-placeholder photo-art photo-art-${selectedPhoto % 8}`} aria-hidden="true"><i /><b /><em /></div>}
            <p>{photoItems[selectedPhoto].isProvided ? 'Yash Limbachiya' : 'Portfolio collage tile'}</p>
          </div>
        </div>
      )}
    </section>
  );
}
