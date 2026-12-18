import React, { useEffect, useRef, useState } from 'react';
import { Move, Upload, SlidersHorizontal, RotateCcw } from 'lucide-react';

/**
 * Tactile Lanyard ID Card with spring-damped pendulum physics, dynamic SVG strap,
 * hover 3D tilt, and B&W <-> Color split comparison slider.
 */
export function HeroLanyard({
  darkMode,
  borderCol,
  mutedText,
  profilePhoto,
  onUploadPhoto,
  onResetPhoto,
  userName,
}) {
  const [splitPos, setSplitPos] = useState(52);
  const [dragging, setDragging] = useState(false);

  const cardWrapRef = useRef(null);
  const strapPathRef = useRef(null);
  const strapHighlightRef = useRef(null);

  // Spring physics state (kept in refs for 60fps zero-re-render animation)
  const phys = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    targetX: 0,
    targetY: 0,
    hoverRx: 0,
    hoverRy: 0,
    dragging: false,
    startX: 0,
    startY: 0,
  });

  useEffect(() => {
    let rafId;

    const updateDOM = () => {
      const p = phys.current;

      if (!p.dragging) {
        // Hooke's law spring return with damped oscillation
        const stiffness = 0.085;
        const damping = 0.84;
        const ax = (p.targetX - p.x) * stiffness;
        const ay = (p.targetY - p.y) * stiffness;
        p.vx = (p.vx + ax) * damping;
        p.vy = (p.vy + ay) * damping;
        p.x += p.vx;
        p.y += p.vy;
      }

      const rotZ = p.x * 0.14 + p.vx * 0.35;
      const rotX = p.hoverRx - p.y * 0.06;
      const rotY = p.hoverRy + p.x * 0.06;

      if (cardWrapRef.current) {
        cardWrapRef.current.style.transform = `perspective(900px) translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotateZ(${rotZ.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      // Dynamic curved lanyard strap anchored at (160, 0) connecting to clip at (160 + p.x, 66 + p.y)
      const anchorX = 160;
      const endX = 160 + p.x;
      const endY = 66 + p.y;
      const ctrlX = anchorX + p.x * 0.42;
      const ctrlY = 34 + p.y * 0.35;
      const d = `M ${anchorX} 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;

      if (strapPathRef.current) strapPathRef.current.setAttribute('d', d);
      if (strapHighlightRef.current) strapHighlightRef.current.setAttribute('d', d);

      rafId = requestAnimationFrame(updateDOM);
    };

    rafId = requestAnimationFrame(updateDOM);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e) => {
    setDragging(true);
    const p = phys.current;
    p.dragging = true;
    p.vx = 0;
    p.vy = 0;
    p.startX = e.clientX - p.x;
    p.startY = e.clientY - p.y;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const p = phys.current;
    if (p.dragging) {
      const nextX = Math.max(-110, Math.min(110, e.clientX - p.startX));
      const nextY = Math.max(-35, Math.min(95, e.clientY - p.startY));
      p.vx = (nextX - p.x) * 0.45;
      p.vy = (nextY - p.y) * 0.45;
      p.x = nextX;
      p.y = nextY;
      return;
    }

    // Subtle magnetic hover tilt when not dragging
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    p.hoverRx = -ny * 7;
    p.hoverRy = nx * 7;
  };

  const handlePointerUp = () => {
    setDragging(false);
    const p = phys.current;
    p.dragging = false;
  };

  const handlePointerLeave = () => {
    const p = phys.current;
    p.hoverRx = 0;
    p.hoverRy = 0;
  };

  const shortDisplayName = userName.replace(/,?\s*S\.Pd\.?/i, '').trim() || 'IQBAL YUSANTA';

  return (
    <div className="relative flex flex-col items-center select-none w-full max-w-[340px]">
      {/* Top Anchor Rivet + Dynamic SVG Lanyard Strap */}
      <div className="relative w-[320px] h-[68px] pointer-events-none overflow-visible">
        <div
          className={`absolute left-1/2 -translate-x-1/2 -top-1.5 w-3.5 h-3.5 rounded-full border-2 z-20 ${
            darkMode ? 'bg-zinc-200 border-zinc-600' : 'bg-zinc-800 border-zinc-400'
          }`}
        />
        <svg
          width="320"
          height="140"
          viewBox="0 0 320 140"
          className="overflow-visible"
          aria-hidden="true"
        >
          <path
            ref={strapPathRef}
            d="M 160 0 Q 160 34 160 66"
            fill="none"
            stroke={darkMode ? '#e4e4e7' : '#141414'}
            strokeWidth="22"
            strokeLinecap="butt"
          />
          <path
            ref={strapHighlightRef}
            d="M 160 0 Q 160 34 160 66"
            fill="none"
            stroke={darkMode ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.18)'}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        </svg>
      </div>

      {/* Spring-Animated Card Container */}
      <div
        ref={cardWrapRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        data-cursor-label={dragging ? '' : 'TARIK'}
        style={{ transformOrigin: '50% -18px', willChange: 'transform' }}
        className={`relative w-72 sm:w-80 rounded-2xl border p-4 shadow-2xl transition-colors duration-300 ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${darkMode ? 'bg-[#101010] border-white/20' : 'bg-white border-black/15'}`}
      >
        {/* Metal Clasp */}
        <div
          className={`absolute -top-3.5 left-1/2 -translate-x-1/2 w-10 h-4 rounded-sm border flex items-center justify-center shadow-md ${
            darkMode ? 'bg-zinc-300 border-zinc-500' : 'bg-zinc-800 border-zinc-950'
          }`}
        >
          <div className={`w-4 h-1 rounded-full ${darkMode ? 'bg-zinc-600' : 'bg-zinc-500'}`} />
        </div>

        {/* Card Header Bar */}
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest mb-3 opacity-65 pt-1">
          <span>ID • S.PD. INFORMATIKA</span>
          <span className="flex items-center gap-1">
            <Move className="w-3 h-3" /> Tarik &amp; Ayun
          </span>
        </div>

        {/* Photo Viewport + Interactive B&W <-> Color Split */}
        <div className={`relative w-full aspect-[4/5] rounded-xl overflow-hidden border ${borderCol} group`}>
          {profilePhoto ? (
            <>
              <img
                src={profilePhoto}
                alt="Profil Berwarna"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <img
                src={profilePhoto}
                alt="Profil Monokrom"
                className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
              />
              {/* Split Divider Line & Handle */}
              <div
                className="absolute top-0 bottom-0 w-[1.5px] bg-white/95 shadow-[0_0_10px_rgba(0,0,0,0.45)] pointer-events-none"
                style={{ left: `${splitPos}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white text-black shadow-lg flex items-center justify-center border border-black/15">
                  <SlidersHorizontal className="w-3 h-3" />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={splitPos}
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setSplitPos(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                aria-label="Geser perbandingan monokrom dan warna"
              />
              <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/65 text-white text-[9px] font-mono uppercase tracking-wider backdrop-blur-sm">
                Mono
              </span>
              <span className="pointer-events-none absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 text-white text-[9px] font-mono uppercase tracking-wider backdrop-blur-sm">
                Color
              </span>
            </>
          ) : (
            /* Refined Editorial Architectural Monogram Placeholder */
            <div
              className={`absolute inset-0 flex flex-col items-center justify-between p-5 ${
                darkMode ? 'bg-[#141414]' : 'bg-[#f4f4f2]'
              }`}
            >
              <div className="w-full flex justify-between items-center text-[9px] font-mono uppercase tracking-widest opacity-45">
                <span>PASS • 2026</span>
                <span>UMS / ID</span>
              </div>

              <div className="relative flex flex-col items-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-28 h-28 opacity-85"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                    opacity="0.35"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    opacity="0.6"
                  />
                  <circle cx="60" cy="46" r="14" fill="currentColor" opacity="0.85" />
                  <path
                    d="M 32 94 C 32 74, 88 74, 88 94"
                    fill="currentColor"
                    opacity="0.85"
                  />
                </svg>
                <span className="mt-2 text-[10px] font-mono uppercase tracking-[0.2em] opacity-65">
                  Upload Foto Profil
                </span>
              </div>

              <div className="w-full pt-2 border-t border-current/10 flex justify-between text-[9px] font-mono opacity-45">
                <span>B&amp;W SPLIT READY</span>
                <span>3:4</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Info & Controls */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-black tracking-tight leading-none truncate uppercase">
              {shortDisplayName}
            </p>
            <p className={`text-[10px] font-mono mt-1 ${mutedText}`}>
              {profilePhoto ? `B&W ↔ Color: ${splitPos}%` : 'Klik untuk pasang foto'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {profilePhoto && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onResetPhoto}
                title="Hapus Foto"
                className={`p-1.5 rounded-full border ${borderCol} hover:opacity-75 transition`}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onUploadPhoto}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${borderCol} hover:opacity-80 transition`}
            >
              <Upload className="w-3 h-3" /> {profilePhoto ? 'Ganti' : 'Foto'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
