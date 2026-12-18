import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { Reveal } from './TextAndReveal';

function TiltCard({ children, onClick, className = '', cursorLabel = 'BUKA' }) {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.transform = `perspective(850px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translate3d(0, -3px, 0)`;
    cardRef.current.style.transition = 'transform 0.08s ease-out';
  };

  const handleLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(850px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    cardRef.current.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
  };

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      data-cursor-label={cursorLabel}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(e);
        }
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`cursor-pointer ${className}`}
      style={{ willChange: 'transform' }}
    >
      {children}
    </div>
  );
}

export function ProjectsSection({
  projects,
  filters,
  projectImages,
  onTriggerUpload,
  onResetProjectImage,
  selectedProject,
  onSelectProject,
  darkMode,
  borderCol,
  mutedText,
}) {
  const [projectFilter, setProjectFilter] = useState('Semua');
  const [projectView, setProjectView] = useState('accordion');
  const [accordionActive, setAccordionActive] = useState(0);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [hoveredProjectImg, setHoveredProjectImg] = useState(null);
  const listPreviewRef = useRef(null);
  const swipeStartRef = useRef(null);

  const filteredProjects =
    projectFilter === 'Semua'
      ? projects
      : projects.filter((p) => p.category === projectFilter);

  const safeCarouselIdx =
    filteredProjects.length > 0 ? ((carouselIdx % filteredProjects.length) + filteredProjects.length) % filteredProjects.length : 0;

  const getVisualSrc = (project) => projectImages[project.id] || project.image;

  const goPrev = () => {
    if (!filteredProjects.length) return;
    setCarouselIdx((i) => (i - 1 + filteredProjects.length) % filteredProjects.length);
  };

  const goNext = () => {
    if (!filteredProjects.length) return;
    setCarouselIdx((i) => (i + 1) % filteredProjects.length);
  };

  const handleListMouseMove = (e) => {
    if (listPreviewRef.current) {
      listPreviewRef.current.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 78}px, 0)`;
    }
  };

  const handleCarouselPointerDown = (e) => {
    swipeStartRef.current = e.clientX;
  };

  const handleCarouselPointerUp = (e) => {
    if (swipeStartRef.current === null) return;
    const dx = e.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (dx > 48) goPrev();
    else if (dx < -48) goNext();
  };

  const navigateModal = (dir) => {
    if (!selectedProject) return;
    const idx = filteredProjects.findIndex((p) => p.id === selectedProject.id);
    if (idx === -1) return;
    const nextIdx = (idx + dir + filteredProjects.length) % filteredProjects.length;
    onSelectProject(filteredProjects[nextIdx]);
  };

  return (
    <section id="karya" className="relative z-10 max-w-7xl mx-auto px-5 py-24 space-y-10">
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className={`text-xs font-mono uppercase tracking-[0.25em] mb-2 ${mutedText}`}>
              01 / Selected Works
            </p>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight">
              Karya Yang <span className="font-serif italic font-normal">Bicara.</span>
            </h2>
          </div>

          <div className={`inline-flex p-1 rounded-full border self-start ${borderCol}`}>
            {[
              { id: 'accordion', label: 'Accordion' },
              { id: 'carousel', label: 'Carousel 3D' },
              { id: 'grid', label: 'Grid' },
              { id: 'list', label: 'List' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setProjectView(m.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  projectView === m.id
                    ? darkMode
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-black text-white shadow-sm'
                    : `${mutedText} hover:opacity-100`
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mt-6 no-scrollbar">
          {filters.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setProjectFilter(cat);
                setCarouselIdx(0);
                setAccordionActive(0);
              }}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                projectFilter === cat
                  ? darkMode
                    ? 'bg-white text-black border-white'
                    : 'bg-black text-white border-black'
                  : `${borderCol} ${mutedText} hover:opacity-100`
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Reveal>

      {/* MODE ACCORDION GALLERY — project showcase */}
      {projectView === 'accordion' && filteredProjects.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className={`text-[10px] font-mono uppercase tracking-[0.22em] ${mutedText}`}>
              Explore selected projects / Hover to expand
            </p>
            <span className={`text-[10px] font-mono ${mutedText}`}>0{Math.min(accordionActive + 1, filteredProjects.length)} / 0{filteredProjects.length}</span>
          </div>
          <div className="project-accordion-gallery" role="list" aria-label="Galeri proyek">
            {filteredProjects.map((project, idx) => {
              const active = accordionActive === idx;
              const src = getVisualSrc(project);
              return (
                <button
                  key={project.id}
                  type="button"
                  role="listitem"
                  data-cursor-label="BUKA"
                  onMouseEnter={() => setAccordionActive(idx)}
                  onFocus={() => setAccordionActive(idx)}
                  onClick={() => onSelectProject(project)}
                  className={`project-accordion-panel ${active ? 'is-active' : ''}`}
                  style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.04) 15%, rgba(0,0,0,.82) 100%), url("${src}")` }}
                  aria-label={`Lihat detail ${project.title}`}
                >
                  <span className="project-accordion-topline">
                    <span>{project.number} / {project.year}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <span className="project-accordion-caption">
                    <span className="project-accordion-category">{project.category}</span>
                    <span className="project-accordion-title">{project.title}</span>
                    <span className="project-accordion-summary">{project.summary}</span>
                  </span>
                  <span className="project-accordion-index">{project.number}</span>
                </button>
              );
            })}
          </div>
          <p className={`text-[11px] ${mutedText}`}>Arahkan kursor untuk memperluas panel. Klik panel untuk membaca detail proyek.</p>
        </div>
      )}

      {/* MODE CAROUSEL 3D CONCAVE + SWIPE */}
      {projectView === 'carousel' && filteredProjects.length > 0 && (
        <div className="space-y-6">
          <div
            onPointerDown={handleCarouselPointerDown}
            onPointerUp={handleCarouselPointerUp}
            className="relative h-[330px] sm:h-[395px] flex items-center justify-center overflow-hidden select-none touch-pan-y"
          >
            {filteredProjects.map((project, idx) => {
              const len = filteredProjects.length;
              let offset = idx - safeCarouselIdx;
              if (offset > len / 2) offset -= len;
              if (offset < -len / 2) offset += len;
              if (Math.abs(offset) > 2) return null;

              const isCenter = offset === 0;
              const translateX = offset * 285;
              const translateZ = -Math.abs(offset) * 90;
              const rotateY = -offset * 22;
              const scale = isCenter ? 1 : Math.abs(offset) === 1 ? 0.85 : 0.7;
              const opacity = isCenter ? 1 : Math.abs(offset) === 1 ? 0.72 : 0.32;
              const src = getVisualSrc(project);
              const isCustom = Boolean(projectImages[project.id]);

              return (
                <div
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  data-cursor-label={isCenter ? 'BUKA' : 'PILIH'}
                  onClick={() => (isCenter ? onSelectProject(project) : setCarouselIdx(idx))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      isCenter ? onSelectProject(project) : setCarouselIdx(idx);
                    }
                  }}
                  style={{
                    transform: `perspective(1200px) translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 30 - Math.abs(offset) * 10,
                    transition:
                      'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                  }}
                  className={`group absolute w-[295px] sm:w-[460px] h-[240px] sm:h-[305px] rounded-2xl overflow-hidden border cursor-pointer shadow-2xl ${
                    darkMode ? 'bg-[#0e0e10] border-white/20' : 'bg-zinc-900 border-black/25'
                  }`}
                >
                  <img
                    src={src}
                    alt={project.title}
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15" />

                  <div className="relative h-full p-5 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md">
                        {project.number} • {project.year}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onResetProjectImage(project.id);
                            }}
                            title="Kembalikan visual bawaan"
                            className="p-1.5 rounded-full bg-black/60 hover:bg-white hover:text-black border border-white/20 backdrop-blur-md transition"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTriggerUpload(project.id);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 hover:bg-white hover:text-black border border-white/20 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md transition"
                        >
                          <Upload className="w-3 h-3" /> Ganti
                        </button>
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-white/70">
                          {project.category}
                        </p>
                        <h3 className="text-lg sm:text-xl font-black tracking-tight leading-snug">
                          {project.title}
                        </h3>
                      </div>
                      {isCenter && (
                        <span className="shrink-0 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Carousel Controls & Dots */}
          <div className="flex items-center justify-center gap-5 pt-1">
            <button
              type="button"
              onClick={goPrev}
              className={`p-3 rounded-full border ${borderCol} hover:scale-105 transition`}
              aria-label="Proyek Sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              {filteredProjects.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCarouselIdx(idx)}
                  aria-label={`Pilih ${p.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === safeCarouselIdx
                      ? darkMode
                        ? 'w-6 bg-white'
                        : 'w-6 bg-black'
                      : darkMode
                        ? 'w-1.5 bg-white/25 hover:bg-white/50'
                        : 'w-1.5 bg-black/20 hover:bg-black/45'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goNext}
              className={`p-3 rounded-full border ${borderCol} hover:scale-105 transition`}
              aria-label="Proyek Berikutnya"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* MODE GRID */}
      {projectView === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const src = getVisualSrc(project);
            const isCustom = Boolean(projectImages[project.id]);
            return (
              <TiltCard
                key={project.id}
                onClick={() => onSelectProject(project)}
                className={`rounded-2xl border overflow-hidden group transition-colors ${
                  darkMode ? 'bg-[#101012] border-white/15' : 'bg-white border-black/15'
                }`}
              >
                <div className="relative h-48 overflow-hidden border-b border-current/10 bg-[#0b0b0c]">
                  <img
                    src={src}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onResetProjectImage(project.id);
                        }}
                        className="p-1.5 rounded-full bg-black/75 text-white border border-white/20 backdrop-blur-md"
                        title="Reset visual bawaan"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTriggerUpload(project.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-black/75 text-white border-white/25 backdrop-blur-md"
                    >
                      <Upload className="w-3 h-3" /> Ganti
                    </button>
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <div className={`flex items-center justify-between text-[10px] font-mono uppercase tracking-widest ${mutedText}`}>
                    <span>{project.category}</span>
                    <span>{project.year}</span>
                  </div>
                  <h3 className="text-lg font-black tracking-tight flex items-center justify-between gap-2">
                    <span className="truncate">{project.title}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-50 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                  </h3>
                  <p className={`text-xs line-clamp-2 ${mutedText}`}>{project.summary}</p>
                </div>
              </TiltCard>
            );
          })}
        </div>
      )}

      {/* MODE LIST */}
      {projectView === 'list' && (
        <div className={`border-t ${borderCol}`} onMouseMove={handleListMouseMove}>
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              role="button"
              tabIndex={0}
              data-cursor-label="LIHAT"
              onClick={() => onSelectProject(project)}
              onMouseEnter={() => setHoveredProjectImg(getVisualSrc(project))}
              onMouseLeave={() => setHoveredProjectImg(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              className={`py-5 px-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer transition-all duration-300 hover:px-6 ${borderCol} ${
                darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.03]'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className={`font-mono text-xs ${mutedText}`}>{project.number}</span>
                <h3 className="text-xl font-black tracking-tight">{project.title}</h3>
              </div>
              <div className="flex items-center gap-4">
                <span className={`text-xs font-mono uppercase ${mutedText}`}>{project.category}</span>
                <span className={`text-xs font-mono ${mutedText}`}>{project.year}</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          ))}
          {hoveredProjectImg && (
            <img
              ref={listPreviewRef}
              src={hoveredProjectImg}
              alt="Preview"
              className="hidden lg:block fixed top-0 left-0 pointer-events-none z-50 w-64 h-40 object-cover rounded-xl border border-white/25 shadow-2xl bg-[#0b0b0c]"
            />
          )}
        </div>
      )}

      {/* Project Detail Modal rendered in portal above dock */}
      {selectedProject &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            data-cursor-label="TUTUP"
            onClick={() => onSelectProject(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`animate-modal-in w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
                darkMode ? 'bg-[#101012] text-white border-white/20' : 'bg-white text-black border-black/20'
              }`}
            >
              <div className="relative h-60 shrink-0 border-b border-current/15 overflow-hidden bg-[#0b0b0c]">
                <img
                  src={getVisualSrc(selectedProject)}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onSelectProject(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/75 text-white hover:bg-white hover:text-black transition"
                  aria-label="Tutup detail proyek"
                  data-cursor-label="TUTUP"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/70 text-white text-[10px] font-mono uppercase tracking-widest border border-white/15 backdrop-blur-md">
                  {selectedProject.number} • {selectedProject.year}
                </span>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto">
                <div className={`text-xs font-mono uppercase tracking-widest ${mutedText}`}>
                  {selectedProject.category} • {selectedProject.role}
                </div>
                <h3 className="text-2xl font-black tracking-tight">{selectedProject.title}</h3>
                <p className={`text-sm leading-relaxed ${mutedText}`}>{selectedProject.summary}</p>
                <ul className="space-y-2 text-xs list-disc pl-5">
                  {selectedProject.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 pt-2">
                  {selectedProject.tags.map((t) => (
                    <span
                      key={t}
                      className={`px-3 py-1 rounded-full border text-[10px] font-mono uppercase ${borderCol}`}
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {filteredProjects.length > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t border-current/10">
                    <button
                      type="button"
                      onClick={() => navigateModal(-1)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold ${borderCol} hover:opacity-75 transition`}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateModal(1)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold ${borderCol} hover:opacity-75 transition`}
                    >
                      Berikutnya <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
