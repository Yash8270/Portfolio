import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { usePortfolioSound } from '../sound/SoundContext';

const DEFAULT_RESUME_URL = 'https://drive.google.com/file/d/1STp-G9ryVL0A8hFnTAg13_y14fhIgfd_/view?usp=sharing';

export default function PortfolioDock({ navItems, linkedIn, resumePath, resumeUrl, activeSection, soundEnabled, onToggleSound, onNavigate }) {
  const { playSound } = usePortfolioSound();
  const effectiveResumeUrl = resumeUrl || DEFAULT_RESUME_URL;
  const [scrollProgress, setScrollProgress] = useState(0);
  const dockRoutes = ['home', 'projects', 'about']
    .map((name) => navItems.find((item) => item.name === name))
    .filter(Boolean);

  useEffect(() => {
    const updateVisibility = () => {
      const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(pageHeight > 0 ? Math.min(100, (window.scrollY / pageHeight) * 100) : 0);
    };
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  const scrollToTop = () => {
    playSound();
    onNavigate('home');
  };

  const selectSection = (event, sectionId) => {
    event.preventDefault();
    playSound();
    onNavigate(sectionId);
  };

  return (
    <nav className="portfolio-dock is-visible" aria-label="Quick portfolio navigation">
      <div className="portfolio-dock-links">
        {dockRoutes.map((item) => {
          const sectionId = item.name === 'projects' ? 'projects' : item.name;
          const isItemActive = activeSection === sectionId || (sectionId === 'projects' && (activeSection === 'work' || activeSection === 'experiments'));
          return (
            <a
              key={item.name}
              href={item.name === 'about' ? '/about' : `#${sectionId}`}
              onClick={(event) => selectSection(event, sectionId)}
              className={`portfolio-dock-link${isItemActive ? ' is-active' : ''}`}
            >
              {item.name === 'projects' ? 'Work' : item.title}
            </a>
          );
        })}
        {linkedIn && (
          <a
            className="portfolio-dock-link"
            href={linkedIn.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('click')}
          >
            LinkedIn <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
      <span className="dock-divider" aria-hidden="true" />
      <button
        className={`portfolio-sound-toggle${soundEnabled ? ' is-on' : ''}`}
        type="button"
        onClick={onToggleSound}
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? 'Turn interface sounds off' : 'Turn interface sounds on'}
        title={soundEnabled ? 'Sounds on' : 'Sounds off'}
      >
        {soundEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
      </button>
      <a
        href={effectiveResumeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="portfolio-dock-resume"
        onClick={() => playSound('click')}
      >
        Resume <ArrowUpRight aria-hidden="true" />
      </a>
      <button className="portfolio-dock-top" type="button" onClick={scrollToTop} aria-label="Back to top" title="Back to top" style={{ '--scroll-progress': scrollProgress }}>
        <ArrowUp aria-hidden="true" />
      </button>
    </nav>
  );
}