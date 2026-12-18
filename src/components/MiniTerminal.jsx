import React, { useRef, useState } from 'react';
import { Terminal } from 'lucide-react';

export function MiniTerminal({
  userName,
  projects,
  certificates,
  skills,
  onToggleTheme,
  onSelectProject,
  darkMode,
}) {
  const [termInput, setTermInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [termHistory, setTermHistory] = useState([
    {
      type: 'out',
      text: 'NMIY Interactive Terminal v2.1 — ketik "help" untuk daftar perintah.',
    },
  ]);
  const outputRef = useRef(null);

  const pushOutput = (cmd, response) => {
    setTermHistory((prev) => [
      ...prev,
      { type: 'in', text: `> ${cmd}` },
      { type: 'out', text: response },
    ]);
    setTimeout(() => {
      if (outputRef.current) {
        outputRef.current.scrollTop = outputRef.current.scrollHeight;
      }
    }, 20);
  };

  const handleTermSubmit = (e) => {
    e.preventDefault();
    const raw = termInput.trim();
    if (!raw) return;

    const cmd = raw.toLowerCase();
    setCmdHistory((prev) => [raw, ...prev.slice(0, 19)]);
    setHistoryIdx(-1);

    if (cmd === 'clear') {
      setTermHistory([]);
      setTermInput('');
      return;
    }

    let response = '';
    if (cmd === 'help') {
      response =
        'Perintah: whoami | projects | open <01-09> | certs | skills | contact | theme | clear';
    } else if (cmd === 'whoami') {
      response = `${userName}\nPendidik Informatika (UMS), Web/AI/IoT Developer, & Delegasi SEA Teacher Batch 11.`;
    } else if (cmd === 'projects') {
      response = projects.map((p) => `${p.number}. ${p.title} (${p.category})`).join('\n');
    } else if (cmd.startsWith('open ')) {
      const target = cmd.replace('open ', '').trim();
      const found = projects.find(
        (p) =>
          p.number === target ||
          String(p.id) === target ||
          p.title.toLowerCase().includes(target)
      );
      if (found) {
        onSelectProject(found);
        response = `Membuka detail proyek: ${found.title}...`;
      } else {
        response = `Proyek "${target}" tidak ditemukan. Coba "open 01" atau "projects".`;
      }
    } else if (cmd === 'certs') {
      response = certificates
        .map((c) => `• ${c.title} — ${c.issuer} (${c.issuedDate})`)
        .join('\n');
    } else if (cmd === 'skills') {
      response = skills.map((s) => s.name).join(' • ');
    } else if (cmd === 'contact') {
      response = 'Email: iqbal.yusanta@example.com — gunakan tombol "Salin Email" di footer.';
    } else if (cmd === 'theme') {
      onToggleTheme();
      response = 'Tema monokrom berhasil dialihkan.';
    } else {
      response = `Perintah "${raw}" tidak dikenali. Ketik "help" untuk bantuan.`;
    }

    pushOutput(raw, response);
    setTermInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const nextIdx = Math.min(cmdHistory.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setTermInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setTermInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setTermInput(cmdHistory[nextIdx]);
      }
    }
  };

  return (
    <section className="relative z-10 max-w-4xl mx-auto px-5 py-12">
      <div
        className={`rounded-2xl border overflow-hidden shadow-2xl ${
          darkMode
            ? 'bg-[#0a0a0c] border-white/20 text-white'
            : 'bg-[#111113] text-white border-black/30'
        }`}
      >
        <div className="px-4 py-2.5 border-b border-white/15 flex items-center justify-between text-xs font-mono text-white/70">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5" />
            <span>iqbal@portfolio:~$</span>
          </div>
          <div className="flex items-center gap-1.5">
            {['whoami', 'projects', 'certs', 'theme'].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setTermInput(quick)}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] transition"
              >
                {quick}
              </button>
            ))}
          </div>
        </div>
        <div
          ref={outputRef}
          className="p-4 font-mono text-xs space-y-2 max-h-56 overflow-y-auto whitespace-pre-wrap leading-relaxed"
        >
          {termHistory.map((h, i) => (
            <div key={i} className={h.type === 'in' ? 'text-white font-bold' : 'text-white/70'}>
              {h.text}
            </div>
          ))}
        </div>
        <form onSubmit={handleTermSubmit} className="flex items-center border-t border-white/15 px-4 py-3">
          <span className="font-mono text-xs text-white/50 mr-2">&gt;</span>
          <input
            value={termInput}
            onChange={(e) => setTermInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Ketik "help", "certs", "open 01", "skills", "theme"...'
            className="w-full bg-transparent font-mono text-xs text-white focus:outline-none placeholder:text-white/30"
          />
        </form>
      </div>
    </section>
  );
}
