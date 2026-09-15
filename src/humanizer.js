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
  cli: 'CLI',
  solargpt: 'SolarGPT AI Assistant',
  bot: 'AI Copilot & Bots',
  bots: 'AI Copilot & Bots',
  storefront: 'Storefront Experience',
  catalog: 'Product Catalog',
  pwa: 'Mobile App & PWA',
  seo: 'Search & SEO',
  checkout: 'Checkout & Payments'
};

/**
 * Humanizes raw commit descriptions into consumer-friendly, professional release bullets.
 */
export function humanizeDescription(text = '', scope = null) {
  let cleaned = text.trim();

  // Strip internal dev patterns (e.g., "Session 44 - ", "Task 5 - ", "PR #12: ")
  cleaned = cleaned.replace(/^(Session \d+[a-z]?\s*[-—:]\s*)/i, '');
  cleaned = cleaned.replace(/^(Task \d+[a-z]?\s*[-—:]\s*)/i, '');

  // Clean raw file paths and code artifacts
  cleaned = cleaned.replace(/\b([a-zA-Z0-9_-]+\.(tsx|ts|js|mjs|json|css))\b/g, (match) => `\`${match}\``);
  cleaned = cleaned.replace(/--+/g, '—');

  // Strip initial lowercase verb prefix if redundant
  cleaned = cleaned.replace(/^(add|added|fix|fixed|implement|implemented|update|updated|enable|enabled)\s+/i, (match) => {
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
    const humanScope = JARGON_MAP[scope.toLowerCase()] || scope.charAt(0).toUpperCase() + scope.slice(1);
    return `**${humanScope}**: ${cleaned}`;
  }

  return cleaned;
}

/**
 * Filters out low-level internal noise that customers/users shouldn't see.
 */
export function isUserFacingCommit(commit) {
  const text = (commit.subject || '').toLowerCase();
  
  // Exclude internal git/build chores that clutter public release notes
  const internalKeywords = [
    'session ',
    'update memory',
    'sync memory',
    'lock v2 scope',
    'backup current catalog mess',
    'purge stale teamhq',
    'organize scripts into pipeline',
    'organise dataset',
    'cleanup orphaned lines',
    'repo-root resolution after pipeline'
  ];

  if (internalKeywords.some(keyword => text.includes(keyword))) {
    return false;
  }

  return true;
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
  if (stats.breaking) parts.push(`${stats.breaking} major architectural upgrade${stats.breaking > 1 ? 's' : ''}`);
  if (stats.features) parts.push(`${stats.features} new feature${stats.features > 1 ? 's' : ''}`);
  if (stats.fixes) parts.push(`${stats.fixes} quality & stability improvement${stats.fixes > 1 ? 's' : ''}`);
  if (stats.performance) parts.push(`${stats.performance} speed & performance optimization${stats.performance > 1 ? 's' : ''}`);
  if (stats.security) parts.push(`${stats.security} security & compliance update${stats.security > 1 ? 's' : ''}`);

  let breakdown = 'key feature additions and platform enhancements';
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
    ? ` with contributions from ${authorCount} engineers`
    : authorCount === 1 ? ` engineered by **${authors[0].name}**` : '';

  return `Release **${version}** delivers ${breakdown}${authorText}.`;
}

