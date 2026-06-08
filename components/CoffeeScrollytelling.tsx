'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
  MotionValue,
} from 'framer-motion';

// ─────────────────────────────────────────────────────────
//  CONFIG
// ─────────────────────────────────────────────────────────
const FRAME_COUNT  = 120;
const TOTAL_FRAMES = 280;
const FRAME_PREFIX = '/sequence/ezgif-frame-';
const FRAME_EXT    = '.jpg';

function frameFile(idx: number): string {
  const real   = Math.round(1 + (idx / (FRAME_COUNT - 1)) * (TOTAL_FRAMES - 1));
  const padded = String(real).padStart(3, '0');
  return `${FRAME_PREFIX}${padded}${FRAME_EXT}`;
}

// ─────────────────────────────────────────────────────────
//  STORY BEATS
// ─────────────────────────────────────────────────────────
const BEATS = [
  {
    id: 'A',
    range: [0.00, 0.22] as [number, number],
    overline: 'Origin',
    title: 'CRAFTED\nIN MOTION',
    subtitle: 'Every layer tells a story.',
    side: 'left' as const,
  },
  {
    id: 'B',
    range: [0.25, 0.47] as [number, number],
    overline: 'Composition',
    title: 'LAYERED TO\nPERFECTION',
    subtitle: 'Espresso, milk, and matcha\nunite in perfect balance.',
    side: 'right' as const,
  },
  {
    id: 'C',
    range: [0.50, 0.72] as [number, number],
    overline: 'Sensation',
    title: 'A MOMENT OF\nINDULGENCE',
    subtitle: 'Cold. Smooth.\nIntensely satisfying.',
    side: 'left' as const,
  },
  {
    id: 'D',
    range: [0.75, 0.97] as [number, number],
    overline: 'Experience',
    title: 'SAVOR THE\nEXPERIENCE',
    subtitle: 'Crafted for those who appreciate\nexceptional coffee.',
    side: 'center' as const,
    cta: true,
  },
] as const;

// ─────────────────────────────────────────────────────────
//  MOBILE HOOK
// ─────────────────────────────────────────────────────────
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return isMobile;
}

// ─────────────────────────────────────────────────────────
//  AMBIENT PARTICLES
// ─────────────────────────────────────────────────────────
interface Particle {
  x: number; y: number; size: number;
  duration: number; delay: number; opacity: number;
}

