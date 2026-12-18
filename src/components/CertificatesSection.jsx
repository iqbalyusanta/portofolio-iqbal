import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Upload,
  X,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { Reveal } from './TextAndReveal';
import FlexCarousel from './reactbits/FlexCarousel';

/**
 * Monochrome architectural specimen preview tailored to each real certificate's layout.
 */
function CertificateSpecimen({ cert, darkMode, customImage }) {
  if (customImage) {
    return (
      <img
        src={customImage}
        alt={cert.title}
        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-500"
      />
    );
  }

  const isDicoding = cert.issuer.includes('Dicoding');
  const isSeameo = cert.issuer.includes('SEAMEO');

  return (
    <div
      className={`relative w-full h-full p-4 flex flex-col justify-between overflow-hidden select-none transition-colors ${
        darkMode ? 'bg-[#141416] text-white' : 'bg-[#fafaf8] text-[#09090b]'
      }`}
    >
      {/* Subtle architectural micro-pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${darkMode ? '#fff' : '#000'} 0.8px, transparent 0.8px)`,
          backgroundSize: '14px 14px',
        }}
      />

      {/* Authentic frame accents per issuer */}
      {isSeameo && (
        <>
          <div className="absolute inset-2 border border-current/25 rounded-lg pointer-events-none" />
          <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full border border-current/15 pointer-events-none" />
          <div className="absolute -left-6 -bottom-6 w-20 h-20 rounded-full border border-current/15 pointer-events-none" />
        </>
      )}

      {isDicoding && (
        <div
          className={`absolute top-0 right-5 w-11 h-20 flex flex-col items-center justify-end pb-2.5 text-[7px] font-mono font-bold tracking-widest uppercase shadow-md ${
            darkMode ? 'bg-white text-black' : 'bg-[#09090b] text-white'
          }`}
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)' }}
        >
          <span>VERIFIED</span>
        </div>
      )}

      {!isSeameo && !isDicoding && (
        <div className="absolute top-0 inset-x-0 h-1 bg-current/35" />
      )}

      {/* Top row: Issuer & year */}
      <div className="relative z-10 flex items-center justify-between gap-2 pr-12">
        <span className="text-[9px] font-mono uppercase tracking-[0.2em] opacity-65 truncate">
          {cert.issuer}
        </span>
        {!isDicoding && (
          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full border border-current/20 opacity-75 shrink-0">
            {cert.year}
          </span>
        )}
      </div>

      {/* Center: Recipient & Certificate Title */}
      <div className="relative z-10 my-auto py-1 space-y-1">
        <p className="text-[9px] font-mono uppercase tracking-widest opacity-50">
          {cert.accentLabel}
        </p>
        <p className="text-sm font-black tracking-tight leading-snug line-clamp-2">
          {cert.title}
        </p>
        <p className="text-[10px] font-serif italic opacity-75">
          Nur Muhammad Iqbal Yusanta
        </p>
      </div>

      {/* Bottom row: Serial / Code & Seal */}
      <div className="relative z-10 flex items-center justify-between pt-2 border-t border-current/15 text-[9px] font-mono opacity-70">
        <span className="truncate max-w-[190px]">{cert.code}</span>
        <span className="inline-flex items-center gap-1 shrink-0">
          <ShieldCheck className="w-3 h-3" /> {cert.issuedDate}
        </span>
      </div>
    </div>
  );
}

