import React from 'react';
import { usePortfolioSound } from '../sound/SoundContext';
import { scrollToSection } from '../utils/scrollToSection';

export default function Header({ name, socials }) {
  const { playSound } = usePortfolioSound();
  const initials = name.split(' ').map((part) => part[0]).join('');

  const goHome = (event) => {
    event.preventDefault();
    playSound();
    scrollToSection('home');
  };

  return (
    <header className="portfolio-global-header">
      <a className="portfolio-brand" href="#home" onClick={goHome} aria-label={`${name} portfolio home`}>
        <span className="brand-mark">{initials}</span>
        <span className="brand-wordmark">{name}<small>PORTFOLIO</small></span>
      </a>

      <div className="portfolio-global-actions">
        {socials.map((social) => (
          <a
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={playSound}
            aria-label={social.name}
            title={social.name}
          >
            {React.cloneElement(social.icon, { className: 'w-4 h-4' })}
          </a>
        ))}
        <span className="header-avatar" aria-label={`${name} profile`}>{initials.slice(0, 1)}</span>
      </div>
    </header>
  );
}
