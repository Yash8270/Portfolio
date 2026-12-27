import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import referenceHomeArt from '../assets/reference-home-voxel.png';
import { usePortfolioSound } from '../sound/SoundContext';
import { scrollToSection } from '../utils/scrollToSection';

export default function Home({ data, titles, socials, location, education }) {
  const { playSound } = usePortfolioSound();
  const sceneRef = useRef(null);
  const [titleIndex, setTitleIndex] = useState(0);
  const [activeSocial, setActiveSocial] = useState(-1);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setTitleIndex((current) => (current + 1) % titles.length), 2800);
    return () => window.clearInterval(timer);
  }, [titles.length]);

  const goTo = (event, id) => {
    event.preventDefault();
    playSound('click');
    scrollToSection(id);
  };

  const moveScene = (event) => {
    if (!sceneRef.current) return;
    const bounds = sceneRef.current.getBoundingClientRect();
    const dx = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
    const dy = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
    sceneRef.current.style.setProperty('--parallax-x', `${dx * 10}px`);
    sceneRef.current.style.setProperty('--parallax-y', `${dy * 10}px`);
  };

  const resetScene = () => {
    if (!sceneRef.current) return;
    sceneRef.current.style.setProperty('--parallax-x', '0px');
    sceneRef.current.style.setProperty('--parallax-y', '0px');
  };

  return (
    <>
      <section id="home" className="home-section page-section" aria-labelledby="home-title">
        <div className="home-inner">
          <div className="home-copy">
            <span className="status-pill"><i />{titles[titleIndex]}</span>
            <h1 id="home-title"><strong>Software.</strong> Full Stack.<br /><strong>Backend.</strong> AI Engineer.</h1>
            <p className="home-description">{data.description}</p>
            <div className="home-metadata"><span>{location}</span><i /> <span>{education}</span><i /> <span>AI · Robotics · Full Stack</span></div>
            <div className="home-actions">
              <a href="#projects" className="button button-dark" onClick={(event) => goTo(event, 'projects')}>Selected work <ArrowRight aria-hidden="true" /></a>
              <a href="#contact" className="button button-light" onClick={(event) => goTo(event, 'contact')}>Get in touch</a>
            </div>
            <div className="home-socials" aria-label="Social profiles">
              {socials.map((social, index) => (
                <a key={social.name} className={`social-link${activeSocial === index ? ' is-active' : ''}`} href={social.url} target="_blank" rel="noopener noreferrer" aria-label={social.name} title={social.name} onMouseEnter={() => { setActiveSocial(index); playSound('tick'); }} onFocus={() => setActiveSocial(index)} onClick={() => playSound('click')}>
                  {social.icon}<span>{social.name}</span><ExternalLink className="social-external" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="hero-scene" ref={sceneRef} onPointerMove={moveScene} onPointerLeave={resetScene}>
            <div className="hero-art-arrive">
              <div className="hero-art-float">
                <img className="hero-reference-art" src={referenceHomeArt} alt="Isometric voxel illustration of a person working at a desk" draggable="false" />
              </div>
            </div>
          </div>
          <span className="home-index" aria-hidden="true">01 / 05</span>
        </div>
      </section>

    </>
  );
}
