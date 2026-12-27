import React from 'react';

export default function Footer({ copyright, socials }) {
  return (
    <footer className="portfolio-footer">
      <div className="footer-inner">
        <span className="footer-mark">YL<span>.</span></span>
        <div className="footer-socials">
          {socials.map((social) => (
            <a key={social.name} href={social.url} target="_blank" rel="noopener noreferrer" aria-label={social.name} title={social.name}>
              {social.icon}<span>{social.name}</span>
            </a>
          ))}
        </div>
        <p>© Copyright <strong>{copyright}</strong>. All rights reserved.</p>
      </div>
    </footer>
  );
}
