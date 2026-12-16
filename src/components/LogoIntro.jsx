import React, { useEffect, useState, useRef } from 'react';

export default function LogoIntro({ targetRef, onComplete }) {
  // Phases: 'enter' -> 'hold' -> 'move' -> 'done'
  const [phase, setPhase] = useState('enter');
  const [isDark] = useState(() =>
    typeof document === 'undefined' || document.documentElement.classList.contains('dark')
  );
  const [baseSize, setBaseSize] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 96 : 128
  );
  const [flightTransform, setFlightTransform] = useState(null);
  const completedRef = useRef(false);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setPhase('done');
    onComplete();
  };

  useEffect(() => {
    // Respect reduced-motion user preference immediately
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      finishIntro();
      return;
    }

    const handleResize = () => {
      setBaseSize(window.innerWidth < 640 ? 96 : 128);
    };
    window.addEventListener('resize', handleResize);

    // 1. Trigger smooth fade-in and scale-up after first paint
    const enterRaf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase('hold');
      });
    });

    // 2. Hold centered with subtle #C6FF4D glow (~1.25s), then compute exact FLIP vector to Navbar slot
    const moveTimer = setTimeout(() => {
      const targetEl = targetRef?.current;
      if (!targetEl) {
        finishIntro();
        return;
      }

      const rect = targetEl.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) {
        finishIntro();
        return;
      }

      const currentSize = window.innerWidth < 640 ? 96 : 128;
      const targetCenterX = rect.left + rect.width / 2;
      const targetCenterY = rect.top + rect.height / 2;
      const viewportCenterX = window.innerWidth / 2;
      const viewportCenterY = window.innerHeight / 2;

      const dx = targetCenterX - viewportCenterX;
      const dy = targetCenterY - viewportCenterY;
      const scale = rect.width / currentSize;

      setFlightTransform({ dx, dy, scale });
      setPhase('move');
    }, 1250);

    // 3. Hand off cleanly to permanent Navbar logo right as CSS transition finishes
    const doneTimer = setTimeout(() => {
      finishIntro();
    }, 1980);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(enterRaf);
      clearTimeout(moveTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  const isEntering = phase === 'enter';
  const isHolding = phase === 'hold';
  const isMoving = phase === 'move';

  // Exact transform for center -> top-left navbar travel (zero layout shift)
  let markTransform = 'translate3d(-50%, calc(-50% - 18px), 0) scale(0.86)';
  if (isHolding) {
    markTransform = 'translate3d(-50%, calc(-50% - 18px), 0) scale(1)';
  } else if (isMoving && flightTransform) {
    markTransform = `translate3d(calc(-50% + ${flightTransform.dx}px), calc(-50% + ${flightTransform.dy}px), 0) scale(${flightTransform.scale})`;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-[650ms] ease-out ${
        isMoving ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Full-screen Deep Emerald (#123C32) / Light Off-white (#F5F7F2) backdrop */}
      <div
        className={`absolute inset-0 transition-opacity duration-[620ms] ease-out ${
          isDark ? 'bg-[#123C32]' : 'bg-[#F5F7F2]'
        } ${isMoving ? 'opacity-0' : 'opacity-100'}`}
      />

      {/* Subtle ambient Electric Lime (#C6FF4D) glow centered behind the logo */}
      <div
        className={`fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full pointer-events-none transition-all duration-500 ease-out ${
          isHolding ? 'opacity-100 scale-100 animate-intro-glow' : 'opacity-0 scale-90'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(198, 255, 77, 0.22) 0%, rgba(198, 255, 77, 0.08) 42%, rgba(18, 60, 50, 0) 72%)'
            : 'radial-gradient(circle, rgba(198, 255, 77, 0.35) 0%, rgba(18, 60, 50, 0.08) 45%, rgba(245, 247, 242, 0) 72%)'
        }}
      />

      {/* Shared Macro Pulse Emblem (shrinks and travels seamlessly into Navbar top-left slot) */}
      <div
        style={{
          width: `${baseSize}px`,
          height: `${baseSize}px`,
          transform: markTransform,
          borderRadius: isMoving ? `${Math.round(baseSize * 0.3)}px` : isDark ? '24px' : `${Math.round(baseSize * 0.26)}px`,
          padding: isMoving ? `${Math.round(baseSize * 0.1)}px` : `${Math.round(baseSize * 0.08)}px`,
          transition:
            'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 450ms ease, background-color 450ms ease, border-radius 680ms cubic-bezier(0.22, 1, 0.36, 1), padding 680ms cubic-bezier(0.22, 1, 0.36, 1)',
          opacity: isEntering ? 0 : 1
        }}
        className={`fixed left-1/2 top-1/2 flex items-center justify-center border ${
          isMoving
            ? 'bg-[#123C32] border-[#123C32]/25 dark:border-[#F5F7F2]/20 shadow-none'
            : isDark
            ? 'bg-transparent border-transparent'
            : 'bg-[#123C32] border-[#123C32] shadow-panel'
        }`}
      >
        <img
          src="/macro-pulse-mark.png"
          alt="Macro Pulse"
          className="w-full h-full object-contain select-none"
          style={{
            filter: isHolding
              ? 'drop-shadow(0 0 22px rgba(198, 255, 77, 0.38))'
              : 'drop-shadow(0 0 0px rgba(198, 255, 77, 0))',
            transition: 'filter 500ms ease'
          }}
        />
      </div>

      {/* Exact uploaded Macro Pulse wordmark below centered emblem; fades before arrival */}
      <div
        style={{
          top: `calc(50% + ${Math.round(baseSize / 2) + 8}px)`,
          transition: 'opacity 280ms ease-out, transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        className={`fixed left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center ${
          isHolding
            ? 'opacity-100 scale-100'
            : isMoving
            ? 'opacity-0 scale-95'
            : 'opacity-0 scale-90'
        }`}
      >
        <div className={isDark ? '' : 'bg-[#123C32] px-4 py-1.5 rounded-xl shadow-panel'}>
          <img
            src="/macro-pulse-wordmark.png"
            alt="Macro Pulse"
            className="w-40 sm:w-52 h-auto object-contain select-none"
            style={{
              filter: isHolding ? 'drop-shadow(0 4px 16px rgba(0, 0, 0, 0.35))' : 'none'
            }}
          />
        </div>
      </div>
    </div>
  );
}
