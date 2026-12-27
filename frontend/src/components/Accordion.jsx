import React, { useState } from 'react';
import PixelIcon from './PixelIcon';
import { usePortfolioSound } from '../sound/SoundContext';

export default function Accordion({ titleLead, titleBold, items }) {
  const [openIndex, setOpenIndex] = useState(-1);
  const { playSound } = usePortfolioSound();

  const toggle = (index) => {
    const isOpening = openIndex !== index;
    setOpenIndex(isOpening ? index : -1);
    if (isOpening) playSound('pop');
  };

  return (
    <section className="faq-section page-section" aria-label={`${titleLead} ${titleBold}`}>
      <div className="section-inner">
        <header className="section-heading section-heading-inline">
          <PixelIcon kind="question" />
          <h2><span>{titleLead} </span><strong>{titleBold}</strong></h2>
        </header>
        <div className="faq-list">
          {items.map((item, index) => {
            const isOpen = openIndex === index;
            const answerId = `faq-answer-${titleBold.replace(/\W/g, '').toLowerCase()}-${index}`;
            return (
              <article className={`faq-item${isOpen ? ' is-open' : ''}`} key={`${item.question}-${index}`}>
                <h3><button type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => toggle(index)}>
                  <span>{item.question}</span><i aria-hidden="true">{isOpen ? '×' : '+'}</i>
                </button></h3>
                <div className="faq-answer" id={answerId} aria-hidden={!isOpen}>
                  <div><p>{item.answer}</p></div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
