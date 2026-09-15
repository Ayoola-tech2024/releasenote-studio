import { generateExecutiveSummary, humanizeDescription } from '../humanizer.js';

/**
 * Formats release data as an RSS/Atom XML feed.
 */
export function formatRss({
  version = 'v1.0.0',
  title = null,
  date = new Date().toUTCString(),
  categories = [],
  authors = [],
  feedTitle = 'Product Changelog & Release Notes',
  feedLink = 'https://github.com/Ayoola-tech2024'
}) {
  const summary = generateExecutiveSummary({ version, categories, authors });

  let itemsHtml = `<p>${summary}</p>`;
  for (const cat of categories) {
    itemsHtml += `<h4>${cat.definition.icon} ${cat.definition.title}</h4><ul>`;
    for (const item of cat.items) {
      const desc = humanizeDescription(item.cleanDescription, item.scope);
      itemsHtml += `<li>${desc}</li>`;
    }
    itemsHtml += `</ul>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${feedTitle}</title>
    <link>${feedLink}</link>
    <description>Automated product release notes generated with ReleaseNote Studio</description>
    <lastBuildDate>${date}</lastBuildDate>
    <item>
      <title>${title ? `${version}: ${title}` : `Release ${version}`}</title>
      <link>${feedLink}/releases/tag/${version}</link>
      <pubDate>${date}</pubDate>
      <description><![CDATA[${itemsHtml}]]></description>
      <guid>${feedLink}/releases/tag/${version}</guid>
    </item>
  </channel>
</rss>`;
}
