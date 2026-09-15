import { humanizeDescription, generateExecutiveSummary } from '../humanizer.js';

/**
 * Formats parsed release data into standard GitHub Release & CHANGELOG.md Markdown.
 */
export function formatMarkdown({
  version = 'v1.0.0',
  title = null,
  date = new Date().toISOString().split('T')[0],
  categories = [],
  authors = [],
  includeSummary = true,
  repoUrl = null
}) {
  const lines = [];

  // Header
  const headerTitle = title ? `# ${version} — ${title}` : `# Release ${version}`;
  lines.push(headerTitle);
  lines.push(`*Published on ${date}*\n`);

  // Executive summary
  if (includeSummary) {
    const summary = generateExecutiveSummary({ version, categories, authors });
    lines.push(`> ${summary}\n`);
  }

  // Categories & bullet points
  for (const cat of categories) {
    if (!cat.items || cat.items.length === 0) continue;

    lines.push(`### ${cat.definition.icon} ${cat.definition.title}\n`);

    for (const item of cat.items) {
      const desc = humanizeDescription(item.cleanDescription, item.scope);

      // Issue badges / links
      let issueRefs = '';
      if (item.issues && item.issues.length > 0) {
        issueRefs = item.issues
          .map(num => (repoUrl ? `([#${num}](${repoUrl}/issues/${num}))` : `(#${num})`))
          .join(' ');
      }

      // Hash link
      const hashStr = item.shortHash
        ? repoUrl ? `([${item.shortHash}](${repoUrl}/commit/${item.hash}))` : `(\`${item.shortHash}\`)`
        : '';

      const suffix = [issueRefs, hashStr].filter(Boolean).join(' ');
      lines.push(`- ${desc}${suffix ? ` ${suffix}` : ''}`);

      if (item.breakingReason) {
        lines.push(`  - ⚠️ **Migration Note**: ${item.breakingReason}`);
      }
    }

    lines.push('');
  }

  // Contributors section
  if (authors && authors.length > 0) {
    lines.push(`### 👥 Contributors\n`);
    const uniqueAuthors = Array.from(new Set(authors.map(a => a.name))).filter(Boolean);
    const authorList = uniqueAuthors.map(name => `* ${name}`).join('\n');
    lines.push(`${authorList}\n`);
  }

  lines.push(`---`);
  lines.push(`*Generated with [ReleaseNote Studio](https://github.com/Ayoola-tech2024/releasenote-studio) by Ayoola Damisile*`);

  return lines.join('\n');
}
