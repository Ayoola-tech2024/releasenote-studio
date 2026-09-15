import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GitParser } from './git-parser.js';
import { categorizeCommits } from './categorizer.js';
import { formatMarkdown } from './formatters/markdown.js';
import { formatHtmlWidget } from './formatters/html-widget.js';
import { formatJson } from './formatters/json.js';
import { formatRss } from './formatters/rss.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createStudioApp(config = {}) {
  const app = express();
  const { cwd = process.cwd(), port = 4200 } = config;
  const gitParser = new GitParser(cwd);

  app.use(express.json());

  // Serve static UI assets from public directory
  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  // --- API Routes ---

  // 1. Get repo information
  app.get('/api/info', (req, res) => {
    const info = gitParser.getRepoInfo();
    const tags = gitParser.getTags();
    res.json({ ...info, tags, port });
  });

  // 2. Get list of git tags
  app.get('/api/tags', (req, res) => {
    const tags = gitParser.getTags();
    res.json({ tags });
  });

  // 3. Generate release notes from repository commits
  app.post('/api/generate', (req, res) => {
    const {
      from = null,
      to = 'HEAD',
      version = 'v1.0.0',
      title = null,
      theme = 'dark',
      brandColor = '#3b82f6',
      customCommits = null
    } = req.body || {};

    let commits = [];
    if (Array.isArray(customCommits) && customCommits.length > 0) {
      commits = customCommits;
    } else {
      commits = gitParser.getCommits({ from, to, maxCount: 150 });
    }

    // Extract unique authors
    const authors = Array.from(
      new Map(commits.map(c => [c.author?.email || c.author?.name, c.author])).values()
    ).filter(Boolean);

    const { categories, totalCommits, includedCommits } = categorizeCommits(commits);

    const markdown = formatMarkdown({
      version,
      title,
      categories,
      authors
    });

    const htmlWidget = formatHtmlWidget({
      version,
      title: title || "What's New",
      categories,
      authors,
      brandColor,
      theme
    });

    const jsonOutput = formatJson({
      version,
      title,
      categories,
      authors
    });

    const rssOutput = formatRss({
      version,
      title,
      categories,
      authors
    });

    res.json({
      success: true,
      version,
      title,
      totalCommits,
      includedCommits,
      authors,
      categories,
      outputs: {
        markdown,
        htmlWidget,
        json: jsonOutput,
        rss: rssOutput
      }
    });
  });

  // 4. Sample data generator for instant demo testing
  app.get('/api/sample', (req, res) => {
    const sampleCommits = [
      {
        hash: 'a1b2c3d4e5f6',
        shortHash: 'a1b2c3d',
        author: { name: 'Ayoola Damisile', email: 'ayoola@lightsupenergy.com' },
        date: new Date().toISOString(),
        subject: 'feat(auth)!: add biometric FaceID & WebAuthn multi-factor authentication',
        body: 'BREAKING CHANGE: Deprecated legacy SMS token endpoint in favor of FIDO2 WebAuthn.'
      },
      {
        hash: 'b2c3d4e5f6a1',
        shortHash: 'b2c3d4e',
        author: { name: 'Ayoola Damisile', email: 'ayoola@lightsupenergy.com' },
        date: new Date().toISOString(),
        subject: 'feat(payments): integrate Paystack & Flutterwave automatic recurring splits',
        body: 'Closes #104'
      },
      {
        hash: 'c3d4e5f6a1b2',
        shortHash: 'c3d4e5f',
        author: { name: 'Ayoola Damisile', email: 'ayoola@lightsupenergy.com' },
        date: new Date().toISOString(),
        subject: 'fix(checkout): resolve race condition on concurrent webhook delivery',
        body: 'Fixes #88'
      },
      {
        hash: 'd4e5f6a1b2c3',
        shortHash: 'd4e5f6a',
        author: { name: 'Ayoola Damisile', email: 'ayoola@lightsupenergy.com' },
        date: new Date().toISOString(),
        subject: 'perf(db): add composite index to speed up order lookups by 65%',
        body: ''
      },
      {
        hash: 'e5f6a1b2c3d4',
        shortHash: 'e5f6a1b',
        author: { name: 'Ayoola Damisile', email: 'ayoola@lightsupenergy.com' },
        date: new Date().toISOString(),
        subject: 'sec(cors): restrict allowed origin headers in production API',
        body: ''
      }
    ];

    res.json({ commits: sampleCommits });
  });

  // Root fallback
  app.get('*', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  return app;
}
