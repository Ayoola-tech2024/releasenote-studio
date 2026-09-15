import { generateExecutiveSummary, humanizeDescription } from '../humanizer.js';

/**
 * Formats release data as structured JSON.
 */
export function formatJson({
  version = 'v1.0.0',
  title = null,
  date = new Date().toISOString(),
  categories = [],
  authors = []
}) {
  const summary = generateExecutiveSummary({ version, categories, authors });

  const formattedCategories = categories.map(cat => ({
    id: cat.definition.id,
    title: cat.definition.title,
    icon: cat.definition.icon,
    count: cat.items.length,
    items: cat.items.map(item => ({
      hash: item.hash,
      shortHash: item.shortHash,
      scope: item.scope,
      type: item.type,
      isBreaking: item.isBreaking,
      breakingReason: item.breakingReason,
      rawDescription: item.cleanDescription,
      humanizedDescription: humanizeDescription(item.cleanDescription, item.scope),
      issues: item.issues || [],
      author: item.author
    }))
  }));

  return JSON.stringify(
    {
      generator: 'ReleaseNote Studio',
      author: 'Ayoola Damisile',
      version,
      title: title || `Release ${version}`,
      date,
      summary,
      totalCommits: categories.reduce((acc, c) => acc + c.items.length, 0),
      authors: Array.from(new Set(authors.map(a => a.name))),
      categories: formattedCategories
    },
    null,
    2
  );
}
