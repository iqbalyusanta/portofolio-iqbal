import React, { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  GraduationCap,
  Home,
  Layers,
  Moon,
  Search,
  Send,
  Sun,
} from 'lucide-react';

const DOCK_ITEMS = [
  { id: 'beranda', label: 'Beranda', href: '#beranda', icon: Home },
  { id: 'karya', label: 'Karya', href: '#karya', icon: Briefcase },
  { id: 'sertifikat', label: 'Sertifikat', href: '#sertifikat', icon: Award },
  { id: 'keahlian', label: 'Keahlian', href: '#keahlian', icon: Layers },
  { id: 'pengalaman', label: 'Pengalaman', href: '#pengalaman', icon: GraduationCap },
  { id: 'kontak', label: 'Kontak', href: '#kontak', icon: Send },
];

export function FloatingDock({ darkMode, onToggleTheme, onOpenPalette }) {
  const [activeId, setActiveId] = useState('beranda');

  useEffect(() => {
    const sections = DOCK_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50" aria-label="Navigasi cepat">
      <div
        className={`flex items-center gap-1 px-2.5 py-2 rounded-full border backdrop-blur-xl shadow-2xl transition-colors duration-300 ${
          darkMode
            ? 'bg-[#121214]/85 border-white/20 text-white'
            : 'bg-white/85 border-black/15 text-[#080808]'
        }`}
      >
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              aria-label={item.label}
              className={`group relative p-2.5 rounded-full transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-110 ${
                isActive
                  ? darkMode
                    ? 'bg-white text-[#080808]'
                    : 'bg-[#080808] text-white'
                  : darkMode
                    ? 'hover:bg-white/15'
                    : 'hover:bg-black/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span
                className={`pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-lg transition-all duration-200 ${
                  darkMode ? 'bg-white text-[#080808]' : 'bg-[#080808] text-white'
                }`}
              >
                {item.label}
              </span>
            </a>
          );
        })}

        <div className={`w-[1px] h-5 mx-1 ${darkMode ? 'bg-white/20' : 'bg-black/15'}`} />

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Command Palette (Ctrl+K)"
          className={`group relative p-2.5 rounded-full transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-110 ${
            darkMode ? 'hover:bg-white/15' : 'hover:bg-black/10'
          }`}
        >
          <Search className="w-4 h-4" />
          <span
            className={`pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-lg transition-all duration-200 ${
              darkMode ? 'bg-white text-[#080808]' : 'bg-[#080808] text-white'
            }`}
          >
            Cari (Ctrl+K)
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={darkMode ? 'Mode Terang' : 'Mode Gelap'}
          className={`group relative p-2.5 rounded-full transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-110 ${
            darkMode ? 'hover:bg-white/15' : 'hover:bg-black/10'
          }`}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span
            className={`pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-lg transition-all duration-200 ${
              darkMode ? 'bg-white text-[#080808]' : 'bg-[#080808] text-white'
            }`}
          >
            {darkMode ? 'Mode Terang' : 'Mode Gelap'}
          </span>
        </button>
      </div>
    </nav>
  );
}
