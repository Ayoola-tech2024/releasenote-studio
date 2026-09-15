import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import { parseCommit, categorizeCommits } from '../src/categorizer.js';
import { humanizeDescription, generateExecutiveSummary } from '../src/humanizer.js';
import { formatMarkdown } from '../src/formatters/markdown.js';
import { formatHtmlWidget } from '../src/formatters/html-widget.js';
import { formatJson } from '../src/formatters/json.js';
import { formatRss } from '../src/formatters/rss.js';
import { createStudioApp } from '../src/server.js';

test('ReleaseNote Studio — Complete E2E Integration Suite', async (t) => {

  await t.test('1. Conventional Commit Parsing & Breaking Change Detection', () => {
    const rawCommit1 = {
      hash: 'abc1234',
      shortHash: 'abc1234',
      subject: 'feat(auth)!: add FaceID & biometric login',
      body: 'BREAKING CHANGE: Deprecated legacy SMS token endpoint.\nCloses #42'
    };

    const parsed1 = parseCommit(rawCommit1);
    assert.equal(parsed1.type, 'feat');
    assert.equal(parsed1.scope, 'auth');
    assert.equal(parsed1.isBreaking, true);
    assert.equal(parsed1.categoryId, 'breaking');
    assert.deepEqual(parsed1.issues, ['42']);
    assert.equal(parsed1.cleanDescription, 'add FaceID & biometric login');

    const rawCommit2 = {
      hash: 'def5678',
      shortHash: 'def5678',
      subject: 'fix(checkout): resolve race condition in webhook delivery (#99)',
      body: ''
    };

    const parsed2 = parseCommit(rawCommit2);
    assert.equal(parsed2.type, 'fix');
    assert.equal(parsed2.scope, 'checkout');
    assert.equal(parsed2.categoryId, 'fixes');
    assert.deepEqual(parsed2.issues, ['99']);
  });

  await t.test('2. Categorization & Grouping Logic', () => {
    const commits = [
      { hash: '1', subject: 'feat: add instant payouts', body: '' },
      { hash: '2', subject: 'fix: resolve memory leak on event stream', body: '' },
      { hash: '3', subject: 'perf: boost database query speed by 50%', body: '' },
      { hash: '4', subject: 'sec: enforce HTTPS strict transport security', body: '' },
      { hash: '5', subject: 'chore: bump dependencies', body: '' }
    ];

    const result = categorizeCommits(commits, { includeMaintenance: true });
    assert.equal(result.totalCommits, 5);

    const categoryIds = result.categories.map(c => c.definition.id);
    assert.ok(categoryIds.includes('features'));
    assert.ok(categoryIds.includes('fixes'));
    assert.ok(categoryIds.includes('performance'));
    assert.ok(categoryIds.includes('security'));
    assert.ok(categoryIds.includes('maintenance'));
  });

  await t.test('3. Humanizer & Summary Generation', () => {
    const humanized = humanizeDescription('add biometric authentication support.', 'auth');
    assert.equal(humanized, '**Authentication**: Add biometric authentication support');

    const summary = generateExecutiveSummary({
      version: 'v1.2.0',
      categories: [
        { definition: { id: 'features' }, items: [{}, {}] },
        { definition: { id: 'fixes' }, items: [{}] }
      ],
      authors: [{ name: 'Ayoola Damisile' }]
    });

    assert.ok(summary.includes('v1.2.0'));
    assert.ok(summary.includes('2 new features'));
    assert.ok(summary.includes('quality & stability improvement'));
    assert.ok(summary.includes('Ayoola Damisile'));
  });

  await t.test('4. Multi-Format Generators (Markdown, Widget, JSON, RSS)', () => {
    const mockCategories = [
      {
        definition: { id: 'features', title: 'New Features', icon: '🚀', weight: 1 },
        items: [
          {
            hash: '123',
            shortHash: '123',
            cleanDescription: 'add multi-currency payments',
            scope: 'billing',
            issues: ['15']
          }
        ]
      }
    ];

    const authors = [{ name: 'Ayoola Damisile' }];

    // Markdown
    const md = formatMarkdown({ version: 'v1.0.0', categories: mockCategories, authors });
    assert.ok(md.includes('# Release v1.0.0'));
    assert.ok(md.includes('🚀 New Features'));
    assert.ok(md.includes('Ayoola Damisile'));

    // HTML Widget
    const widget = formatHtmlWidget({ version: 'v1.0.0', categories: mockCategories, authors });
    assert.ok(widget.includes('id="rn-studio-widget-root"'));
    assert.ok(widget.includes('id="rn-studio-modal"'));
    assert.ok(widget.includes("What's New"));

    // JSON
    const jsonStr = formatJson({ version: 'v1.0.0', categories: mockCategories, authors });
    const parsedJson = JSON.parse(jsonStr);
    assert.equal(parsedJson.version, 'v1.0.0');
    assert.equal(parsedJson.author, 'Ayoola Damisile');
    assert.equal(parsedJson.totalCommits, 1);

    // RSS
    const rss = formatRss({ version: 'v1.0.0', categories: mockCategories, authors });
    assert.ok(rss.includes('<rss version="2.0"'));
    assert.ok(rss.includes('<title>Release v1.0.0</title>'));
  });

  await t.test('5. Studio Express API Server', async () => {
    const app = createStudioApp({ port: 4250, cwd: process.cwd() });
    const server = http.createServer(app);

    await new Promise((resolve) => server.listen(4250, resolve));

    try {
      // Test /api/sample
      const sampleRes = await fetch('http://localhost:4250/api/sample');
      assert.equal(sampleRes.status, 200);
      const sampleData = await sampleRes.json();
      assert.ok(Array.isArray(sampleData.commits));
      assert.ok(sampleData.commits.length > 0);

      // Test /api/generate with sample data
      const genRes = await fetch('http://localhost:4250/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: 'v2.0.0',
          title: 'The Great Update',
          customCommits: sampleData.commits
        })
      });

      assert.equal(genRes.status, 200);
      const genData = await genRes.json();
      assert.equal(genData.success, true);
      assert.equal(genData.version, 'v2.0.0');
      assert.ok(genData.outputs.markdown.includes('The Great Update'));
      assert.ok(genData.outputs.htmlWidget.includes('v2.0.0'));
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

});
