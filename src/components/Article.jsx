import { memo, useEffect, useRef, useState } from 'react';
import { formatDate } from '../format.js';
import { Tags } from './EntryIndex.jsx';

export default function Article({ section, entry, heading }) {
  const bodyRef = useRef(null);
  const [active, setActive] = useState('');
  const path = `#/${section}/${entry.slug}`;

  const scrollTo = (id) =>
    bodyRef.current?.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView();

  useEffect(() => {
    if (heading) scrollTo(heading);
  }, [heading]);

  // Track which heading is being read, to highlight it in the contents.
  useEffect(() => {
    const scroller = bodyRef.current.closest('[data-scroller]');
    const headings = [...bodyRef.current.querySelectorAll('h2, h3')];
    const update = () => {
      const top = scroller.getBoundingClientRect().top + 80;
      const current = headings.findLast((h) => h.getBoundingClientRect().top <= top);
      setActive(current?.id ?? '');
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    return () => scroller.removeEventListener('scroll', update);
  }, [entry]);

  return (
    <div className="animate-fade-in">
      <a
        href={`#/${section}`}
        className="text-[10px] uppercase tracking-[0.2em] font-mono text-obsidian-500 hover:text-white transition-colors"
      >
        ← {section}
      </a>

      <header className="border-b border-obsidian-700 pb-5 mt-4 mb-6">
        <h1 className="text-2xl font-semibold text-white tracking-tight font-sans">{entry.title}</h1>
        {entry.date && (
          <p className="text-obsidian-500 text-[10px] uppercase tracking-[0.2em] font-mono mt-2">
            {formatDate(entry.date)}
          </p>
        )}
        <Tags tags={entry.tags} />
      </header>

      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-10">
        {entry.toc.length > 0 && (
          <>
            <details className="xl:hidden mb-6 border border-obsidian-800 bg-obsidian-950/50">
              <summary className="px-4 py-3 cursor-pointer text-[10px] uppercase tracking-[0.2em] font-mono text-obsidian-400">
                Contents
              </summary>
              <div className="px-4 pb-4">
                <Contents toc={entry.toc} active={active} path={path} onPick={scrollTo} />
              </div>
            </details>
            <aside className="hidden xl:block xl:col-start-2 xl:row-start-1">
              <div className="sticky top-0 max-h-[calc(100dvh-7rem)] overflow-y-auto custom-scrollbar">
                <Contents toc={entry.toc} active={active} path={path} onPick={scrollTo} />
              </div>
            </aside>
          </>
        )}

        <div ref={bodyRef} className="min-w-0 xl:col-start-1 xl:row-start-1">
          {entry.empty ? (
            <p className="text-obsidian-500 text-[10px] uppercase tracking-[0.2em] font-mono py-16 text-center">
              &gt; Write-up in progress.
            </p>
          ) : (
            <Body html={entry.html} />
          )}
        </div>
      </div>
    </div>
  );
}

// Memoised because React rewrites innerHTML on every render otherwise, which
// would drop the reader's text selection as they scroll.
const Body = memo(function Body({ html }) {
  return <div className="article" onClick={copyCode} dangerouslySetInnerHTML={{ __html: html }} />;
});

async function copyCode(event) {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.parentElement.querySelector('code').textContent);
    button.textContent = 'copied';
  } catch {
    button.textContent = 'failed';
  }
  setTimeout(() => (button.textContent = 'copy'), 1200);
}

// Lists every section, and the subsections of the one being read.
function Contents({ toc, active, path, onPick }) {
  const sections = [];
  for (const item of toc) {
    if (item.depth === 2 || sections.length === 0) sections.push({ ...item, children: [] });
    else sections.at(-1).children.push(item);
  }

  const link = (item, className) => (
    <a
      href={`${path}/${item.id}`}
      onClick={() => onPick(item.id)}
      aria-current={active === item.id ? 'location' : undefined}
      className={`block py-1 leading-snug transition-colors hover:text-white ${
        active === item.id ? 'text-white' : 'text-obsidian-400'
      } ${className}`}
    >
      {item.text}
    </a>
  );

  return (
    <nav aria-label="Contents" className="text-xs">
      <ul>
        {sections.map((s) => {
          const open = active === s.id || s.children.some((c) => c.id === active);
          return (
            <li key={s.id} className={`border-l ${open ? 'border-obsidian-400' : 'border-obsidian-800'}`}>
              {link(s, `pl-3 ${open ? 'text-obsidian-200' : ''}`)}
              {open && s.children.length > 0 && (
                <ul className="pb-1">
                  {s.children.map((c) => (
                    <li key={c.id}>{link(c, 'pl-6 text-[11px]')}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