function AmbientParticles({ count = 18 }: { count?: number }) {
  const isMobile = useIsMobile();
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // Fewer particles on mobile to save battery
    const n = isMobile ? Math.floor(count / 2) : count;
    setParticles(
      Array.from({ length: n }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 0.5,
        duration: Math.random() * 14 + 8,
        delay: Math.random() * -18,
        opacity: Math.random() * 0.22 + 0.04,
      }))
    );
  }, [count, isMobile]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: `rgba(200,155,99,${p.opacity})`,
          }}
          animate={{ y: [0, -80, -140], x: [0, 12, -8], opacity: [0, p.opacity, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
//  LOADING SCREEN
// ─────────────────────────────────────────────────────────
function LoadingScreen({ progress }: { progress: number }) {
  return (
    <motion.div
      className="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="loading-spinner" />

      <div style={{ textAlign: 'center' }}>
        <p className="text-overline" style={{ marginBottom: '0.6rem' }}>
          Preparing Your Experience
        </p>
        <p style={{
          fontSize: 'clamp(2rem, 6vw, 2.6rem)',
          fontWeight: 700,
          color: 'rgba(255,255,255,0.92)',
          letterSpacing: '-0.025em',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {Math.round(progress)}%
        </p>
      </div>

      <div className="loading-bar-track">
        <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      <p className="text-overline" style={{ marginTop: '1rem', opacity: 0.4 }}>
        ◈&nbsp;&nbsp;MOSAIC COFFEE
      </p>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
//  BEAT PANEL
// ─────────────────────────────────────────────────────────
function BeatPanel({
  beat,
  scrollProgress,
}: {
  beat: typeof BEATS[number];
  scrollProgress: MotionValue<number>;
}) {
  const [start, end] = beat.range;
  const isMobile = useIsMobile();

  const opacity = useTransform(
    scrollProgress,
    [start, start + 0.07, end - 0.07, end],
    [0, 1, 1, 0]
  );
  const y = useTransform(
    scrollProgress,
    [start, start + 0.07, end - 0.07, end],
    [isMobile ? 20 : 30, 0, 0, isMobile ? -20 : -30]
  );

  // On mobile, force all panels left-aligned
  const effectiveSide = isMobile ? 'left' : beat.side;

  return (
    <motion.div
      className={`beat-panel ${effectiveSide}`}
      style={{ opacity, y, pointerEvents: 'none' }}
    >
      {/* Overline */}
      <span
        className="text-overline beat-overline"
        style={{ marginBottom: 'clamp(0.6rem,1.5vw,1rem)', display: 'block' }}
      >
        {beat.overline}
      </span>

      {/* Accent line */}
      <span className="accent-line" />

      {/* Title */}
      <h2
        className="text-beat-title"
        style={{
          whiteSpace: 'pre-line',
          marginBottom: 'clamp(0.75rem,2vw,1.2rem)',
          maxWidth: isMobile ? '100%' : '520px',
        }}
      >
        {beat.title}
      </h2>

      {/* Subtitle */}
      <p
        className="text-subtitle"
        style={{
          whiteSpace: 'pre-line',
          maxWidth: isMobile ? '100%' : '320px',
        }}
      >
        {beat.subtitle}
      </p>

      {/* CTA */}
      {'cta' in beat && beat.cta && (
        <motion.button
          className="cta-btn"
          style={{ pointerEvents: 'all' }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          Order Now <span className="arrow">→</span>
        </motion.button>
      )}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────────────────
export default function CoffeeScrollytelling() {
  const wrapperRef    = useRef<HTMLDivElement>(null);
  const canvasRef     = useRef<HTMLCanvasElement>(null);
  const imagesRef     = useRef<(HTMLImageElement | null)[]>([]);
  const rafRef        = useRef<number>(0);
  const currentIdxRef = useRef<number>(-1);
  const renderRef     = useRef<(idx: number) => void>(() => {});

  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded]         = useState(false);
  const [showLoading, setShowLoading]   = useState(true);

  // ── Scroll tracking ────────────────────────────────────
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    restDelta: 0.0005,
  });

  const frameIndex = useTransform(
    smoothProgress,
    (v) => Math.min(Math.floor(v * (FRAME_COUNT - 1)), FRAME_COUNT - 1)
  );

  const scrollIndicatorOpacity = useTransform(scrollYProgress, [0, 0.04, 0.12], [1, 1, 0]);
  const progressBarScaleX      = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // ── Preload frames ─────────────────────────────────────
  const preloadFrames = useCallback(() => {
    const images: (HTMLImageElement | null)[] = new Array(FRAME_COUNT).fill(null);
    let loaded = 0;

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src      = frameFile(i);
      images[i]    = img;

      img.onload = img.onerror = () => {
        loaded++;
        setLoadProgress(Math.round((loaded / FRAME_COUNT) * 100));
        if (loaded === FRAME_COUNT) {
          imagesRef.current = images;
          setIsLoaded(true);
          setTimeout(() => setShowLoading(false), 700);
        }
      };
    }
  }, []);

  useEffect(() => { preloadFrames(); }, [preloadFrames]);

  // ── Canvas render (stable ref so resize can call it) ───
  const renderFrame = useCallback((idx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const cw  = canvas.width  / dpr;
    const ch  = canvas.height / dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, cw, ch);

    const img = imagesRef.current[idx];
    if (img?.complete && img.naturalWidth > 0) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // ── Smart scaling for portrait & landscape ──
      // On very narrow screens: "cover" tall crop so drink fills height
      // On wide screens: "contain" so full drink is always visible
      const isMobilePortrait = cw < 500 && ch > cw;
      let scale: number, dw: number, dh: number, dx: number, dy: number;

      if (isMobilePortrait) {
        // Cover-height: scale so image fills the viewport height, crop sides
        scale = ch / ih;
        dw = iw * scale;
        dh = ch;
        dx = (cw - dw) / 2;
        dy = 0;
      } else {
        // Contain — full glass always visible
        scale = Math.min(cw / iw, ch / ih);
        dw = iw * scale;
        dh = ih * scale;
        dx = (cw - dw) / 2;
        dy = (ch - dh) / 2;
      }

      ctx.drawImage(img, dx, dy, dw, dh);
    }

    // Vignette — slightly stronger on mobile to frame the drink
    const vR = Math.max(cw, ch) * 0.72;
    const grad = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, vR);
    grad.addColorStop(0,    'rgba(5,5,5,0)');
    grad.addColorStop(0.50, 'rgba(5,5,5,0.03)');
    grad.addColorStop(1,    'rgba(5,5,5,0.75)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  }, []);

  // Keep renderRef in sync so resize handler can call latest version
  useEffect(() => { renderRef.current = renderFrame; }, [renderFrame]);

  // ── Canvas sizing ──────────────────────────────────────
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w   = window.innerWidth;
    const h   = window.innerHeight;
    canvas.width        = w * dpr;
    canvas.height       = h * dpr;
    canvas.style.width  = `${w}px`;
    canvas.style.height = `${h}px`;
    // Re-render at new dimensions without changing frame
    if (currentIdxRef.current >= 0) {
      renderRef.current(currentIdxRef.current);
    }
  }, []);

  useEffect(() => {
    resizeCanvas();

    // ── dvh polyfill for iOS Safari ────────────────────
    const setDvh = () => {
      document.documentElement.style.setProperty(
        '--dvh',
        `${window.innerHeight * 0.01}px`
      );
    };
    setDvh();

    // Use ResizeObserver for reliable detection (handles iOS toolbar show/hide)
    const ro = new ResizeObserver(() => { resizeCanvas(); setDvh(); });
    ro.observe(document.documentElement);

    return () => ro.disconnect();
  }, [resizeCanvas]);

  // ── RAF render loop ────────────────────────────────────
  useEffect(() => {
    if (!isLoaded) return;

    renderFrame(0);
    currentIdxRef.current = 0;

    const unsub = frameIndex.on('change', (v) => {
      const idx = Math.round(v);
      if (idx !== currentIdxRef.current) {
        currentIdxRef.current = idx;
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => renderFrame(idx));
      }
    });

    return () => {
      unsub();
      cancelAnimationFrame(rafRef.current);
    };
  }, [isLoaded, frameIndex, renderFrame]);

  // ─────────────────────────────────────────────────────────
  return (
    <>
      {/* Loading screen */}
      <AnimatePresence>
        {showLoading && <LoadingScreen progress={loadProgress} />}
      </AnimatePresence>

      {/* Fixed overlays */}
      <div className="vignette" />
      <div className="light-bloom" />
      <motion.div className="progress-bar" style={{ scaleX: progressBarScaleX }} />

      {/* Nav */}
      <nav className="nav">
        <span className="nav-logo">
          MOSAIC&nbsp;<span>COFFEE</span>
        </span>
        <span className="text-overline nav-tagline" style={{ opacity: 0.45 }}>
          Reserve Collection
        </span>
      </nav>

      {/* Ambient particles */}
      {isLoaded && (
        <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 3 }}>
          <AmbientParticles count={16} />
        </div>
      )}

      {/* ══ SCROLLYTELLING WRAPPER ══ */}
      <div ref={wrapperRef} style={{ height: '400vh', position: 'relative' }}>

        {/* Sticky viewport */}
        <div style={{
          position: 'sticky',
          top: 0,
          // 100dvh accounts for iOS Safari's dynamic toolbar
          height: 'calc(var(--dvh, 1vh) * 100)',
          width: '100%',
          overflow: 'hidden',
        }}>
          {/* Canvas */}
          <canvas
            ref={canvasRef}
            id="coffee-canvas"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
              background: '#050505',
            }}
          />

          {/* Beat panels */}
          {isLoaded && BEATS.map((beat) => (
            <BeatPanel
              key={beat.id}
              beat={beat}
              scrollProgress={smoothProgress}
            />
          ))}

          {/* Scroll indicator */}
          <motion.div className="scroll-indicator" style={{ opacity: scrollIndicatorOpacity }}>
            <span className="scroll-label">Scroll to Explore</span>
            <svg className="scroll-arrow" width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M10 3v14M4 11l6 6 6-6"
                stroke="rgba(200,155,99,0.7)"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </div>
      </div>

      {/* ══ FOOTER ══ */}
      <footer className="footer-section">
        <div className="footer-grid">
          {/* Brand */}
          <div>
            <p className="nav-logo" style={{ marginBottom: '1rem', fontSize: 'clamp(0.65rem,1.5vw,0.78rem)' }}>
              MOSAIC&nbsp;<span style={{ color: 'var(--accent)' }}>COFFEE</span>
            </p>
            <p className="text-subtitle" style={{ fontSize: 'clamp(0.82rem,1.6vw,0.9rem)' }}>
              A singular experience in premium iced coffee, crafted for those
              who demand more from every sip.
            </p>
          </div>

          {/* Link columns */}
          {([
            { heading: 'Menu',     links: ['Signature Series', 'Reserve Collection', 'Seasonal Specials'] },
            { heading: 'Discover', links: ['Our Story', 'The Process', 'Sourcing'] },
            { heading: 'Visit',    links: ['Locations', 'Private Events', 'Contact'] },
          ] as const).map((col) => (
            <div key={col.heading}>
              <p className="text-label" style={{ marginBottom: '1rem' }}>{col.heading}</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      style={{
                        color: 'var(--text-secondary)',
                        textDecoration: 'none',
                        fontSize: 'clamp(0.82rem,1.6vw,0.9rem)',
                        fontWeight: 300,
                        transition: 'color 0.25s ease',
                        /* Minimum 44 px tap target height */
                        display: 'inline-block',
                        minHeight: '28px',
                        lineHeight: '28px',
                      }}
                      onMouseEnter={e => ((e.target as HTMLAnchorElement).style.color = 'var(--text-primary)')}
                      onMouseLeave={e => ((e.target as HTMLAnchorElement).style.color = 'var(--text-secondary)')}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p className="text-overline" style={{ opacity: 0.4 }}>© 2024 Mosaic Coffee. All rights reserved.</p>
          <p className="text-overline" style={{ opacity: 0.4 }}>Crafted with intention.</p>
        </div>
      </footer>
    </>
  );
}
