import React, { useCallback, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, Lock } from 'lucide-react';
import Accordion from '../components/Accordion';
import CTABand from '../components/CTABand';
import PixelIcon from '../components/PixelIcon';
import ProjectModal from '../components/ProjectModal';
import { usePortfolioSound } from '../sound/SoundContext';

function PreviewMockups({ title, variant = 'experiment' }) {
  return (
    <div className={`project-mockups ${variant === 'selected' ? 'selected-project-mockups' : 'experiment-project-mockups'}`} aria-label="Project preview artwork">
      {[0, 1].map((screen) => (
        <div className={`mockup-window mockup-window-${screen + 1}`} key={screen}>
          <div className="mockup-topbar"><i /><i /><i /><span>{title}</span></div>
          <div className="mockup-content"><div className="mockup-side" /><div className="mockup-lines"><i /><i /><i /><i /><i /></div><div className="mockup-placeholder" aria-hidden="true"><i /><b /><span /><span /><span /></div></div>
        </div>
      ))}
    </div>
  );
}

export default function Projects({ data, contact, socials, resumeUrl }) {
  const selectedProjects = data.projects.slice(0, 4);
  const experiments = data.projects.slice(4);
  const [modalProject, setModalProject] = useState(null);
  const closeModal = useCallback(() => setModalProject(null), []);
  const { playSound, startSound } = usePortfolioSound();
  const projectFaqs = [
    { question: 'What kind of projects are included?', answer: data.summary },
    { question: 'Where can I find the source code?', answer: 'Public projects link directly to their GitHub repositories. The HR Assist chatbot is a private internship project.' },
    { question: 'Can I try the live applications?', answer: 'Projects with a live link open their deployed application. The remaining cards include their source or project details.' },
    { question: 'What technologies do these projects use?', answer: 'The work spans ReactJS, FastAPI, MongoDB, Node.js, machine learning, and embedded systems.' },
    { question: 'Are you open to collaboration?', answer: contact.summary },
    { question: 'How can I reach you about a project?', answer: `Email ${contact.info.email} or use the LinkedIn link in the portfolio navigation.` },
  ];
  const canvasRef = useRef(null);
  const dragState = useRef(null);
  const frameRef = useRef(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const maxPosition = (x, y) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    const world = canvasRef.current?.querySelector('.experiments-world');
    if (!bounds || !world) return { x: Math.min(0, x), y: Math.min(0, y) };
    const overscan = 120;
    return {
      x: Math.min(overscan, Math.max(bounds.width - world.offsetWidth - overscan, x)),
      y: Math.min(overscan, Math.max(bounds.height - world.offsetHeight - overscan, y)),
    };
  };

  const startDrag = (event, project) => {
    if (event.button !== 0 || event.target.closest('a, button')) return;
    startSound();
    window.cancelAnimationFrame(frameRef.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragState.current = {
      project,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      originX: position.x,
      originY: position.y,
      x: position.x,
      y: position.y,
      vx: 0,
      vy: 0,
      moved: false,
      distanceAccumulator: 0,
    };
    setIsDragging(true);
  };

  const startCanvasDrag = (event) => {
    if (event.target.closest('.experiment-card, a, button')) return;
    startDrag(event, null);
  };

  const moveDrag = (event) => {
    const drag = dragState.current;
    if (!drag) return;
    const now = window.performance.now();
    const deltaX = event.clientX - drag.lastX;
    const deltaY = event.clientY - drag.lastY;
    const stepDistance = Math.hypot(deltaX, deltaY);
    drag.vx = deltaX;
    drag.vy = deltaY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;

    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) {
      drag.moved = true;
      drag.lastSoundAt = now;
      playSound('dragStart');
    } else if (drag.moved && stepDistance > 1.2 && (!drag.lastSoundAt || now - drag.lastSoundAt >= 105)) {
      drag.lastSoundAt = now;
      playSound('drag');
    }

    const next = maxPosition(drag.originX + event.clientX - drag.startX, drag.originY + event.clientY - drag.startY);
    drag.x = next.x;
    drag.y = next.y;
    setPosition(next);
  };

  const finishDrag = () => {
    const drag = dragState.current;
    if (!drag) return;
    dragState.current = null;
    setIsDragging(false);
    if (!drag.moved) {
      if (drag.project) {
        setModalProject(drag.project);
        playSound('click');
      }
      return;
    }
    playSound('drop');
    let x = drag.x;
    let y = drag.y;
    let vx = drag.vx;
    let vy = drag.vy;
    const glide = () => {
      vx *= 0.92;
      vy *= 0.92;
      x += vx;
      y += vy;
      const next = maxPosition(x, y);
      x = next.x;
      y = next.y;
      setPosition(next);
      if (Math.abs(vx) + Math.abs(vy) > 0.35) frameRef.current = window.requestAnimationFrame(glide);
    };
    frameRef.current = window.requestAnimationFrame(glide);
  };

  return (
    <>
      <section id="projects" className="selected-work-section page-section" aria-labelledby="projects-heading">
        <div className="section-inner">
          <header className="section-heading section-heading-inline">
            <PixelIcon kind="heart" />
            <div><span className="eyebrow">{data.title}</span><h2 id="projects-heading"><span>My few </span><strong>selected work</strong></h2><p>{data.summary}</p></div>
          </header>
          <div className="selected-work-grid">
            {selectedProjects.map((project, index) => (
              <article className="selected-project-card" key={project.title} style={{ '--reveal-index': index }}>
                <div className="selected-project-header">
                  <h3>{project.title}</h3>
                  <button type="button" className="project-open-icon" onClick={() => setModalProject(project)} aria-label={project.link?.toLowerCase() === 'private' ? `Open details for ${project.title}` : `Open ${project.title}`}>
                    {project.link?.toLowerCase() === 'private' ? <Lock aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                  </button>
                </div>
                <p className="selected-project-description">{project.description}</p>
                <div className="project-media-stack">
                  <PreviewMockups title={project.title} variant="selected" />
                  {project.live && <div className="selected-project-footer"><a className="watch-button" href={project.live} target="_blank" rel="noopener noreferrer" onClick={() => playSound('click')}>▶ Live demo</a></div>}
                </div>
                <div className="selected-project-links">
                  {project.link?.toLowerCase() === 'private' ? <span className="private-note"><Lock aria-hidden="true" /> Proprietary / Under NDA</span> : <a href={project.link} target="_blank" rel="noopener noreferrer">View source <ArrowUpRight aria-hidden="true" /></a>}
                  {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">Live project <ExternalLink aria-hidden="true" /></a>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="experiments" className="experiments-section page-section" aria-labelledby="experiments-heading">
        <div className="section-inner">
          <header className="section-heading section-heading-inline">
            <PixelIcon kind="bulb" />
            <div><span className="eyebrow">More projects</span><h2 id="experiments-heading"><span>My fun </span><strong>experiments</strong></h2><p>Things I built with AI. Drag the canvas in any direction and click anything to open it.</p></div>
          </header>
          <div className={`experiments-canvas${isDragging ? ' is-dragging' : ''}`} ref={canvasRef} aria-label="Draggable experiment canvas" onPointerDown={startCanvasDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag}>
            <div className="experiments-world" style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}>
              {experiments.map((project, index) => (
                <article className={`experiment-card experiment-card-${index + 1}`} key={project.title} onPointerDown={(event) => startDrag(event, project)}>
                  <div className="experiment-info">
                    <span className="experiment-tag">{project.link?.toLowerCase() === 'private' ? 'PRIVATE PROJECT' : project.live ? 'LIVE PROJECT' : 'OPEN SOURCE'}</span>
                    <h3>{project.title}</h3><p>{project.description}</p>
                    <div className="experiment-actions">
                      {project.link?.toLowerCase() === 'private' ? <button type="button" className="request-button" onClick={() => setModalProject(project)}><Lock aria-hidden="true" /> Request access</button> : <a className="request-button" href={project.link} target="_blank" rel="noopener noreferrer" onPointerDown={(event) => event.stopPropagation()}><ArrowUpRight aria-hidden="true" /> View source</a>}
                    </div>
                  </div>
                  <div className="experiment-preview" onClick={() => setModalProject(project)}>
                    <PreviewMockups title={project.title} variant="experiment" />
                    <button type="button" className="try-chip" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); setModalProject(project); playSound('click'); }}><strong>Try it</strong><span>{project.live ? 'Live project' : 'Project details'}</span><ArrowUpRight aria-hidden="true" /></button>
                  </div>
                </article>
              ))}
            </div>
            <div className="canvas-instruction">Drag to explore · click to open</div>
          </div>
        </div>
      </section>

      <Accordion titleLead="Good to know" titleBold="before you reach out" items={projectFaqs} />
      <CTABand contact={contact} socials={socials} resumeUrl={resumeUrl} />
      <ProjectModal project={modalProject} onClose={closeModal} />
    </>
  );
}