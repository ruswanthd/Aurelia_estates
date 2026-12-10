import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { OutlineMarquee } from './components/OutlineMarquee';
import { FeaturedProperties } from './components/FeaturedProperties';
import { HighlightsSection } from './components/HighlightsSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { PropertyModal } from './components/PropertyModal';
import { CmsDrawer } from './components/CmsDrawer';
import { CustomCursor } from './components/CustomCursor';
import { PROPERTIES, PropertyItem } from './data/estates';
import { fetchProjects } from './services/api';
import { useMotionPreferences } from './hooks/useMotionPreferences';
import { initAllEffects } from './utils/scrollEffects';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['hero', 'about', 'properties', 'highlights', 'gallery', 'contact'];

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [projects, setProjects] = useState<PropertyItem[]>(PROPERTIES);
  const [backendOnline, setBackendOnline] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(null);
  const [preselectedProperty, setPreselectedProperty] = useState('');
  const [cmsOpen, setCmsOpen] = useState(false);
  const [enquiryRefreshSignal, setEnquiryRefreshSignal] = useState(0);
  const { reducedMotion, finePointer } = useMotionPreferences();

  const refreshProjects = useCallback(async () => {
    try {
      const liveProjects = await fetchProjects();
      setProjects(liveProjects);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  useEffect(() => {
    let cleanupLenis: (() => void) | undefined;

    if (!reducedMotion && finePointer) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', (e: { progress: number }) => {
        setScrollProgress(e.progress || 0);
        ScrollTrigger.update();
      });

      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanupLenis = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    } else {
      let rafPending = false;
      const onNativeScroll = () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          const doc = document.documentElement;
          const max = Math.max(doc.scrollHeight - window.innerHeight, 1);
          setScrollProgress(window.scrollY / max);
          ScrollTrigger.update();
          rafPending = false;
        });
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      cleanupLenis = () => window.removeEventListener('scroll', onNativeScroll);
    }

    const cleanupEffects = initAllEffects({ reducedMotion, finePointer });

    return () => {
      cleanupEffects();
      cleanupLenis?.();
    };
  }, [reducedMotion, finePointer]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.01 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, {
          duration: 1.6,
          offset: id === 'hero' ? 0 : -16,
        });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const handleLockScroll = useCallback((locked: boolean) => {
    if (lenisRef.current) {
      if (locked) {
        lenisRef.current.stop();
      } else {
        lenisRef.current.start();
      }
    }
    document.body.style.overflow = locked ? 'hidden' : '';
  }, []);

  const handleRequestDossier = (propertyTitle: string) => {
    setSelectedProperty(null);
    setPreselectedProperty(propertyTitle);
    setTimeout(() => scrollToSection('contact'), 120);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090b] text-[#f5f2eb] selection:bg-[#d4af37]/30">
      <CustomCursor />

      <Navbar
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={scrollToSection}
        onOpenCms={() => setCmsOpen(true)}
      />

      <main>
        <HeroSection onNavigate={scrollToSection} reducedMotion={reducedMotion} />
        <AboutSection />
        <OutlineMarquee />
        <FeaturedProperties
          projects={projects}
          onSelectProperty={setSelectedProperty}
        />
        <HighlightsSection reducedMotion={reducedMotion} />
        <GallerySection onLockScroll={handleLockScroll} />
        <ContactSection
          projects={projects}
          preselectedProperty={preselectedProperty}
          onEnquirySubmitted={() => setEnquiryRefreshSignal((s) => s + 1)}
        />
      </main>

      <Footer onNavigate={scrollToSection} />

      <PropertyModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onRequestDossier={handleRequestDossier}
        onLockScroll={handleLockScroll}
      />

      <CmsDrawer
        open={cmsOpen}
        onClose={() => setCmsOpen(false)}
        projects={projects}
        backendOnline={backendOnline}
        onProjectsChanged={refreshProjects}
        onLockScroll={handleLockScroll}
        enquiryRefreshSignal={enquiryRefreshSignal}
      />
    </div>
  );
}

export default App;
