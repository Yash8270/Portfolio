import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import { portfolioData, navItems } from './data';
import PortfolioProfileBar from './components/PortfolioProfileBar';
import PortfolioDock from './components/PortfolioDock';
import WelcomeIntro from './components/WelcomeIntro';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Resume from './pages/Resume';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import { SoundProvider, usePortfolioSound } from './sound/SoundContext';
import { scrollToSection } from './utils/scrollToSection';

const mainSectionIds = ['home', 'projects', 'experiments', 'resume', 'contact'];

function RouteTransition({ phase }) {
  if (phase === 'idle') return null;
  return (
    <div className={`route-transition is-${phase}`} aria-hidden="true">
      <div className="route-transition-grid">
        <i className="route-transition-line route-v route-v-left" />
        <i className="route-transition-line route-v route-v-one" />
        <i className="route-transition-line route-v route-v-two" />
        <i className="route-transition-line route-v route-v-right" />
        <i className="route-transition-line route-h route-h-top" />
        <i className="route-transition-line route-h route-h-one" />
        <i className="route-transition-line route-h route-h-two" />
        <i className="route-transition-line route-h route-h-bottom" />
        <i className="route-transition-node route-node-one" />
        <i className="route-transition-node route-node-two" />
        <i className="route-transition-node route-node-three" />
        <i className="route-transition-node route-node-four" />
        <i className="route-transition-node route-node-five" />
        <i className="route-transition-node route-node-six" />
        <i className="route-transition-node route-node-seven" />
        <i className="route-transition-node route-node-eight" />
      </div>
    </div>
  );
}

