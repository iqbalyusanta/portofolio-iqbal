import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Award,
  Check,
  Copy,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
} from 'lucide-react';
import {
  CERTIFICATES_DATA,
  EDUCATION_DATA,
  EXPERIENCE_ACCORDION,
  INITIAL_SKILLS,
  PROJECTS_DATA,
  PROJECT_FILTERS,
  SKILL_CATEGORIES,
} from './data/portfolioData';
import { ConstellationCanvas, CustomCursor } from './components/CanvasEffects';
import { Reveal, ScrambleText } from './components/TextAndReveal';
import { HeroLanyard } from './components/HeroLanyard';
import { ProjectsSection } from './components/ProjectsSection';
import { CertificatesSection } from './components/CertificatesSection';
import { SkillsPlayground } from './components/SkillsPlayground';
import { FloatingDock } from './components/FloatingDock';
import { CommandPalette } from './components/CommandPalette';
import { MiniTerminal } from './components/MiniTerminal';
import { FluxLines } from './components/FluxLines';
import PillNav from './components/reactbits/PillNav';
import TechText from './components/reactbits/TechText';
import PatternWaves from './components/reactbits/PatternWaves';
import PixelTrail from './components/PixelTrail';
import { recordVisit } from './utils/visitTelemetry';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);

  // Capture aggregate traffic source (UTM/referrer); no visitor identity is collected.
  useEffect(() => { recordVisit(); }, []);
  const [userName] = useState('Nur Muhammad Iqbal Yusanta');

  // Preloader split-curtain slide
  const [preloaderPct, setPreloaderPct] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);

  // Live clock
  const [timeWIB, setTimeWIB] = useState('');

  // High-frequency DOM refs (avoid React re-renders on scroll/mousemove)
  const progressBarRef = useRef(null);
  const coordsTextRef = useRef(null);
  const scrollPctTextRef = useRef(null);

  // Photo state
  const [profilePhoto, setProfilePhoto] = useState(() => {
    try {
      return localStorage.getItem('nmiy_profile_photo') || null;
    } catch {
      return null;
    }
  });
  const photoInputRef = useRef(null);
  const displayedProfilePhoto = profilePhoto || '/images/profile.jpg';

  // Projects state & custom upload overrides
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectImages, setProjectImages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nmiy_project_images') || '{}');
    } catch {
      return {};
    }
  });
  const projectFileInputRef = useRef(null);
  const [uploadingProjectId, setUploadingProjectId] = useState(null);

  // Certificates custom upload overrides
  const [certImages, setCertImages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nmiy_cert_images') || '{}');
    } catch {
      return {};
    }
  });
  const certFileInputRef = useRef(null);
  const [uploadingCertId, setUploadingCertId] = useState(null);

  // Skills & UI states
  const [isOrbitMode, setIsOrbitMode] = useState(false);
  const [openExpId, setOpenExpId] = useState('exp1');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Snappy preloader curtain
  useEffect(() => {
    const timer = setInterval(() => {
      setPreloaderPct((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => setPreloaderDone(true), 180);
          return 100;
        }
        return Math.min(100, prev + 8);
      });
    }, 24);
    return () => clearInterval(timer);
  }, []);

  // Scroll progress, live pointer coordinates, keyboard shortcuts, and WIB clock
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0;
      if (progressBarRef.current) progressBarRef.current.style.width = `${pct}%`;
      if (scrollPctTextRef.current) scrollPctTextRef.current.textContent = `${pct}%`;
    };

    const onMove = (e) => {
      if (coordsTextRef.current) {
        coordsTextRef.current.textContent = `X:${e.clientX} Y:${e.clientY}`;
      }
    };

    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setSelectedProject(null);
      }
    };

    const updateClock = () => {
      setTimeWIB(
        `${new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })} WIB`
      );
    };
    updateClock();
    onScroll();

    const clockId = setInterval(updateClock, 1000);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('keydown', onKey);

    return () => {
      clearInterval(clockId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Upload handlers
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfilePhoto(reader.result);
      try {
        localStorage.setItem('nmiy_profile_photo', reader.result);
      } catch {
        // Ignore storage quota errors
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetPhoto = () => {
    setProfilePhoto(null);
    try {
      localStorage.removeItem('nmiy_profile_photo');
    } catch {
      // Ignore storage errors
    }
  };

  const triggerProjectUpload = (projectId) => {
    setUploadingProjectId(projectId);
    projectFileInputRef.current?.click();
  };

  const handleProjectImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingProjectId) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProjectImages((prev) => {
        const next = { ...prev, [uploadingProjectId]: reader.result };
        try {
          localStorage.setItem('nmiy_project_images', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const resetProjectImage = (projectId) => {
    setProjectImages((prev) => {
      const next = { ...prev };
      delete next[projectId];
      try {
        localStorage.setItem('nmiy_project_images', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const triggerCertUpload = (certId) => {
    setUploadingCertId(certId);
    certFileInputRef.current?.click();
  };

  const handleCertImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingCertId) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCertImages((prev) => {
        const next = { ...prev, [uploadingCertId]: reader.result };
        try {
          localStorage.setItem('nmiy_cert_images', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const resetCertImage = (certId) => {
    setCertImages((prev) => {
      const next = { ...prev };
      delete next[certId];
      try {
        localStorage.setItem('nmiy_cert_images', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('iqbalyusanta9@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const bg = darkMode ? 'bg-[#08080a] text-white' : 'bg-[#f6f6f3] text-[#08080a]';
  const borderCol = darkMode ? 'border-white/15' : 'border-black/15';
  const mutedText = darkMode ? 'text-white/60' : 'text-black/60';

  return (
    <div
      className={`min-h-screen relative overflow-x-clip transition-colors duration-500 font-sans ${
        darkMode ? 'selection:bg-white selection:text-black' : 'selection:bg-black selection:text-white'
      } ${bg}`}
    >
      {/* Hidden File Inputs */}
      <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
      <input ref={projectFileInputRef} type="file" accept="image/*" className="hidden" onChange={handleProjectImageUpload} />
      <input ref={certFileInputRef} type="file" accept="image/*" className="hidden" onChange={handleCertImageUpload} />

      {/* Smooth Slide-Up Preloader Curtain */}
      <div
        aria-hidden={preloaderDone}
        style={{
          transform: preloaderDone ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
          transition: 'transform 0.72s cubic-bezier(0.76, 0, 0.24, 1)',
        }}
        className={`fixed inset-0 z-[100] bg-[#08080a] text-white flex flex-col items-center justify-center ${
          preloaderDone ? 'pointer-events-none' : ''
        }`}
      >
        <div className="text-6xl md:text-8xl font-black tracking-tighter mb-3">NMIY</div>
        <div className="text-xs font-mono tracking-[0.35em] opacity-75">
          {String(preloaderPct).padStart(2, '0')}%
        </div>
        <div className="w-48 h-[1.5px] bg-white/15 mt-4 overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-75"
            style={{ width: `${preloaderPct}%` }}
          />
        </div>
      </div>

      {/* Visual Overlays */}
      <CustomCursor darkMode={darkMode} />
      <PixelTrail gridSize={50} trailSize={0.14} maxAge={500} interpolate={5} color="#A855F7" shape="square" gap={0.08} decay="fade" glow={0.45} clickBurst={false} trailColor="#A855F7" />
      <ConstellationCanvas darkMode={darkMode} />

      {/* Top Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-transparent pointer-events-none">
        <div
          ref={progressBarRef}
          className={`h-full transition-colors duration-300 ${darkMode ? 'bg-white' : 'bg-black'}`}
          style={{ width: '0%' }}
        />
      </div>

      {/* Live Coordinates & Scroll % */}
      <div
        className={`hidden lg:flex fixed bottom-6 left-6 z-40 items-center gap-2.5 text-[10px] font-mono uppercase tracking-widest pointer-events-none ${mutedText}`}
      >
        <span ref={coordsTextRef}>X:0 Y:0</span>
        <span>•</span>
        <span ref={scrollPctTextRef}>0%</span>
      </div>

      {/* Architectural Hairline Grid */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.045]"
        style={{
          backgroundImage: `linear-gradient(to right, ${darkMode ? '#fff' : '#000'} 1px, transparent 1px), linear-gradient(to bottom, ${darkMode ? '#fff' : '#000'} 1px, transparent 1px)`,
          backgroundSize: '88px 88px',
        }}
      />

      {/* Sticky Monochrome Header */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300 ${borderCol} ${
          darkMode ? 'bg-[#08080a]/75' : 'bg-[#f6f6f3]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#beranda" className="font-display font-bold tracking-tighter text-lg">
            NMIY<span className="opacity-35">.</span>
          </a>
          <div className="hidden md:block flex-1 max-w-[620px] mx-6">
            <PillNav
              logo="/images/logo.svg"
              logoAlt="NMIY"
              logoHref="#beranda"
              items={[
                { label: 'Beranda', href: '#beranda' },
                { label: 'Karya', href: '#karya' },
                { label: 'Sertifikat', href: '#sertifikat' },
                { label: 'Keahlian', href: '#keahlian' },
                { label: 'Pengalaman', href: '#pengalaman' },
              ]}
              theme={darkMode ? 'dark' : 'light'}
              itemStyle="pill"
              hoverEffect="fill"
              indicator="dot"
              layout="split"
              surface="glass"
              size="sm"
              bounce={0.3}
              stretch={0.5}
              collapse="auto"
              intro
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${borderCol} hover:opacity-75 transition`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="font-mono text-[10px]">Ctrl+K</span>
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className={`p-2 rounded-full border ${borderCol} hover:opacity-75 transition`}
              aria-label="Ganti Tema"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* --- SECTION 1: HERO + SPRING LANYARD ID CARD --- */}
      <section
        id="beranda"
        className="relative z-10 max-w-7xl mx-auto px-5 pt-14 pb-24 min-h-[88vh] flex items-center"
      >
        {/* Flowing luminous lines behind the hero content */}
        <div className="absolute inset-0 -z-0 overflow-hidden pointer-events-none opacity-80">
          <PatternWaves preset="silk" color={darkMode ? "#ffffff" : "#111111"} backgroundColor={darkMode ? "#08080a" : "#f6f6f3"} opacity={0.24} speed={0.55} scale={1.15} interactive cursorSize={180} cursorStrength={0.7} className="absolute inset-0" />
          <FluxLines darkMode={darkMode} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#08080a]/50" />
        </div>
        {/* Giant Architectural Outline Watermark */}
        <div
          className="pointer-events-none select-none absolute inset-x-0 top-10 text-center font-display font-bold text-[15vw] leading-none tracking-tighter opacity-[0.05] whitespace-nowrap"
          style={{ WebkitTextStroke: `1.5px ${darkMode ? '#fff' : '#000'}`, color: 'transparent' }}
        >
          INFORMATIKA
        </div>

        <div className="relative w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono ${borderCol}`}
            >
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              <span>AVAILABLE FOR COLLABORATION • {timeWIB}</span>
            </div>

            <div className="w-full max-w-[780px] h-[150px] sm:h-[175px] md:h-[190px] relative -ml-2">
              <TechText
                text={userName}
                fontWeight={700}
                fontSize={76}
                reveal="letter"
                dashLength={4}
                dashGap={2}
                specks={18}
                intro="none"
                introDuration={2}
                clickKick
                guides={false}
                fontFamily=""
                letterSpacing={-0.055}
                accentColor="currentColor"
                reach={210}
                softness={0.72}
                lineStyle="dashed"
                strokeWidth={1.5}
                speed={1}
                bounce={0.42}
                selection
                labels={false}
                color="currentColor"
                align="left"
                draggable
                sweep
                style={{ width: '100%', height: '100%' }}
              />
            </div>

            <p className={`text-base md:text-lg max-w-xl leading-relaxed ${mutedText}`}>
              Pendidik Informatika (S.Pd.), Pengembang Web, AI &amp; IoT Robotics, serta Desainer Digital. Memiliki kemampuan teknis di bidang informatika, mulai dari pemrograman, pengembangan perangkat lunak, sistem cerdas, integrasi IoT, pengolahan data, hingga pemetaan digital. Menggabungkan logika komputasional dan pendekatan kreatif untuk membangun solusi teknologi yang fungsional, terstruktur, dan berdampak.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#karya"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-transform hover:scale-105 ${
                  darkMode ? 'bg-white text-[#08080a]' : 'bg-[#08080a] text-white'
                }`}
              >
                Lihat Karya <ArrowDown className="w-4 h-4" />
              </a>
              <a
                href="#sertifikat"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full border font-bold text-xs uppercase tracking-widest transition-transform hover:scale-105 ${borderCol}`}
              >
                Credentials <Award className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right: Spring Physics Lanyard */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <HeroLanyard
              darkMode={darkMode}
              borderCol={borderCol}
              mutedText={mutedText}
              profilePhoto={displayedProfilePhoto}
              onUploadPhoto={() => photoInputRef.current?.click()}
              onResetPhoto={handleResetPhoto}
              userName={userName}
            />
          </div>
        </div>
      </section>

      {/* Seamless Infinite Marquee */}
      <div className={`marquee-wrapper border-y py-4 overflow-hidden select-none ${borderCol}`}>
        <div className="animate-marquee font-display font-bold text-xs sm:text-sm uppercase tracking-[0.28em] opacity-60">
          {[...INITIAL_SKILLS, ...INITIAL_SKILLS].map((s, idx) => (
            <span key={idx} className="mx-5 whitespace-nowrap">
              {s.name} <span className="ml-5 opacity-40">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* --- SECTION 2: KARYA YANG BICARA --- */}
      <ProjectsSection
        projects={PROJECTS_DATA}
        filters={PROJECT_FILTERS}
        projectImages={projectImages}
        onTriggerUpload={triggerProjectUpload}
        onResetProjectImage={resetProjectImage}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        darkMode={darkMode}
        borderCol={borderCol}
        mutedText={mutedText}
      />

      {/* --- SECTION 3: CREDENTIALS (6 SERTIFIKAT RESMI) --- */}
      <CertificatesSection
        certificates={CERTIFICATES_DATA}
        certImages={certImages}
        onTriggerUpload={triggerCertUpload}
        onResetCertImage={resetCertImage}
        darkMode={darkMode}
        borderCol={borderCol}
        mutedText={mutedText}
      />

      {/* --- SECTION 4: INTERACTIVE SKILLS PLAYGROUND (21 KEAHLIAN) --- */}
      <SkillsPlayground
        skills={INITIAL_SKILLS}
        categories={SKILL_CATEGORIES}
        projects={PROJECTS_DATA}
        onSelectProject={setSelectedProject}
        isOrbitMode={isOrbitMode}
        setIsOrbitMode={setIsOrbitMode}
        darkMode={darkMode}
        borderCol={borderCol}
        mutedText={mutedText}
      />

      {/* --- SECTION 5: PENGALAMAN & PENDIDIKAN --- */}
      <section id="pengalaman" className="relative z-10 max-w-7xl mx-auto px-5 py-20 space-y-12">
        <Reveal>
          <p className={`text-xs font-mono uppercase tracking-[0.25em] mb-2 ${mutedText}`}>
            04 / Experience &amp; Education
          </p>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">
            Terus Bergerak, Terus <span className="font-serif italic font-normal">Berkarya.</span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            {EDUCATION_DATA.map((edu, idx) => (
              <Reveal key={idx} delay={idx * 90}>
                <div
                  className={`p-6 rounded-2xl border transition-colors ${borderCol} ${
                    darkMode ? 'bg-[#101012]' : 'bg-white'
                  }`}
                >
                  <span className={`text-[10px] font-mono uppercase tracking-widest ${mutedText}`}>
                    {edu.year}
                  </span>
                  <h3 className="text-lg font-black mt-1">{edu.title}</h3>
                  <p className="text-xs font-semibold opacity-80 mt-0.5">{edu.place}</p>
                  <p className={`text-xs mt-3 leading-relaxed ${mutedText}`}>{edu.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="lg:col-span-7 space-y-3">
            {EXPERIENCE_ACCORDION.map((exp, idx) => {
              const isOpen = openExpId === exp.id;
              return (
                <Reveal key={exp.id} delay={idx * 70}>
                  <div
                    className={`rounded-2xl border overflow-hidden transition-colors ${borderCol} ${
                      darkMode ? 'bg-[#101012]' : 'bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenExpId(isOpen ? null : exp.id)}
                      className="w-full p-6 flex items-center justify-between gap-4 text-left hover:opacity-85 transition"
                      aria-expanded={isOpen}
                    >
                      <div>
                        <span className={`text-[10px] font-mono uppercase tracking-widest ${mutedText}`}>
                          {exp.year} • {exp.org}
                        </span>
                        <h3 className="text-lg font-black mt-0.5">{exp.role}</h3>
                      </div>
                      <Plus
                        className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </button>

                    {/* Smooth CSS Grid Height Accordion */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className={`px-6 pb-6 text-sm space-y-3 border-t pt-4 ${borderCol} ${mutedText}`}>
                          <p>{exp.summary}</p>
                          <ul className="space-y-1.5 list-disc pl-5 text-xs">
                            {exp.points.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* --- SECTION 6: MINI TERMINAL INTERAKTIF --- */}
      <MiniTerminal
        userName={userName}
        projects={PROJECTS_DATA}
        certificates={CERTIFICATES_DATA}
        skills={INITIAL_SKILLS}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onSelectProject={setSelectedProject}
        darkMode={darkMode}
      />

      {/* --- FOOTER / KONTAK --- */}
      <footer id="kontak" className={`relative z-10 border-t mt-16 pb-28 ${borderCol}`}>
        <div className="max-w-7xl mx-auto px-5 py-16 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <p className={`text-xs font-mono uppercase tracking-[0.25em] mb-2 ${mutedText}`}>
              Let&apos;s Work Together
            </p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.05]">
              Bangun Sesuatu
              <br />
              Yang <span className="font-serif italic font-normal">Bermakna.</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="mailto:iqbalyusanta9@gmail.com"
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-transform hover:scale-105 ${
                darkMode ? 'bg-white text-black' : 'bg-black text-white'
              }`}
              data-cursor-label="EMAIL"
            >
              iqbalyusanta9@gmail.com
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border font-bold text-xs uppercase tracking-widest transition-transform hover:scale-105 ${borderCol}`}
              data-cursor-label="SALIN"
            >
              {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedEmail ? 'Email Disalin!' : 'Salin Email'}
            </button>
          </div>
        </div>
        <div
          className={`max-w-7xl mx-auto px-5 pt-6 border-t text-xs font-mono flex flex-col sm:flex-row justify-between gap-2 ${borderCol} ${mutedText}`}
        >
          <span>© 2026 {userName}</span>
          <span>Dibangun dengan React.js &amp; Tailwind CSS</span>
        </div>
      </footer>

      {/* Command Palette (Ctrl+K) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={PROJECTS_DATA}
        certificates={CERTIFICATES_DATA}
        onSelectProject={setSelectedProject}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onToggleOrbit={() => setIsOrbitMode((v) => !v)}
        darkMode={darkMode}
        borderCol={borderCol}
        mutedText={mutedText}
      />

      {/* Floating Dock */}
      <FloatingDock
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onOpenPalette={() => setPaletteOpen(true)}
      />
    </div>
  );
}
