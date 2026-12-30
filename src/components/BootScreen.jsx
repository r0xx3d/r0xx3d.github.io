import { useEffect, useState } from 'react';

const LINES = [
  { tag: '[INIT]', text: 'TOILET OF BABEL SECURE BOOT v1', at: 0 },
  { tag: '[SYNC]', text: 'Flushing telemetry...', at: 300 },
  { tag: '[LOAD]', text: 'Mapping notes into memory...', at: 700 },
  { tag: '[EXEC]', text: 'Resuming suspended thread...', at: 1100 },
];
const READY_AT = 1500;
const DONE_AT = 1900;

export default function BootScreen({ onDone }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timers = [...LINES.map((l) => l.at), READY_AT].map((at) =>
      setTimeout(() => setElapsed(at), at),
    );
    timers.push(setTimeout(onDone, DONE_AT));
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const visible = (at) =>
    `transition-opacity duration-300 ${elapsed >= at ? 'opacity-100' : 'opacity-0'}`;

  return (
    <div className="h-dvh bg-black text-obsidian-200 font-mono flex flex-col items-center justify-center scan-overlay">
      <div className="space-y-2 text-xs tracking-wider uppercase px-6">
        {LINES.map((line) => (
          <p key={line.tag} className={visible(line.at)}>
            <span className="text-obsidian-500">{line.tag}</span> {line.text}
          </p>
        ))}
        <p className={visible(READY_AT)}>
          <span className="text-obsidian-400 boot-cursor">READY_</span>
        </p>
      </div>
    </div>
  );
}