function PortfolioPage() {
  const { soundEnabled, toggleSound, startSound, playSound } = usePortfolioSound();
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  const resumeUrl = process.env.REACT_APP_RESUME || 'https://drive.google.com/file/d/1STp-G9ryVL0A8hFnTAg13_y14fhIgfd_/view?usp=sharing';
  const isAboutPage = pathname === '/about';
  const isResumePage = pathname === '/resume';
  const isContactPage = pathname === '/contact';
  const isWorkPage = pathname === '/work';
  const [activeSection, setActiveSection] = useState('home');
  const pendingSectionRef = useRef(null);
  const scrollLockTimeoutRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [routeTransitionPhase, setRouteTransitionPhase] = useState('idle');
  const routeTransitionTimers = useRef([]);
  const routeTransitionLock = useRef(false);

  useEffect(() => () => {
    routeTransitionTimers.current.forEach((timer) => window.clearTimeout(timer));
    if (scrollLockTimeoutRef.current) window.clearTimeout(scrollLockTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (pathname === '/about') {
      window.scrollTo(0, 0);
      setActiveSection('about');
      return undefined;
    }
    if (pathname === '/resume') {
      window.scrollTo(0, 0);
      setActiveSection('resume');
      return undefined;
    }
    if (pathname === '/contact') {
      window.scrollTo(0, 0);
      setActiveSection('contact');
      return undefined;
    }
    if (pathname === '/work') {
      window.scrollTo(0, 0);
      setActiveSection('projects');
      return undefined;
    }

    const target = location.state?.scrollTo;
    if (target) {
      const normalizedTarget = (target === 'experiments' || target === 'work') ? 'projects' : target;
      pendingSectionRef.current = normalizedTarget;
      setActiveSection(normalizedTarget);
      if (scrollLockTimeoutRef.current) window.clearTimeout(scrollLockTimeoutRef.current);
      scrollLockTimeoutRef.current = window.setTimeout(() => {
        pendingSectionRef.current = null;
      }, 1100);
      window.requestAnimationFrame(() => scrollToSection(target));
    } else {
      window.scrollTo(0, 0);
    }

    const updateActiveSectionOnScroll = () => {
      if (pendingSectionRef.current) return;
      if (window.scrollY < 180) {
        setActiveSection('home');
        return;
      }
      const sectionIds = ['contact', 'resume', 'experiments', 'projects', 'home'];
      const focalLine = 140;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= focalLine && rect.bottom > focalLine) {
            const normalized = (id === 'experiments' || id === 'work') ? 'projects' : id;
            setActiveSection(normalized);
            return;
          }
        }
      }
    };

    window.addEventListener('scroll', updateActiveSectionOnScroll, { passive: true });
    updateActiveSectionOnScroll();

    const sections = mainSectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => entry.target.classList.add('is-revealed'));
    }, { rootMargin: '-10% 0px -10% 0px', threshold: [0, 0.15, 0.35, 0.6] });

    sections.forEach((section) => observer.observe(section));
    return () => {
      window.removeEventListener('scroll', updateActiveSectionOnScroll);
      observer.disconnect();
    };
  }, [location.key, location.state, pathname]);

  useEffect(() => {
    if (!isAboutPage || !hasEntered) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const aboutSection = document.getElementById('about');
      if (!aboutSection) return;
      aboutSection.classList.remove('section-replay');
      void aboutSection.offsetWidth;
      aboutSection.classList.add('section-replay');
      window.dispatchEvent(new Event('portfolio:about-activate'));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hasEntered, isAboutPage, location.key]);

  const navigateToSection = useCallback((sectionId) => {
    const normalizedSection = (sectionId === 'experiments' || sectionId === 'work') ? 'projects' : sectionId;
    pendingSectionRef.current = normalizedSection;
    setActiveSection(normalizedSection);
    if (scrollLockTimeoutRef.current) window.clearTimeout(scrollLockTimeoutRef.current);
    scrollLockTimeoutRef.current = window.setTimeout(() => {
      pendingSectionRef.current = null;
    }, 1100);

    if (sectionId === 'about') {
      if (isAboutPage) {
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        window.setTimeout(() => window.dispatchEvent(new Event('portfolio:about-activate')), 240);
      } else if (!routeTransitionLock.current) {
        routeTransitionLock.current = true;
        startSound();
        playSound('whoosh');
        setRouteTransitionPhase('cover');
        routeTransitionTimers.current = [
          window.setTimeout(() => {
            navigate('/about');
            setRouteTransitionPhase('reveal');
          }, 680),
          window.setTimeout(() => {
            setRouteTransitionPhase('idle');
            routeTransitionLock.current = false;
          }, 1280),
        ];
      }
      return;
    }

    if (pathname === '/about' || pathname === '/resume' || pathname === '/contact' || pathname === '/work') {
      navigate('/', { state: { scrollTo: sectionId } });
      return;
    }
    scrollToSection(sectionId);
  }, [isAboutPage, navigate, pathname, playSound, startSound]);

  const enterPortfolio = () => {
    setHasEntered(true);
  };

  return (
    <div className="portfolio-shell" id="top">
      <main className="portfolio-main">
        <PortfolioProfileBar
          name={portfolioData.name}
          image={portfolioData.hero.imageUrl}
          title={portfolioData.titles[1]}
          navItems={navItems}
          linkedIn={portfolioData.socials.find((social) => social.name === 'LinkedIn')}
          resumeUrl={resumeUrl}
          activeSection={activeSection}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onNavigate={navigateToSection}
        />

        <div className="portfolio-route">
          {isAboutPage ? (
            <About
              data={portfolioData.about}
              resume={portfolioData.resume}
              contact={portfolioData.contact}
              role={portfolioData.titles[1]}
              socials={portfolioData.socials}
              resumeUrl={resumeUrl}
              services={portfolioData.services}
            />
          ) : isResumePage ? (
            <Resume data={portfolioData.resume} about={portfolioData.about} services={portfolioData.services} />
          ) : isContactPage ? (
            <Contact data={portfolioData.contact} />
          ) : isWorkPage ? (
            <Projects data={portfolioData.projects} contact={portfolioData.contact} socials={portfolioData.socials} resumeUrl={resumeUrl} />
          ) : (
            <>
              <Home
                data={portfolioData.hero}
                titles={portfolioData.titles}
                socials={portfolioData.socials}
                location={portfolioData.contact.info.location}
                education={portfolioData.resume.education[0].degree}
              />
              <Projects
                data={portfolioData.projects}
                contact={portfolioData.contact}
                socials={portfolioData.socials}
                resumeUrl={resumeUrl}
              />
              <Resume data={portfolioData.resume} about={portfolioData.about} services={portfolioData.services} />
              <Contact data={portfolioData.contact} />
            </>
          )}
        </div>

        <Footer copyright={portfolioData.footer.copyright} socials={portfolioData.socials} />
      </main>

      <PortfolioDock
        navItems={navItems}
        linkedIn={portfolioData.socials.find((social) => social.name === 'LinkedIn')}
        resumePath="resume"
        resumeUrl={resumeUrl}
        activeSection={activeSection}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onNavigate={navigateToSection}
      />

      <RouteTransition phase={routeTransitionPhase} />

      {!hasEntered && (
        <WelcomeIntro
          name={portfolioData.name}
          role={portfolioData.titles[0]}
          tagline="Full Stack · Backend · AI"
          onEnter={enterPortfolio}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SoundProvider>
        <PortfolioPage />
      </SoundProvider>
    </BrowserRouter>
  );
}