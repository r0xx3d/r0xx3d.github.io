const load = (modules) =>
  Object.entries(modules)
    .map(([path, entry]) => ({ ...entry, slug: path.split('/').pop().replace(/\.md$/, '') }))
    .filter((entry) => !entry.draft || import.meta.env.DEV);

// Newest first. Posts without a date yet sit on top.
export const posts = load(import.meta.glob('./blog/*.md', { eager: true, import: 'default' })).sort(
  (a, b) => (b.date ?? '9999').localeCompare(a.date ?? '9999'),
);

export const notes = load(import.meta.glob('./notes/*.md', { eager: true, import: 'default' })).sort(
  (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity),
);
