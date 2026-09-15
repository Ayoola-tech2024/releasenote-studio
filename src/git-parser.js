import { execSync } from 'child_process';

/**
 * Extracts and parses Git commit history from a local repository.
 */
export class GitParser {
  constructor(cwd = process.cwd()) {
    this.cwd = cwd;
  }

  /**
   * Checks if current working directory is a valid git repository.
   */
  isGitRepo() {
    try {
      execSync('git rev-parse --is-inside-work-tree', { cwd: this.cwd, stdio: 'ignore' });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Returns a list of all Git tags sorted by version/date (newest first).
   */
  getTags() {
    if (!this.isGitRepo()) return [];
    try {
      const output = execSync('git tag --sort=-creatordate', {
        cwd: this.cwd,
        encoding: 'utf8'
      }).trim();
      return output ? output.split('\n').map(t => t.trim()).filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  /**
   * Returns current branch name and latest commit hash.
   */
  getRepoInfo() {
    if (!this.isGitRepo()) {
      return { isRepo: false, branch: 'unknown', latestCommit: null, totalCommits: 0 };
    }
    try {
      const branch = execSync('git rev-parse --abbrev-ref HEAD', {
        cwd: this.cwd,
        encoding: 'utf8'
      }).trim();

      const latestCommit = execSync('git rev-parse --short HEAD', {
        cwd: this.cwd,
        encoding: 'utf8'
      }).trim();

      const totalCommits = parseInt(
        execSync('git rev-list --count HEAD', { cwd: this.cwd, encoding: 'utf8' }).trim(),
        10
      ) || 0;

      return {
        isRepo: true,
        branch,
        latestCommit,
        totalCommits
      };
    } catch {
      return { isRepo: true, branch: 'main', latestCommit: null, totalCommits: 0 };
    }
  }

  /**
   * Parses git commits within a specific revision range (e.g., 'v1.0.0..HEAD', 'v1.0.0..v1.1.0', or all).
   * @param {Object} options
   * @param {string} [options.from] Starting tag/commit (exclusive)
   * @param {string} [options.to] Ending tag/commit (inclusive, defaults to 'HEAD')
   * @param {number} [options.maxCount] Max number of commits to retrieve
   */
  getCommits({ from = null, to = 'HEAD', maxCount = 100 } = {}) {
    if (!this.isGitRepo()) {
      return [];
    }

    let revisionRange = '';
    if (from && to) {
      revisionRange = `${from}..${to}`;
    } else if (from && !to) {
      revisionRange = `${from}..HEAD`;
    } else if (!from && to && to !== 'HEAD') {
      revisionRange = to;
    }

    // Delimiter for parsing raw output safely
    const FIELD_DELIM = '---RN_FIELD---';
    const COMMIT_DELIM = '---RN_COMMIT_END---';
    const format = [
      '%H', // Full Hash
      '%h', // Short Hash
      '%an', // Author Name
      '%ae', // Author Email
      '%ad', // Author Date (ISO)
      '%s', // Subject / Title
      '%b' // Body
    ].join(FIELD_DELIM);

    const command = [
      'git log',
      `--format="${format}${COMMIT_DELIM}"`,
      '--date=iso-strict',
      maxCount ? `-n ${maxCount}` : '',
      revisionRange
    ].filter(Boolean).join(' ');

    try {
      const output = execSync(command, { cwd: this.cwd, encoding: 'utf8' }).trim();
      return this.parseGitLogOutput(output, FIELD_DELIM, COMMIT_DELIM);
    } catch (err) {
      // If revision range fails (e.g. invalid tag), fallback to latest commits
      try {
        const fallbackCmd = `git log --format="${format}${COMMIT_DELIM}" --date=iso-strict -n ${maxCount}`;
        const fallbackOutput = execSync(fallbackCmd, { cwd: this.cwd, encoding: 'utf8' }).trim();
        return this.parseGitLogOutput(fallbackOutput, FIELD_DELIM, COMMIT_DELIM);
      } catch {
        return [];
      }
    }
  }

  /**
   * Parses raw delimited string into structured commit objects.
   */
  parseGitLogOutput(rawText, fieldDelim = '---RN_FIELD---', commitDelim = '---RN_COMMIT_END---') {
    if (!rawText) return [];

    const rawCommits = rawText.split(commitDelim);
    const commits = [];

    for (const raw of rawCommits) {
      const trimmed = raw.trim();
      if (!trimmed) continue;

      const [hash, shortHash, authorName, authorEmail, date, subject, ...bodyParts] = trimmed.split(fieldDelim);
      const body = bodyParts.join(fieldDelim).trim();

      if (!hash || !subject) continue;

      commits.push({
        hash: hash.trim(),
        shortHash: shortHash ? shortHash.trim() : hash.trim().slice(0, 7),
        author: {
          name: authorName ? authorName.trim() : 'Unknown',
          email: authorEmail ? authorEmail.trim() : ''
        },
        date: date ? date.trim() : new Date().toISOString(),
        subject: subject.trim(),
        body: body || '',
        rawMessage: body ? `${subject.trim()}\n\n${body}` : subject.trim()
      });
    }

    return commits;
  }
}
