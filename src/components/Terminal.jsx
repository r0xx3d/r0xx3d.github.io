import { useCallback, useEffect, useState } from 'react';
import { notes, posts } from '../content/index.js';
import useRoute from '../useRoute.js';
import Article from './Article.jsx';
import BootScreen from './BootScreen.jsx';
import EntryIndex from './EntryIndex.jsx';

const SITE = 'Toilet of Babel';

const SECTIONS = [
  {
    id: 'blog',
    title: 'Blog',
    icon: '▧',
    tagline: 'Malware development and red team write-ups',
    entries: posts,
  },
  {
    id: 'notes',
    title: 'Notes',
    icon: '▣',
    tagline: 'Field references, in the order you would reach for them',
    entries: notes,
  },
];

// The boot sequence plays once per browser session, so shared links and
// refreshes open straight away. Storage can throw when cookies are blocked.
const BOOT_KEY = 'toilet-booted';
function shouldBoot() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(BOOT_KEY);
  } catch {
    return true;
  }
}

export default function Terminal() {
  const [booting, setBooting] = useState(shouldBoot);
  const [isExpanded, setIsExpanded] = useState(() => window.innerWidth >= 768);
  const { section, slug, heading } = useRoute();

  const current = SECTIONS.find((s) => s.id === section);
  const entry = slug ? current?.entries.find((e) => e.slug === slug) : null;
  const found = current && (!slug || entry);
  const pageTitle = found ? (entry ?? current).title : 'Not found';

  useEffect(() => {
    document.title = `${pageTitle} | ${SITE}`;
  }, [pageTitle]);

  const finishBoot = useCallback(() => {
    try {
      sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      // Storage blocked: the boot sequence just plays again next time.
    }
    setBooting(false);
  }, []);

  if (booting) return <BootScreen onDone={finishBoot} />;

  return (
    <div className="flex h-dvh bg-black text-obsidian-300 font-sans text-sm selection:bg-white selection:text-black overflow-hidden scan-overlay">

      {/* ═══ LEFT BLOCK: Collapsible Obsidian Index ═══ */}
      <aside
        className={`transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] border-r border-obsidian-700 shrink-0 relative flex flex-col z-20 ${
          isExpanded ? 'w-64' : 'w-12'
        }`}
        style={{
          background: 'linear-gradient(180deg, #09090b 0%, #050506 50%, #000000 100%)',
          boxShadow: '4px 0 24px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div className="h-12 border-b border-obsidian-700 flex items-center justify-between px-3 shrink-0">
          {isExpanded && (
            <a
              href="#/blog"
              className="text-white font-bold tracking-[0.2em] text-[11px] uppercase font-mono whitespace-nowrap"
            >
              {SITE}
            </a>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-obsidian-500 hover:text-white transition-colors duration-200 focus:outline-none focus-visible:border-obsidian-400 flex items-center justify-center w-6 h-6 bg-obsidian-900 border border-obsidian-700 hover:border-obsidian-500"
            aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {isExpanded ? '«' : '»'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 flex flex-col gap-0.5 overflow-hidden">
          {SECTIONS.map((s, index) => (
            <a
              key={s.id}
              href={`#/${s.id}`}
              aria-label={s.title}
              aria-current={section === s.id ? 'page' : undefined}
              className={`w-full flex items-center px-3 py-2.5 border-l-2 ${
                section === s.id
                  ? 'border-l-obsidian-400 bg-obsidian-900/80 text-white font-medium'
                  : 'border-l-transparent text-obsidian-500 hover:bg-obsidian-900/40 hover:text-obsidian-300'
              } transition-all duration-200 uppercase tracking-wider focus:outline-none focus-visible:text-white whitespace-nowrap`}
            >
              <span className="text-[10px] font-mono mr-2.5 opacity-40 w-4 text-center">{s.icon}</span>
              {isExpanded ? (
                <span className="text-[11px] font-mono">{s.title}</span>
              ) : (
                <span className="text-[10px] font-mono opacity-50">0{index + 1}</span>
              )}
            </a>
          ))}
        </nav>

        {/* Footer */}
        {isExpanded && (
          <div className="p-3 border-t border-obsidian-700 text-[9px] text-obsidian-500 tracking-wider font-mono space-y-1 whitespace-nowrap">
            <p>STATUS: <span className="text-emerald-600">OPERATIONAL</span></p>
            <p>NODE: {section.toUpperCase()}</p>
          </div>
        )}
      </aside>

      {/* ═══ RIGHT BLOCK: Main Viewport ═══ */}
      <main className="flex-1 flex flex-col relative bg-black min-w-0">
        {/* Header Bar */}
        <header
          className="h-12 border-b border-obsidian-700 flex items-center justify-between gap-4 px-4 sm:px-6 shrink-0 z-10"
          style={{ background: 'linear-gradient(90deg, #09090b, #050506)' }}
        >
          <p className="text-white text-[11px] font-bold tracking-[0.2em] uppercase font-mono truncate">
            {[section, slug].filter(Boolean).join('/')}
          </p>
          <Clock />
        </header>

        {/* Content Area: keyed by page so each one opens at the top */}
        <div
          key={`${section}/${slug}`}
          data-scroller
          className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto custom-scrollbar"
          style={{
            background: 'radial-gradient(ellipse at top right, rgba(24, 24, 27, 0.15), #000000 60%)',
          }}
        >
          <div className="max-w-6xl mx-auto">
            {!found && <NotFound />}
            {found && !entry && (
              <EntryIndex
                section={section}
                title={current.title}
                tagline={current.tagline}
                entries={current.entries}
              />
            )}
            {entry && <Article section={section} entry={entry} heading={heading} />}
          </div>
        </div>
      </main>
    </div>
  );
}

function NotFound() {
  return (
    <p className="text-obsidian-500 text-[10px] uppercase tracking-[0.2em] font-mono text-center py-16">
      &gt; 404: flushed.{' '}
      <a href="#/blog" className="text-obsidian-300 hover:text-white underline underline-offset-4">
        Back to the blog
      </a>
    </p>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex items-center gap-4 text-[9px] text-obsidian-500 font-mono tracking-wider whitespace-nowrap">
      <span>UTC {now.toISOString().slice(11, 19)}</span>
      <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse-slow" />
    </div>
  );
}
