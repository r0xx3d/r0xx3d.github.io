import { formatDate } from '../format.js';

export default function EntryIndex({ section, title, tagline, entries }) {
  // Notes carry a group (Recon, Privilege Escalation...); posts don't.
  const groups = Map.groupBy(entries, (entry) => entry.group ?? '');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-obsidian-700 pb-4">
        <h1 className="text-xl font-semibold text-white tracking-tight mb-1 font-sans">{title}</h1>
        <p className="text-obsidian-500 text-[10px] uppercase tracking-[0.2em] font-mono">{tagline}</p>
      </div>

      {entries.length === 0 && (
        <p className="text-obsidian-500 text-[10px] uppercase tracking-[0.2em] font-mono text-center py-16">
          &gt; Nothing here yet.
        </p>
      )}

      {[...groups].map(([group, items]) => (
        <section key={group} className="space-y-3">
          {group && (
            <h2 className="text-obsidian-400 text-[10px] uppercase tracking-[0.2em] font-mono pt-2">
              {group}
            </h2>
          )}
          <div className="stagger-fade space-y-3">
            {items.map((entry) => (
              <EntryCard key={entry.slug} section={section} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function EntryCard({ section, entry }) {
  const status = entry.draft ? 'Draft' : entry.empty ? 'In progress' : formatDate(entry.date);

  return (
    <a
      href={`#/${section}/${entry.slug}`}
      className="group relative block border border-obsidian-800 bg-obsidian-950/50 hover:border-obsidian-600 focus-visible:border-obsidian-400 focus:outline-none transition-colors duration-200 p-5"
    >
      <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-obsidian-800 group-hover:bg-obsidian-400 transition-colors" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-obsidian-200 group-hover:text-white text-base font-medium transition-colors">
          {entry.title}
        </h3>
        <span className="text-[10px] text-obsidian-500 font-mono uppercase tracking-wider whitespace-nowrap">
          {status}
        </span>
      </div>
      {entry.summary && (
        <p className="text-obsidian-400 text-sm leading-relaxed mt-2 max-w-3xl">{entry.summary}</p>
      )}
      <Tags tags={entry.tags} />
    </a>
  );
}

export function Tags({ tags = [] }) {
  if (tags.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {tags.map((tag) => (
        <span key={tag} className="text-[10px] px-2 py-0.5 bg-obsidian-800/60 text-obsidian-400 font-mono">
          {tag}
        </span>
      ))}
    </div>
  );
}
