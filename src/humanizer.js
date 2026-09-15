const JARGON_MAP = {
  auth: 'Authentication',
  db: 'Database',
  ui: 'User Interface',
  ux: 'User Experience',
  api: 'API',
  deps: 'Dependencies',
  perf: 'Performance',
  config: 'Configuration',
  i18n: 'Localization',
  a11y: 'Accessibility',
  repo: 'Repository',
  pkg: 'Package',
  dev: 'Development',
  prod: 'Production',
  env: 'Environment',
  sdk: 'SDK',
  cli: 'CLI'
};

/**
 * Humanizes raw commit descriptions into consumer-friendly text.
 */
export function humanizeDescription(text = '', scope = null) {
  let cleaned = text.trim();

  // Strip initial lowercase verb prefix if redundant
  cleaned = cleaned.replace(/^(add|added|fix|fixed|implement|implemented|update|updated)\s+/i, (match) => {
    return match.charAt(0).toUpperCase() + match.slice(1);
  });

  // Capitalize first character
  cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

  // Strip trailing period for bullet consistency
  if (cleaned.endsWith('.')) {
    cleaned = cleaned.slice(0, -1);
  }

  // Format scope if present
  if (scope) {
    const humanScope = JARGON_MAP[scope.toLowerCase()] || scope;
    return `**${humanScope}**: ${cleaned}`;
  }

  return cleaned;
}

/**
 * Generates an automated, friendly executive summary paragraph for a release.
 */
export function generateExecutiveSummary({ version = 'v1.0.0', categories = [], authors = [] }) {
  const stats = {};
  for (const cat of categories) {
    stats[cat.definition.id] = cat.items.length;
  }

  const parts = [];
  if (stats.breaking) parts.push(`${stats.breaking} breaking change${stats.breaking > 1 ? 's' : ''}`);
  if (stats.features) parts.push(`${stats.features} new feature${stats.features > 1 ? 's' : ''}`);
  if (stats.fixes) parts.push(`${stats.fixes} bug fix${stats.fixes > 1 ? 'es' : ''}`);
  if (stats.performance) parts.push(`${stats.performance} performance optimization${stats.performance > 1 ? 's' : ''}`);
  if (stats.security) parts.push(`${stats.security} security update${stats.security > 1 ? 's' : ''}`);

  let breakdown = 'general enhancements and stability improvements';
  if (parts.length > 0) {
    if (parts.length === 1) {
      breakdown = parts[0];
    } else if (parts.length === 2) {
      breakdown = `${parts[0]} and ${parts[1]}`;
    } else {
      breakdown = `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
    }
  }

  const authorCount = authors.length;
  const authorText = authorCount > 1
    ? ` with contributions from ${authorCount} developers`
    : authorCount === 1 ? ` crafted by ${authors[0].name}` : '';

  return `Release **${version}** introduces ${breakdown}${authorText}. Upgrade recommended for all users.`;
}