export function CertificatesSection({
  certificates,
  certImages,
  onTriggerUpload,
  onResetCertImage,
  darkMode,
  borderCol,
  mutedText,
}) {
  const scrollRef = useRef(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [isDraggingTrack, setIsDraggingTrack] = useState(false);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  useEffect(() => {
    if (!selectedCert) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCert]);

  const onTrackMouseDown = (e) => {
    if (!scrollRef.current) return;
    dragState.current = {
      active: true,
      startX: e.pageX - scrollRef.current.offsetLeft,
      scrollLeft: scrollRef.current.scrollLeft,
      moved: false,
    };
    setIsDraggingTrack(true);
  };

  const onTrackMouseMove = (e) => {
    if (!dragState.current.active || !scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 6) dragState.current.moved = true;
    scrollRef.current.scrollLeft = dragState.current.scrollLeft - walk * 1.15;
  };

  const onTrackMouseUp = () => {
    dragState.current.active = false;
    setIsDraggingTrack(false);
  };

  return (
    <section id="sertifikat" className="relative z-10 max-w-7xl mx-auto px-5 py-20 space-y-8">
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className={`text-xs font-mono uppercase tracking-[0.25em] mb-2 ${mutedText}`}>
              02 / Credentials &amp; Certifications
            </p>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight">
              Sertifikat <span className="font-serif italic font-normal">&amp;</span> Lisensi.
            </h2>
            <p className={`text-xs mt-2 ${mutedText}`}>
              6 sertifikat terverifikasi dari SEAMEO, Dicoding Indonesia, Cisco Networking Academy &amp; UMS. Klik kartu untuk detail lengkap.
            </p>
          </div>
          <p className={`text-[10px] font-mono uppercase tracking-widest ${mutedText}`}>Interactive certificate gallery</p>
        </div>
      </Reveal>

      {/* Interactive liquid carousel using the real certificate artwork */}
      <div className="relative w-full h-[390px] sm:h-[470px] overflow-hidden">
        <FlexCarousel
          items={certificates.map((cert) => ({
            id: cert.id,
            src: certImages[cert.id] || cert.image,
            alt: `${cert.title} — ${cert.issuer}`,
            title: cert.title,
            subtitle: `${cert.issuer} • ${cert.year}`,
          }))}
          preset="liquid"
          intro="rise"
          cardHeight={0.68}
          gap={14}
          squeeze={0.2}
          focusOnClick
          captions
          fit="natural"
          radius={0.02}
          lensWidth={0.74}
          lensHeight={1.18}
          tilt={62}
          roundness={1}
          bend={0.34}
          reach={0.38}
          curl="twist"
          dispersion={0.45}
          liquid={0}
          followCursor={false}
          autoplay={false}
          interval={4}
          captureWheel
          onSelect={(_index, item) => {
            const cert = certificates.find((entry) => entry.id === item?.id);
            if (cert) setSelectedCert(cert);
          }}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      <p className={`text-center text-[10px] font-mono uppercase tracking-[0.2em] ${mutedText}`}>
        Geser untuk menjelajahi sertifikat • Klik kartu untuk melihat detail
      </p>

      {/* Certificate Detail Modal rendered in portal above dock */}
      {selectedCert &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedCert(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`animate-modal-in w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden shadow-2xl ${
                darkMode ? 'bg-[#101012] text-white border-white/20' : 'bg-white text-black border-black/20'
              }`}
            >
              {/* Enlarged Certificate Specimen */}
              <div className="relative h-56 shrink-0 border-b border-current/15 overflow-hidden">
                <CertificateSpecimen
                  cert={selectedCert}
                  darkMode={darkMode}
                  customImage={certImages[selectedCert.id]}
                />
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="absolute top-4 right-4 z-30 p-2 rounded-full bg-black/75 text-white hover:bg-white hover:text-black transition"
                  aria-label="Tutup modal sertifikat"
                  data-cursor-label="TUTUP"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Verified Details */}
              <div className="p-6 space-y-5 overflow-y-auto">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className={`text-[10px] font-mono uppercase tracking-[0.2em] ${mutedText}`}>
                      {selectedCert.issuer} • {selectedCert.partner}
                    </p>
                    <h3 className="text-2xl font-black tracking-tight mt-1">{selectedCert.title}</h3>
                    <p className={`text-xs mt-1 ${mutedText}`}>{selectedCert.subtitle}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-wider ${borderCol}`}
                  >
                    {selectedCert.issuedDate}
                  </span>
                </div>

                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl border ${borderCol} text-xs`}>
                  <div>
                    <span className={`block text-[10px] font-mono uppercase ${mutedText}`}>Penerima</span>
                    <span className="font-bold">Nur Muhammad Iqbal Yusanta</span>
                  </div>
                  <div>
                    <span className={`block text-[10px] font-mono uppercase ${mutedText}`}>Masa Berlaku</span>
                    <span className="font-bold">{selectedCert.validUntil}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className={`block text-[10px] font-mono uppercase ${mutedText}`}>Nomor / ID Kredensial</span>
                    <span className="font-mono text-[11px] break-all">{selectedCert.serialNumber}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className={`block text-[10px] font-mono uppercase ${mutedText}`}>Ditandatangani Oleh</span>
                    <span className="font-medium">{selectedCert.signatory}</span>
                  </div>
                </div>

                <div>
                  <p className={`text-[10px] font-mono uppercase tracking-widest mb-2.5 ${mutedText}`}>
                    Kompetensi &amp; Materi Tercakup
                  </p>
                  <ul className="space-y-2 text-xs">
                    {selectedCert.competencies.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-75" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-current/10">
                  <button
                    type="button"
                    onClick={() => onTriggerUpload(selectedCert.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider ${borderCol} hover:opacity-80 transition`}
                  >
                    <Upload className="w-3.5 h-3.5" /> Unggah Scan Asli
                  </button>
                  {selectedCert.verifyUrl && (
                    <a
                      href={selectedCert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition hover:scale-105 ${
                        darkMode ? 'bg-white text-black' : 'bg-black text-white'
                      }`}
                    >
                      Verifikasi Resmi <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
