/**
 * Standard categories definition with icons, display titles, and priority weights.
 */
export const CATEGORY_DEFINITIONS = {
  breaking: {
    id: 'breaking',
    title: 'Breaking Changes',
    icon: '💥',
    badgeClass: 'badge-breaking',
    weight: 1
  },
  features: {
    id: 'features',
    title: 'New Features & Enhancements',
    icon: '🚀',
    badgeClass: 'badge-features',
    weight: 2
  },
  fixes: {
    id: 'fixes',
    title: 'Bug Fixes & Stability',
    icon: '🐛',
    badgeClass: 'badge-fixes',
    weight: 3
  },
  security: {
    id: 'security',
    title: 'Security & Compliance',
    icon: '🛡️',
    badgeClass: 'badge-security',
    weight: 4
  },
  performance: {
    id: 'performance',
    title: 'Performance Improvements',
    icon: '⚡',
    badgeClass: 'badge-performance',
    weight: 5
  },
  docs: {
    id: 'docs',
    title: 'Documentation',
    icon: '📚',
    badgeClass: 'badge-docs',
    weight: 6
  },
  maintenance: {
    id: 'maintenance',
    title: 'Maintenance & Tooling',
    icon: '🛠️',
    badgeClass: 'badge-maintenance',
    weight: 7
  },
  other: {
    id: 'other',
    title: 'Other Updates',
    icon: '📦',
    badgeClass: 'badge-other',
    weight: 8
  }
};

/**
 * Regex patterns for matching Conventional Commits.
 * Examples:
 *   feat(auth)!: add biometrics login
 *   fix: resolve crash on null payload (#42)
 *   perf(api): reduce latency by 40%
 */
const CONVENTIONAL_REGEX = /^([a-zA-Z0-9_-]+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/s;
const ISSUE_REGEX = /(?:#|GH-)([0-9]+)/gi;

/**
 * Parses a single commit object and identifies its category, scope, breaking status, and issues.
 */
export function parseCommit(commit) {
  const subject = commit.subject || '';
  const body = commit.body || '';
  const fullText = `${subject}\n\n${body}`;

  let type = null;
  let scope = null;
  let isBreaking = false;
  let description = subject;
  let breakingReason = null;

  // 1. Check for conventional commit syntax in subject
  const match = subject.match(CONVENTIONAL_REGEX);
  if (match) {
    type = match[1].toLowerCase();
    scope = match[2] ? match[2].trim() : null;
    if (match[3] === '!') {
      isBreaking = true;
    }
    description = match[4].trim();
  }

  // 2. Check for explicit BREAKING CHANGE in body or subject
  if (/BREAKING[- ]CHANGE:/i.test(fullText)) {
    isBreaking = true;
    const breakMatch = fullText.match(/BREAKING[- ]CHANGE:\s*(.+?)(?:\n\n|$)/is);
    if (breakMatch) {
      breakingReason = breakMatch[1].trim();
    }
  }

  // 3. Extract linked issues / PR numbers
  const issues = [];
  let issueMatch;
  while ((issueMatch = ISSUE_REGEX.exec(fullText)) !== null) {
    const num = issueMatch[1];
    if (!issues.includes(num)) {
      issues.push(num);
    }
  }

  // 4. Map to high-level category
  let categoryId = 'other';

  if (isBreaking) {
    categoryId = 'breaking';
  } else if (['feat', 'feature', 'add'].includes(type)) {
    categoryId = 'features';
  } else if (['fix', 'bugfix', 'bug', 'patch', 'hotfix'].includes(type)) {
    categoryId = 'fixes';
  } else if (['sec', 'security', 'vuln'].includes(type)) {
    categoryId = 'security';
  } else if (['perf', 'performance', 'speed', 'optimize'].includes(type)) {
    categoryId = 'performance';
  } else if (['doc', 'docs', 'documentation'].includes(type)) {
    categoryId = 'docs';
  } else if (['refactor', 'style', 'test', 'build', 'ci', 'chore', 'tool', 'deps'].includes(type)) {
    categoryId = 'maintenance';
  } else {
    // Keyword heuristics if not conventional format
    const lowerSub = subject.toLowerCase();
    if (lowerSub.startsWith('fix') || lowerSub.includes('resolve ') || lowerSub.includes('crash')) {
      categoryId = 'fixes';
    } else if (lowerSub.startsWith('add ') || lowerSub.startsWith('feat') || lowerSub.startsWith('implement')) {
      categoryId = 'features';
    } else if (lowerSub.includes('security') || lowerSub.includes('cve-')) {
      categoryId = 'security';
    } else if (lowerSub.includes('faster') || lowerSub.includes('perf') || lowerSub.includes('optimiz')) {
      categoryId = 'performance';
    }
  }

  return {
    ...commit,
    type,
    scope,
    isBreaking,
    breakingReason,
    cleanDescription: description,
    categoryId,
    category: CATEGORY_DEFINITIONS[categoryId],
    issues
  };
}

import { isUserFacingCommit } from './humanizer.js';

/**
 * Categorizes a list of commits and groups them by section.
 */
export function categorizeCommits(commits = [], { includeMaintenance = true, includeNoise = false } = {}) {
  const parsed = commits.map(parseCommit);

  const groups = {};

  for (const item of parsed) {
    // Filter noise & internal non-user-facing commits if requested
    if (!includeNoise) {
      if (!isUserFacingCommit(item)) {
        continue;
      }

      const lower = item.cleanDescription.toLowerCase();
      if (
        lower.startsWith('merge branch') ||
        lower.startsWith('merge pull request') ||
        lower.startsWith('bump version') ||
        lower === 'update readme.md'
      ) {
        continue;
      }
    }

    if (!includeMaintenance && item.categoryId === 'maintenance') {
      continue;
    }

    const catId = item.categoryId;
    if (!groups[catId]) {
      groups[catId] = {
        definition: CATEGORY_DEFINITIONS[catId],
        items: []
      };
    }
    groups[catId].items.push(item);
  }

  // Sort groups by defined weight
  const sortedCategories = Object.values(groups).sort(
    (a, b) => a.definition.weight - b.definition.weight
  );

  return {
    totalCommits: parsed.length,
    includedCommits: Object.values(groups).reduce((acc, g) => acc + g.items.length, 0),
    categories: sortedCategories,
    rawParsed: parsed
  };
}
