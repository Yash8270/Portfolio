import React, { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose, project]);

  if (!project) return null;
  const isPrivate = project.link?.toLowerCase() === 'private';
  const sourceLink = !isPrivate ? project.link : null;
  const liveLink = project.live;

  return (
    <div className="project-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
        <header className="project-modal-bar"><div><i /><i /><i /></div><span>{project.title}</span><button type="button" onClick={onClose} aria-label="Close project preview"><X aria-hidden="true" /></button></header>
        <div className="project-modal-content">
          <div className="project-modal-heading"><span className="eyebrow">PROJECT PREVIEW</span><h2 id="project-modal-title">{project.title}</h2><p>{project.description}</p></div>
          {liveLink ? (
            <iframe title={`${project.title} live project preview`} src={liveLink} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-forms allow-same-origin allow-popups" />
          ) : (
            <div className="project-modal-placeholder">
              <strong>{isPrivate ? 'Private project' : 'Project details'}</strong>
              <span>{isPrivate ? 'Contact me to discuss this project.' : 'Use the source link below to explore the implementation.'}</span>
            </div>
          )}
          <footer className="project-modal-footer">
            <span>{liveLink ? 'Live project preview' : isPrivate ? 'Proprietary / Under NDA' : 'Source code'}</span>
            {sourceLink && <a href={sourceLink} target="_blank" rel="noopener noreferrer">View Source <ArrowUpRight aria-hidden="true" /></a>}
            {liveLink && <a href={liveLink} target="_blank" rel="noopener noreferrer">Open in new tab <ArrowUpRight aria-hidden="true" /></a>}
          </footer>
        </div>
      </section>
    </div>
  );
}
