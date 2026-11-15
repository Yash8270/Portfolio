import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { usePortfolioSound } from '../sound/SoundContext';

export default function CTABand({ contact, socials, resumeUrl }) {
  const [copied, setCopied] = useState(false);
  const { playSound } = usePortfolioSound();
  const linkedIn = socials.find((social) => social.name === 'LinkedIn');
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.info.email);
      setCopied(true);
      playSound('click');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contact.info.email}`;
    }
  };

  return (
    <section className="cta-band" aria-labelledby="cta-heading">
      <div className="cta-particles" aria-hidden="true">{Array.from({ length: 14 }, (_, index) => <i key={index} />)}</div>
      <div className="cta-content">
        <span className="cta-eyebrow">LET’S BUILD SOMETHING</span>
        <h2 id="cta-heading">Got a problem <strong>worth solving?</strong></h2>
        <p>{contact.summary}</p>
        <div className="cta-links">
          <button type="button" className="cta-email" onClick={copyEmail} aria-label={`Copy ${contact.info.email}`}>
            <span>{copied ? 'Copied' : contact.info.email}</span>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </button>
          {linkedIn && <a href={linkedIn.url} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight aria-hidden="true" /></a>}
          <a href={resumeUrl || '#resume'} target={resumeUrl ? '_blank' : undefined} rel={resumeUrl ? 'noopener noreferrer' : undefined}>Resume <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
