# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-09-15

### Added

- Automated Git commit parser extracting hashes, authors, timestamps, and commit ranges
- Conventional Commits analyzer detecting scopes, types (`feat`, `fix`, `perf`, `docs`, `security`, `maintenance`), and breaking changes (`!:`, `BREAKING CHANGE:`)
- Issue and PR tracker reference extractor (`#42`, `GH-10`)
- Smart prose humanizer converting technical commit jargon into customer-facing bullet points
- Executive summary generator synthesizing high-level release highlights
- Markdown formatter for `CHANGELOG.md` and GitHub Release drafts
- In-App "What's New" HTML/JS embeddable modal widget with unread badge counter
- Structured JSON API formatter
- RSS/Atom XML feed formatter
- Interactive Visual Web Studio on port `4200` with live widget simulator and 1-click clipboard copy
- CLI command runner with `--from`, `--to`, `--format`, `--output`, and `--ui` flags
- Complete E2E integration test suite
