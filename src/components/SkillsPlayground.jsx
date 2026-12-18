import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, Orbit, Shuffle, ArrowUpRight } from 'lucide-react';
import { Reveal } from './TextAndReveal';

export function SkillsPlayground({
  skills,
  categories,
  projects,
  onSelectProject,
  isOrbitMode,
  setIsOrbitMode,
  darkMode,
  borderCol,
  mutedText,
}) {
  const [activeSkillCat, setActiveSkillCat] = useState('semua');
  const [positions, setPositions] = useState({});
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [hoverOrbitPaused, setHoverOrbitPaused] = useState(false);

  const playgroundRef = useRef(null);
  const pillRefs = useRef({});
  const orbitAngleRef = useRef(0);
  const dragMetaRef = useRef({ id: null, offsetX: 0, offsetY: 0, moved: false });

  const visibleSkills = useMemo(
    () => (activeSkillCat === 'semua' ? skills : skills.filter((s) => s.category === activeSkillCat)),
    [skills, activeSkillCat]
  );

  // Smooth 60fps Orbit animation driven directly on DOM refs (zero React re-renders!)
  useEffect(() => {
    if (!isOrbitMode) return;
    let rafId;

    const tick = () => {
      if (!hoverOrbitPaused && !document.hidden) {
        orbitAngleRef.current += 0.0045;
      }

      const container = playgroundRef.current;
      if (container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const cx = w / 2;
        const cy = h / 2;
        const rx = Math.max(115, Math.min(w * 0.375, w / 2 - 125));
        const ry = Math.max(110, Math.min(h * 0.38, h / 2 - 36));

        // Sort shorter skills to the inner orbit and longer skills to the wider outer orbit
        const sortedForRing = [...visibleSkills].sort((a, b) => b.name.length - a.name.length);
        const outerCount = visibleSkills.length <= 8 ? visibleSkills.length : Math.ceil(visibleSkills.length * 0.65);
        const outerList = sortedForRing.slice(0, outerCount);
        const innerList = sortedForRing.slice(outerCount);

        const placeRing = (list, ringScale, speedMult, phaseOffset) => {
          list.forEach((skill, ringIdx) => {
            const el = pillRefs.current[skill.id];
            if (!el) return;
            const angle =
              orbitAngleRef.current * speedMult +
              phaseOffset +
              (ringIdx / Math.max(1, list.length)) * Math.PI * 2;

            const px = cx + Math.cos(angle) * rx * ringScale;
            const py = cy + Math.sin(angle) * ry * ringScale;
            const depth = (Math.sin(angle) + 1) / 2;
            const scale = 0.9 + depth * 0.12;
            const opacity = 0.72 + depth * 0.28;

            el.style.left = `${px.toFixed(1)}px`;
            el.style.top = `${py.toFixed(1)}px`;
            el.style.transform = `translate3d(-50%, -50%, 0) scale(${scale.toFixed(3)})`;
            el.style.opacity = opacity.toFixed(2);
            el.style.zIndex = String(Math.round(10 + depth * 20));
          });
        };

        placeRing(outerList, 1, 1, 0);
        placeRing(innerList, 0.56, -1.15, Math.PI / 6);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOrbitMode, hoverOrbitPaused, visibleSkills]);

  // Reset inline orbital styles when returning to grid/scatter mode
  useEffect(() => {
    if (isOrbitMode) return;
    skills.forEach((s) => {
      const el = pillRefs.current[s.id];
      if (!el) return;
      el.style.opacity = '';
      el.style.zIndex = '';
      if (!positions[s.id]) {
        el.style.left = '';
        el.style.top = '';
        el.style.transform = '';
      }
    });
  }, [isOrbitMode, positions, skills]);

  const handleShuffleSkills = () => {
    setIsOrbitMode(false);
    const next = {};
    visibleSkills.forEach((s, idx) => {
      // Stratified scatter so pills stay readable and rarely pile into a single corner
      const cols = 4;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const rows = Math.max(2, Math.ceil(visibleSkills.length / cols));
      const baseX = (col / cols) * 70 + 8;
      const baseY = (row / rows) * 68 + 10;
      next[s.id] = {
        x: Math.min(82, Math.max(4, baseX + (Math.random() - 0.5) * 14)),
        y: Math.min(82, Math.max(8, baseY + (Math.random() - 0.5) * 14)),
      };
    });
    setPositions(next);
  };

  const handleResetSkills = () => {
    setIsOrbitMode(false);
    setPositions({});
  };

  const onPillPointerDown = (e, skillId) => {
    if (isOrbitMode) return;
    const container = playgroundRef.current;
    const pillEl = pillRefs.current[skillId];
    if (!container || !pillEl) return;

    const cRect = container.getBoundingClientRect();
    const pRect = pillEl.getBoundingClientRect();

    // Seed initial scattered positions if dragging from neat grid
    if (Object.keys(positions).length === 0) {
      const snapshot = {};
      visibleSkills.forEach((s) => {
        const el = pillRefs.current[s.id];
        if (!el) return;
        const r = el.getBoundingClientRect();
        snapshot[s.id] = {
          x: ((r.left - cRect.left) / cRect.width) * 100,
          y: ((r.top - cRect.top) / cRect.height) * 100,
        };
      });
      setPositions(snapshot);
    }

    dragMetaRef.current = {
      id: skillId,
      offsetX: e.clientX - pRect.left,
      offsetY: e.clientY - pRect.top,
      moved: false,
    };
    setDraggingId(skillId);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onContainerPointerMove = (e) => {
    const meta = dragMetaRef.current;
    if (!meta.id || !playgroundRef.current) return;
    meta.moved = true;
    const cRect = playgroundRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - cRect.left - meta.offsetX) / cRect.width) * 100;
    const yPct = ((e.clientY - cRect.top - meta.offsetY) / cRect.height) * 100;

    setPositions((prev) => ({
      ...prev,
      [meta.id]: {
        x: Math.max(2, Math.min(82, xPct)),
        y: Math.max(4, Math.min(84, yPct)),
      },
    }));
  };

  const onContainerPointerUp = () => {
    dragMetaRef.current.id = null;
    setDraggingId(null);
  };

  const relatedProjects = useMemo(() => {
    if (!selectedSkill) return [];
    const term = selectedSkill.name.toLowerCase();
    return projects.filter(
      (p) =>
        p.tags.some((t) => t.toLowerCase().includes(term.split(' ')[0])) ||
        p.summary.toLowerCase().includes(term.split(' ')[0])
    );
  }, [selectedSkill, projects]);

  const isScattered = !isOrbitMode && Object.keys(positions).length > 0;

  return (
    <section id="keahlian" className="relative z-10 max-w-7xl mx-auto px-5 py-20 space-y-8">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className={`text-xs font-mono uppercase tracking-[0.25em] mb-2 ${mutedText}`}>
              03 / Interactive Skills Playground
            </p>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight">
              21 Keahlian <span className="font-serif italic font-normal">Interaktif.</span>
            </h2>
            <p className={`text-xs mt-2 ${mutedText}`}>
              Seret pil keahlian sesuka hati, aktifkan Mode Orbit, atau klik salah satu keahlian untuk melihat proyek terkait.
            </p>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setIsOrbitMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-all ${
                isOrbitMode
                  ? darkMode
                    ? 'bg-white text-black border-white'
                    : 'bg-black text-white border-black'
                  : `${borderCol} hover:opacity-80`
              }`}
            >
              <Orbit className="w-3.5 h-3.5" /> {isOrbitMode ? 'Stop Orbit' : 'Mode Orbit'}
            </button>
            <button
              type="button"
              onClick={handleShuffleSkills}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider ${borderCol} hover:opacity-75 transition`}
            >
              <Shuffle className="w-3.5 h-3.5" /> Acak Posisi
            </button>
            <button
              type="button"
              onClick={handleResetSkills}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider ${borderCol} hover:opacity-75 transition`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Rapikan
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveSkillCat(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                  activeSkillCat === cat.id
                    ? darkMode
                      ? 'bg-white text-black border-white'
                      : 'bg-black text-white border-black'
                    : `${borderCol} ${mutedText} hover:opacity-100`
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {cat.label}
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* Interactive Playground Canvas */}
      <div
        ref={playgroundRef}
        onPointerMove={onContainerPointerMove}
        onPointerUp={onContainerPointerUp}
        onPointerCancel={onContainerPointerUp}
        onMouseEnter={() => isOrbitMode && setHoverOrbitPaused(true)}
        onMouseLeave={() => isOrbitMode && setHoverOrbitPaused(false)}
        className={`relative rounded-3xl border p-6 overflow-hidden transition-[min-height,background-color] duration-500 ${
          isOrbitMode ? 'min-h-[450px]' : 'min-h-[340px]'
        } ${darkMode ? 'bg-[#0e0e10]/85 border-white/15' : 'bg-white/85 border-black/15'}`}
      >
        {/* Subtle Orbital Rings Guide when in Orbit Mode */}
        {isOrbitMode && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-[75%] h-[76%] rounded-full border border-dashed border-current/10" />
            <div className="absolute w-[46%] h-[44%] rounded-full border border-current/10" />
            <div className="absolute text-center">
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] opacity-40 block">
                {hoverOrbitPaused ? 'ORBIT DIJEDA' : 'ORBIT AKTIF'}
              </span>
              <span className="text-lg font-black tracking-tight opacity-65">
                {visibleSkills.length} SKILL
              </span>
            </div>
          </div>
        )}

        <div
          className={
            isOrbitMode
              ? 'relative w-full h-[400px]'
              : isScattered
                ? 'relative w-full h-[300px]'
                : 'flex flex-wrap gap-3 items-center justify-start'
          }
        >
          {visibleSkills.map((skill) => {
            const pos = positions[skill.id];
            const isSelected = selectedSkill?.id === skill.id;
            const isFloating = isOrbitMode || isScattered;

            let inlineStyle = {};
            if (!isOrbitMode && pos) {
              inlineStyle = {
                position: 'absolute',
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transition: draggingId === skill.id ? 'none' : 'left 0.45s cubic-bezier(0.22, 1, 0.36, 1), top 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
              };
            } else if (isOrbitMode) {
              inlineStyle = {
                position: 'absolute',
                willChange: 'transform, left, top',
              };
            }

            return (
              <button
                key={skill.id}
                ref={(el) => {
                  pillRefs.current[skill.id] = el;
                }}
                type="button"
                onPointerDown={(e) => onPillPointerDown(e, skill.id)}
                onClick={() => {
                  if (!dragMetaRef.current.moved) {
                    setSelectedSkill((prev) => (prev?.id === skill.id ? null : skill));
                  }
                }}
                style={inlineStyle}
                className={`rounded-full border font-bold select-none transition-colors duration-200 ${
                  isOrbitMode
                    ? 'px-3 py-1.5 text-[11px] cursor-pointer'
                    : draggingId === skill.id
                      ? 'px-4 py-2 text-xs cursor-grabbing scale-105 z-30'
                      : 'px-4 py-2 text-xs cursor-grab hover:scale-105'
                } ${isFloating ? 'whitespace-nowrap shadow-lg' : ''} ${
                  isSelected
                    ? darkMode
                      ? 'bg-white text-black border-white ring-2 ring-white/30'
                      : 'bg-black text-white border-black ring-2 ring-black/20'
                    : darkMode
                      ? 'bg-[#161618] border-white/25 text-white hover:bg-white hover:text-black'
                      : 'bg-white border-black/20 text-black hover:bg-black hover:text-white'
                }`}
              >
                {skill.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Related Projects Bar */}
      {selectedSkill && (
        <div
          className={`animate-modal-in rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${borderCol} ${
            darkMode ? 'bg-[#101012]' : 'bg-white'
          }`}
        >
          <div className="text-xs">
            <span className={`font-mono uppercase tracking-wider ${mutedText}`}>Keahlian dipilih: </span>
            <span className="font-black">{selectedSkill.name}</span>
            {relatedProjects.length === 0 && (
              <span className={`ml-2 ${mutedText}`}>— diterapkan lintas seluruh proyek &amp; kolaborasi.</span>
            )}
          </div>
          {relatedProjects.length > 0 && (
            <div className="flex flex-wrap sm:flex-nowrap shrink-0 gap-2">
              {relatedProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectProject(proj)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-bold ${borderCol} hover:opacity-75 transition`}
                >
                  {proj.title} <ArrowUpRight className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
