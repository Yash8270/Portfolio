import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { usePortfolioSound } from '../sound/SoundContext';

export default function WelcomeIntro({ name, role, tagline, onEnter }) {
  const { soundEnabled, playSound, toggleSound, startSound } = usePortfolioSound();
  const [typedGreeting, setTypedGreeting] = useState('');
  const [gridWelcomeText, setGridWelcomeText] = useState('');
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [phase, setPhase] = useState('typing');
  const transitionTimers = useRef([]);
  const greetings = [
    { text: 'Hello', language: 'en' },
    { text: 'नमस्ते', language: 'hi' },
    { text: 'Ciao', language: 'it' },
    { text: 'Welcome', language: 'en' },
  ];

  useEffect(() => {
    if (phase !== 'typing') return undefined;
    const greeting = 'Welcome';
    let current = 0;
    let timer;
    const typeNext = () => {
      current += 1;
      setTypedGreeting(greeting.slice(0, current));
      playSound('key');
      if (current < greeting.length) timer = window.setTimeout(typeNext, 180);
    };
    timer = window.setTimeout(typeNext, 360);
    return () => window.clearTimeout(timer);
  }, [phase, playSound]);

  useEffect(() => {
    if (greetingIndex !== 3) {
      setGridWelcomeText('');
      return undefined;
    }
    const greeting = 'Welcome';
    let current = 0;
    let timer;
    const typeNext = () => {
      current += 1;
      setGridWelcomeText(greeting.slice(0, current));
      playSound('key');
      if (current < greeting.length) timer = window.setTimeout(typeNext, 110);
    };
    timer = window.setTimeout(typeNext, 80);
    return () => window.clearTimeout(timer);
  }, [greetingIndex, playSound]);

  useEffect(() => () => {
    transitionTimers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const enter = useCallback(() => {
    if (phase !== 'typing') return;
    setTypedGreeting('Welcome');
    startSound();
    playSound('whoosh');
    setGreetingIndex(0);
    setPhase('grid');
    const greetingsTimeline = [
      { at: 1250, index: 1 },
      { at: 2150, index: 2 },
      { at: 3050, index: 3 },
    ];
    transitionTimers.current = greetingsTimeline.map(({ at, index }) => window.setTimeout(() => {
      setGreetingIndex(index);
      playSound('tick');
    }, at));
    transitionTimers.current.push(window.setTimeout(() => setPhase('leaving'), 4900));
    transitionTimers.current.push(window.setTimeout(onEnter, 5550));
  }, [onEnter, phase, playSound, startSound]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Enter' && phase === 'typing') enter();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enter, phase]);

  const getLiningDimensions = () => {
    if (greetingIndex === 0) {
      return { width: '220px', height: '86px' };
    }
    if (greetingIndex === 1) {
      return { width: '295px', height: '94px' };
    }
    if (greetingIndex === 2) {
      return { width: '175px', height: '82px' };
    }
    const charCount = Math.max(1, gridWelcomeText.length);
    const dynamicW = Math.max(130, Math.min(310, 100 + charCount * 30));
    return { width: `${dynamicW}px`, height: '88px' };
  };

  const { width: liningW, height: liningH } = getLiningDimensions();

  const gridStyle = {
    '--lining-w': liningW,
    '--lining-h': liningH,
  };

  return (
    <section className={`welcome-intro${phase !== 'typing' ? ' is-drawing-grid' : ''}${phase === 'leaving' ? ' is-leaving' : ''}`} aria-label="Welcome to the portfolio">
      <div className="welcome-kicker"><span>YASH LIMBACHIYA</span><i /> PORTFOLIO / 2026</div>
      <div className="welcome-stage" onPointerDown={startSound}>
        <div className="welcome-laptop" aria-label="Laptop showing a welcome message">
          <div className="laptop-lid">
            <div className="laptop-screen">
              <div className="laptop-screen-top"><span /><span /><span /><i>WELCOME / 01</i></div>
              <div className="laptop-screen-content">
                <span className="screen-eyebrow">PERSONAL WEBSITE</span>
                <div className="screen-greeting" aria-live="polite">{typedGreeting}<i className="typing-caret">_</i></div>
                <div className="screen-rule" />
                <span className="screen-name">{name}</span>
              </div>
            </div>
          </div>
          <div className="laptop-base"><span /></div>
        </div>
        <button type="button" className="welcome-enter" onMouseEnter={startSound} onClick={enter}>Enter <span aria-hidden="true">↵</span></button>
        <p className="welcome-hint">ENTER OR CLICK TO CONTINUE</p>
      </div>

      <button type="button" className={`welcome-sound${soundEnabled ? ' is-on' : ''}`} onClick={toggleSound} aria-pressed={soundEnabled}>
        {soundEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        <span>{soundEnabled ? 'SOUND ON' : 'SOUND OFF'}</span><i className="sound-bars" aria-hidden="true"><b /><b /><b /><b /></i>
      </button>

      {phase !== 'typing' && (
        <div className={`welcome-grid-reveal${greetingIndex === 3 ? ' is-final-greeting' : ''}`} aria-hidden="true">
          <div className="intro-grid-frame" style={gridStyle}>
            <span className="intro-crosshair">+</span>
            <span className="intro-label label-tl">{name}</span>
            <span className="intro-label label-tr">{role}</span>
            <span className="intro-label label-bl">{tagline}</span>
            <span className="intro-label label-br">PORTFOLIO · 2026</span>
            <i className="intro-grid-line line-v-outer-left" /><i className="intro-grid-line line-v-one" /><i className="intro-grid-line line-v-two" /><i className="intro-grid-line line-v-outer-right" />
            <i className="intro-grid-line line-h-outer-top" /><i className="intro-grid-line line-h-one" /><i className="intro-grid-line line-h-two" /><i className="intro-grid-line line-h-outer-bottom" />
            <i className="intro-grid-node node-a" /><i className="intro-grid-node node-b" /><i className="intro-grid-node node-c" /><i className="intro-grid-node node-d" />
            <i className="intro-grid-node node-e" /><i className="intro-grid-node node-f" /><i className="intro-grid-node node-g" /><i className="intro-grid-node node-h" />
            <div className="intro-grid-center">
              <div className={`intro-greeting-box is-greeting-${greetingIndex}${greetingIndex === 3 ? ' is-final' : ''}`}>
                <h1 key={greetingIndex} lang={greetings[greetingIndex].language}>
                  {greetingIndex === 3 ? (
                    <>
                      {gridWelcomeText}
                      <i className="intro-typing-caret">_</i>
                    </>
                  ) : greetings[greetingIndex].text}
                </h1>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}