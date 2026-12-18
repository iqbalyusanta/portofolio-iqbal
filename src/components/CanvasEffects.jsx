import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * High-craft custom cursor using direct DOM transforms inside rAF (zero React re-renders).
 */
export function CustomCursor({ darkMode }) {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const target = { x: -120, y: -120 };
    const ring = { x: -120, y: -120 };
    let scale = 1;
    let targetScale = 1;
    let currentLabel = '';
    let rafId;

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }

      const el = e.target;
      const interactive = el?.closest?.('a, button, input, [role="button"], [data-cursor]');
      const customLabel = el?.closest?.('[data-cursor-label]')?.getAttribute('data-cursor-label') || '';

      targetScale = interactive ? (customLabel ? 2.1 : 1.55) : 1;
      if (customLabel !== currentLabel) {
        currentLabel = customLabel;
        if (labelRef.current) {
          labelRef.current.textContent = customLabel;
          labelRef.current.style.opacity = customLabel ? '1' : '0';
        }
      }
    };

    const onLeave = () => {
      target.x = -120;
      target.y = -120;
      if (dotRef.current) {
        dotRef.current.style.transform = 'translate3d(-120px, -120px, 0)';
      }
    };

    const tick = () => {
      ring.x += (target.x - ring.x) * 0.18;
      ring.y += (target.y - ring.y) * 0.18;
      scale += (targetScale - scale) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="hidden md:block pointer-events-none fixed inset-0 z-[99999]" aria-hidden="true">
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 w-9 h-9 rounded-full border shadow-[0_0_18px_rgba(255,255,255,0.12)] transition-colors duration-300 flex items-center justify-center ${
          darkMode ? 'border-white/55 bg-white/[0.02]' : 'border-black/55 bg-black/[0.02]'
        }`}
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
      >
        <span
          ref={labelRef}
          className={`text-[5px] font-mono font-bold tracking-widest uppercase transition-opacity duration-150 opacity-0 ${
            darkMode ? 'text-white' : 'text-black'
          }`}
        />
      </div>
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
          darkMode ? 'bg-white' : 'bg-[#080808]'
        }`}
        style={{ transform: 'translate3d(-120px, -120px, 0)' }}
      />
    </div>,
    document.body
  );
}

/**
 * Restrained architectural constellation background with smooth damping & tab visibility pause.
 */
export function ConstellationCanvas({ darkMode }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId;
    const mouse = { x: -1000, y: -1000, smoothX: -1000, smoothY: -1000 };
    const nodes = [];
    const nodeCount = 36;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 0.9 + Math.random() * 1.1,
      });
    }

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      mouse.smoothX += (mouse.x - mouse.smoothX) * 0.1;
      mouse.smoothY += (mouse.y - mouse.smoothY) * 0.1;

      const dotColor = darkMode ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.28)';
      const lineRGB = darkMode ? '255,255,255' : '0,0,0';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }

        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / 135) * 0.11})`;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const mdx = n.x - mouse.smoothX;
        const mdy = n.y - mouse.smoothY;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 165) {
          ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - mdist / 165) * 0.24})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.smoothX, mouse.smoothY);
          ctx.stroke();
        }
      }

      if (!prefersReduced && !document.hidden) {
        animId = requestAnimationFrame(draw);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !prefersReduced) {
        cancelAnimationFrame(animId);
        animId = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [darkMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-65"
      aria-hidden="true"
    />
  );
}
