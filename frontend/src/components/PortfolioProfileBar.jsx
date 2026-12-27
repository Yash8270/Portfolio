import React from 'react';
import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { usePortfolioSound } from '../sound/SoundContext';

const DEFAULT_RESUME_URL = 'https://drive.google.com/file/d/1STp-G9ryVL0A8hFnTAg13_y14fhIgfd_/view?usp=sharing';

export default function PortfolioProfileBar({ name, image, title, navItems, linkedIn, resumeUrl, activeSection, soundEnabled, onToggleSound, onNavigate }) {
  const { playSound } = usePortfolioSound();
  const effectiveResumeUrl = resumeUrl || DEFAULT_RESUME_URL;
  const visibleRoutes = ['home', 'projects', 'about']
    .map((name) => navItems.find((item) => item.name === name))
    .filter(Boolean);

  const selectSection = (event, sectionId) => {
    event.preventDefault();
    playSound();
    onNavigate(sectionId);
  };

  return (
    <div className="portfolio-profile-bar">
      <div className="portfolio-profile-identity">
        <img src={image} alt="" />
        <div>
          <strong>{name}</strong>
          <span>{title}</span>
        </div>
      </div>

      <nav className="portfolio-profile-nav" aria-label="Portfolio navigation">
        {visibleRoutes.map((item) => {
          const label = item.name === 'projects' ? 'Work' : item.title;
          const sectionId = item.name === 'projects' ? 'projects' : item.name;
          const isItemActive = activeSection === sectionId || (sectionId === 'projects' && (activeSection === 'work' || activeSection === 'experiments'));
          return (
            <a
              key={item.name}
              href={sectionId === 'about' ? '/about' : `#${sectionId}`}
              onClick={(event) => selectSection(event, sectionId)}
              className={`profile-nav-link${isItemActive ? ' is-active' : ''}`}
              aria-current={isItemActive ? 'page' : undefined}
              onMouseEnter={() => playSound('tick')}
            >
              {label}
            </a>
          );
        })}
        {linkedIn && (
          <a
            className="profile-nav-link"
            href={linkedIn.url}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => playSound('tick')}
            onClick={() => playSound('click')}
          >
            LinkedIn <ArrowUpRight aria-hidden="true" />
          </a>
        )}
        <span className="profile-nav-divider" aria-hidden="true" />
        <button
          className={`profile-sound-toggle${soundEnabled ? ' is-on' : ''}`}
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Turn interface sounds off' : 'Turn interface sounds on'}
        >
          {soundEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <a
          href={effectiveResumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="profile-resume-link"
          onClick={() => playSound('click')}
        >
          Resume <ArrowUpRight aria-hidden="true" />
        </a>
      </nav>
    </div>
  );
}