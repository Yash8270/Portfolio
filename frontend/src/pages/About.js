import React, { useCallback, useEffect, useRef, useState } from 'react';
import profile from '../assets/profile.jpeg';
import Accordion from '../components/Accordion';
import CTABand from '../components/CTABand';
import PhotoGallery from '../components/PhotoGallery';
import PixelIcon from '../components/PixelIcon';
import { iconMap } from '../IconMap';
import { usePortfolioSound } from '../sound/SoundContext';

export default function About({ data, resume, contact, role, socials, resumeUrl, services = [] }) {
  const [pixelizing, setPixelizing] = useState(false);
  const pixelCanvas = useRef(null);
  const transitionFrame = useRef(0);
  const transitionTimer = useRef(0);
  const { playSound } = usePortfolioSound();
  const headlineBreak = data.headline.indexOf(' — ');
  const headlineMain = headlineBreak < 0 ? data.headline : data.headline.slice(0, headlineBreak);
  const headlineTail = headlineBreak < 0 ? '' : data.headline.slice(headlineBreak + 3);
  const aboutFaqs = [
    { question: 'What are you studying?', answer: `${resume.education[0].degree} at ${resume.education[0].institution}. ${resume.education[0].description}.` },
    { question: 'What kind of applications have you built?', answer: 'My projects range from social platforms, logistics and task management systems, to AI chatbots and robotics.' },
    { question: 'Which technologies do you use?', answer: resume.skills.map((skill) => skill.name).join(', ') + '.' },
    { question: 'Where are you based?', answer: contact.info.location },
    { question: 'What experience do you have?', answer: resume.experience.map((item) => `${item.role} at ${item.company}`).join('; ') + '.' },
    { question: 'How can we connect?', answer: `${contact.info.email} · ${contact.info.phone}` },
  ];

  const replayPixelTransition = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    window.cancelAnimationFrame(transitionFrame.current);
    window.clearTimeout(transitionTimer.current);
    setPixelizing(false);
    transitionFrame.current = window.requestAnimationFrame(() => {
      setPixelizing(true);
      transitionTimer.current = window.setTimeout(() => setPixelizing(false), 960);
    });
    playSound('tick');
  }, [playSound]);

  useEffect(() => {
    const activateAbout = () => replayPixelTransition();
    window.addEventListener('portfolio:about-activate', activateAbout);
    return () => {
      window.removeEventListener('portfolio:about-activate', activateAbout);
      window.cancelAnimationFrame(transitionFrame.current);
      window.clearTimeout(transitionTimer.current);
    };
  }, [replayPixelTransition]);

  useEffect(() => {
    if (!pixelizing || !pixelCanvas.current) return;
    const canvas = pixelCanvas.current;
    const image = canvas.previousElementSibling;
    const context = canvas.getContext('2d');
    if (!image || !context) return undefined;
    let cancelled = false;
    const drawPixelatedImage = () => {
      if (cancelled || !image.naturalWidth || !image.naturalHeight) return;
      canvas.width = 29;
      canvas.height = 42;
      const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
      const zoom = 1.28;
      const sourceWidth = canvas.width / scale / zoom;
      const sourceHeight = canvas.height / scale / zoom;
      const sourceX = (image.naturalWidth - sourceWidth) / 2;
      const sourceY = image.naturalHeight - sourceHeight;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
    };
    if (image.complete) drawPixelatedImage();
    else image.addEventListener('load', drawPixelatedImage, { once: true });
    return () => {
      cancelled = true;
      image.removeEventListener('load', drawPixelatedImage);
    };
  }, [pixelizing]);

  return (
    <section id="about" className="about-section page-section" aria-labelledby="about-headline">
      <div className="about-intro">
        <div className="about-copy">
          <span className="about-greeting"><i />{data.greeting}</span>
          <h2 id="about-headline"><strong>{headlineMain}</strong>{headlineTail && <> <span>{headlineTail}</span></>}</h2>
          <div className="about-bio">{data.bio.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
          <div className="about-caption"><span>{contact.info.location}</span><i /><span>{role}</span><i /><span>{resume.education[0].degree} · {resume.education[0].institution}</span></div>
        </div>

        <button type="button" className={`about-scene${pixelizing ? ' is-pixelizing' : ''}`} aria-label="Replay portrait pixel transition" onClick={replayPixelTransition}>
          <span className="scene-cube scene-cube-a"><i /><b /></span><span className="scene-cube scene-cube-b"><i /><b /></span>
          <span className="scene-cube scene-cube-c"><i /><b /></span><span className="scene-cube scene-cube-d"><i /><b /></span>
          <div className="about-person-frame">
            <img src={profile} alt="Yash Limbachiya" />
            <canvas className="pixelated-portrait" ref={pixelCanvas} aria-hidden="true" />
            <span className="scene-leg leg-left" aria-hidden="true" /><span className="scene-leg leg-right" aria-hidden="true" />
            <span className="scene-shoe shoe-left" aria-hidden="true" /><span className="scene-shoe shoe-right" aria-hidden="true" />
          </div>
          <div className="about-island" aria-hidden="true"><span className="island-top" /><span className="island-edge" /><span className="island-shadow" /><span className="island-grass grass-one" /><span className="island-grass grass-two" /><span className="island-grass grass-three" /><span className="island-pixel-tree"><i /><b /></span></div>
        </button>
      </div>

      <div className="about-details section-inner">
        <section className="about-work-history" aria-labelledby="about-work-heading">
          <header className="section-heading section-heading-inline"><PixelIcon kind="star" /><div><span className="eyebrow">Experience / Education</span><h3 id="about-work-heading"><span>Where I've </span><strong>worked / studied</strong></h3></div></header>
          <div className="about-experience-grid">
            {resume.experience.map((item, index) => (
              <article className={`experience-card experience-color-${index + 1}`} key={item.role} style={{ '--reveal-index': index }}>
                <header><strong>{item.company}</strong><time>{item.years}</time></header>
                <div className="experience-card-body"><span className="impact-label">IMPACT</span><h4>{item.role}</h4><p className="experience-subtitle">{item.company}</p><ul>{item.duties.map((duty) => <li key={duty}>{duty}</li>)}</ul></div>
              </article>
            ))}
          </div>
          <div className="education-strip"><span>EDUCATION</span>{resume.education.map((item) => <p key={item.degree}><strong>{item.degree}</strong> · {item.institution} · {item.years} · {item.description}</p>)}</div>
        </section>

        {services.length > 0 && (
          <section className="about-services-section" aria-labelledby="about-services-heading" style={{ margin: '52px 0' }}>
            <header className="section-heading section-heading-inline">
              <PixelIcon kind="star" />
              <div>
                <span className="eyebrow">Technical Services</span>
                <h3 id="about-services-heading"><span>What I </span><strong>provide</strong></h3>
                <p>Full-stack web application development, database architecture, and scalable cloud deployments.</p>
              </div>
            </header>
            <div className="resume-services-grid">
              {services.map((service) => {
                const icon = iconMap[service.icon] || iconMap.default;
                return (
                  <article className="resume-service-card" key={service.title}>
                    <span aria-hidden="true">{icon}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <ul className="tag-list">
                      {service.tags?.map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                  </article>
                );
              })}
            </div>
            <div style={{ marginTop: '22px' }}>
              <a href={`mailto:${contact.info.email}`} className="button button-dark" onClick={() => playSound('click')}>
                Get in touch with me →
              </a>
            </div>
          </section>
        )}

        <PhotoGallery />

        <Accordion titleLead="Questions" titleBold="about me" items={aboutFaqs} />
        <CTABand contact={contact} socials={socials} resumeUrl={resumeUrl} />
      </div>
    </section>
  );
}
