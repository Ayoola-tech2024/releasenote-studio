#!/usr/bin/env node

import { Command } from 'commander';
import pc from 'picocolors';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { GitParser } from '../src/git-parser.js';
import { categorizeCommits } from '../src/categorizer.js';
import { formatMarkdown } from '../src/formatters/markdown.js';
import { formatHtmlWidget } from '../src/formatters/html-widget.js';
import { formatJson } from '../src/formatters/json.js';
import { formatRss } from '../src/formatters/rss.js';
import { createStudioApp } from '../src/server.js';

const program = new Command();

program
  .name('releasenote-studio')
  .description("Automated Git log analyzer & product release note generator with smart categorization, embeddable in-app 'What's New' widget, and interactive Web Studio.")
  .version('1.0.0')
  .option('-f, --from <tag>', 'Starting Git tag or commit (exclusive)')
  .option('-t, --to <tag>', 'Ending Git tag or commit (inclusive)', 'HEAD')
  .option('-v, --release-version <semver>', 'Version string for the release', 'v1.0.0')
  .option('--title <title>', 'Release title (e.g., "The Performance Update")')
  .option('--format <format>', 'Output format: markdown, widget, json, rss', 'markdown')
  .option('-o, --output <file>', 'Save output to designated file path (e.g. CHANGELOG.md)')
  .option('--ui', 'Launch the interactive Web Studio in browser', false)
  .option('-p, --port <number>', 'Port for the Web Studio UI', '4200')
  .parse(process.argv);

const options = program.opts();

async function run() {
  // If --ui is requested, launch Express server
  if (options.ui) {
    const port = parseInt(options.port, 10) || 4200;
    const app = createStudioApp({ port, cwd: process.cwd() });
    const server = http.createServer(app);

    server.listen(port, () => {
      printBanner(port);
    });

    const shutdown = () => {
      console.log(pc.yellow('\n  Shutting down ReleaseNote Studio...'));
      server.close(() => {
        console.log(pc.green('  ReleaseNote Studio stopped. Have a productive day! 🚀\n'));
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    return;
  }

  // CLI Mode: Parse git log directly
  const parser = new GitParser(process.cwd());
  const commits = parser.getCommits({ from: options.from, to: options.to, maxCount: 150 });

  if (commits.length === 0) {
    console.log(pc.yellow(`\n  ⚠️  No git commits found between '${options.from || 'beginning'}' and '${options.to}'.`));
    console.log(pc.dim('     Try running without --from or pass --ui to use sample data.\n'));
    return;
  }

  const authors = Array.from(
    new Map(commits.map(c => [c.author?.email || c.author?.name, c.author])).values()
  ).filter(Boolean);

  const { categories, totalCommits, includedCommits } = categorizeCommits(commits);

  let outputText = '';
  const version = options.releaseVersion || 'v1.0.0';
  const title = options.title;

  switch (options.format.toLowerCase()) {
    case 'widget':
    case 'html':
      outputText = formatHtmlWidget({ version, title, categories, authors });
      break;
    case 'json':
      outputText = formatJson({ version, title, categories, authors });
      break;
    case 'rss':
    case 'xml':
      outputText = formatRss({ version, title, categories, authors });
      break;
    case 'markdown':
    case 'md':
    default:
      outputText = formatMarkdown({ version, title, categories, authors });
      break;
  }

  if (options.output) {
    const resolvedPath = path.resolve(process.cwd(), options.output);
    fs.writeFileSync(resolvedPath, outputText, 'utf8');
    console.log(pc.green(`\n  ✅ Release notes successfully saved to: ${resolvedPath}\n`));
  } else {
    console.log('\n' + outputText + '\n');
  }
}

function printBanner(port) {
  console.log(pc.cyan(`
  ██████╗ ███████╗██╗     ███████╗ █████╗ ███████╗███████╗
  ██╔══██╗██╔════╝██║     ██╔════╝██╔══██╗██╔════╝██╔════╝
  ██████╔╝█████╗  ██║     █████╗  ███████║███████╗█████╗  
  ██╔══██╗██╔══╝  ██║     ██╔══╝  ██╔══██║╚════██║██╔══╝  
  ██║  ██║███████╗███████╗███████╗██║  ██║███████║███████╗
  ╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝╚═╝  ╚═╝╚══════╝╚══════╝
  NOTE STUDIO
  `));
  console.log(pc.dim('  Automated Git Changelogs & In-App "What\'s New" Widget Generator'));
  console.log(pc.dim('  ----------------------------------------------------------------'));
  console.log(`  ${pc.bold('🖥️  Interactive Visual Studio:')} ${pc.green(`http://localhost:${port}/`)}`);
  console.log(`  ${pc.bold('📦 Target Repository:')}          ${pc.cyan(process.cwd())}`);
  console.log(pc.dim('  ----------------------------------------------------------------'));
  console.log(pc.gray('  Press Ctrl+C to stop.\n'));
}

run();
