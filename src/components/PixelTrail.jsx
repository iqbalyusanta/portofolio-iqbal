import React, { useEffect, useRef } from 'react';

/** Lightweight canvas implementation of the PixelTrail interaction. */
export default function PixelTrail({
  gridSize = 50,
  trailSize = 0.1,
  maxAge = 500,
  interpolate = 5,
  color = '#A855F7',
  shape = 'square',
  gap = 0.08,
  decay = 'fade',
  glow = 0.4,
  clickBurst = false,
  trailColor = color,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const points = [];
    const pointer = { x: -1000, y: -1000, lastX: -1000, lastY: -1000 };
    let raf = 0;
    let width = 0;
    let height = 0;
    const cell = Math.max(8, gridSize);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addPoint = (x, y, strength = 1) => {
      points.push({ x, y, born: performance.now(), strength });
    };

    const onMove = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (pointer.lastX < 0) {
        addPoint(pointer.x, pointer.y);
      } else {
        const distance = Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY);
        const steps = Math.max(1, Math.ceil(distance / Math.max(4, cell / interpolate)));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          addPoint(
            pointer.lastX + (pointer.x - pointer.lastX) * t,
            pointer.lastY + (pointer.y - pointer.lastY) * t,
          );
        }
      }
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
    };

    const onClick = (event) => {
      if (!clickBurst) return;
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        addPoint(event.clientX + Math.cos(angle) * cell * 1.2, event.clientY + Math.sin(angle) * cell * 1.2, 1.4);
      }
    };
    const onLeave = () => {
      pointer.lastX = -1000;
      pointer.lastY = -1000;
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, width, height);
      const half = cell / 2;
      const size = Math.max(2, cell * Math.max(0.04, trailSize));
      for (let i = points.length - 1; i >= 0; i--) {
        const p = points[i];
        const age = now - p.born;
        if (age >= maxAge) {
          points.splice(i, 1);
          continue;
        }
        const progress = age / maxAge;
        const alpha = (decay === 'fade' ? 1 - progress : Math.pow(1 - progress, 2)) * p.strength * 0.8;
        const x = Math.floor(p.x / cell) * cell + half;
        const y = Math.floor(p.y / cell) * cell + half;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = trailColor || color;
        if (glow > 0) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 12 * glow;
        }
        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const inset = cell * gap * 0.5;
          ctx.fillRect(x - size / 2 + inset, y - size / 2 + inset, Math.max(1, size - inset * 2), Math.max(1, size - inset * 2));
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onClick, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onClick);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [gridSize, trailSize, maxAge, interpolate, color, shape, gap, decay, glow, clickBurst, trailColor]);

  return <canvas ref={canvasRef} className="pixel-canvas" aria-hidden="true" />;
}
