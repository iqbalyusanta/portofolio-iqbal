import React, { useEffect, useMemo, useState } from 'react';
import { Award, Briefcase, Compass, Search, SunMoon } from 'lucide-react';

export function CommandPalette({
  open,
  onClose,
  projects,
  certificates,
  onSelectProject,
  onToggleTheme,
  onToggleOrbit,
  darkMode,
  borderCol,
  mutedText,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const quickActions = [
      {
        id: 'act-theme',
        group: 'Aksi Cepat',
        label: darkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap',
        meta: 'Tema',
        icon: SunMoon,
        run: () => onToggleTheme(),
      },
      {
        id: 'act-orbit',
        group: 'Aksi Cepat',
        label: 'Toggle Mode Orbit Keahlian',
        meta: 'Playground',
        icon: Compass,
        run: () => {
          onToggleOrbit();
          document.getElementById('keahlian')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
      {
        id: 'act-certs',
        group: 'Navigasi',
        label: 'Lompat ke Bagian Sertifikat',
        meta: 'Section',
        icon: Award,
        run: () => document.getElementById('sertifikat')?.scrollIntoView({ behavior: 'smooth' }),
      },
    ];

    const projectItems = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Proyek',
      label: p.title,
      meta: `${p.category} • ${p.year}`,
      icon: Briefcase,
      run: () => onSelectProject(p),
    }));

    const certItems = certificates.map((c) => ({
      id: `cert-${c.id}`,
      group: 'Sertifikat',
      label: c.title,
      meta: `${c.issuer} • ${c.year}`,
      icon: Award,
      run: () => document.getElementById('sertifikat')?.scrollIntoView({ behavior: 'smooth' }),
    }));

    const all = [...quickActions, ...projectItems, ...certItems];
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, projects, certificates, darkMode, onToggleTheme, onToggleOrbit, onSelectProject]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  if (!open) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].run();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-md flex items-start justify-center pt-20 sm:pt-24 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className={`animate-modal-in w-full max-w-lg rounded-2xl border overflow-hidden shadow-2xl ${
          darkMode ? 'bg-[#101012] text-white border-white/20' : 'bg-white text-black border-black/20'
        }`}
      >
        <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${borderCol}`}>
          <Search className="w-4 h-4 opacity-50 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari proyek, sertifikat, atau aksi cepat..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className={`text-[10px] font-mono px-2 py-0.5 rounded border ${borderCol} opacity-65`}
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className={`py-8 text-center text-xs ${mutedText}`}>
              Tidak ada hasil untuk &ldquo;{query}&rdquo;.
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition ${
                    isSelected
                      ? darkMode
                        ? 'bg-white/15'
                        : 'bg-black/10'
                      : darkMode
                        ? 'hover:bg-white/10'
                        : 'hover:bg-black/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-3.5 h-3.5 opacity-60 shrink-0" />
                    <span className="font-bold truncate">{item.label}</span>
                  </div>
                  <span className={`text-[10px] font-mono uppercase shrink-0 ${mutedText}`}>
                    {item.meta}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
