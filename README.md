<p align="center">
  <h1 align="center">📝 ReleaseNote Studio</h1>
  <p align="center">
    <strong>Automated Git Changelogs & In-App "What's New" Widget Generator</strong><br>
    <em>Transform raw commits into human-friendly release notes, SaaS modals, and RSS feeds in seconds</em>
  </p>
  <p align="center">
    <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
    <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg" alt="Node: >=18.0.0"></a>
    <a href="https://www.npmjs.com/package/@damisile_ayoola/releasenote-studio"><img src="https://img.shields.io/npm/v/@damisile_ayoola/releasenote-studio.svg?color=cb3837" alt="npm version"></a>
  </p>
</p>

---

## 🎯 Why Use ReleaseNote Studio? (3 Real-World Use Cases)

| Use Case | Who It's For | How It Works |
|---|---|---|
| **1. In-App "What's New" Widget** | **SaaS Users & Shoppers** | Drop the generated HTML/JS widget into your website. Users see a glowing **"✨ What's New"** badge with a modal popup explaining new features when they log in. |
| **2. GitHub Releases & `CHANGELOG.md`** | **Developers & Open-Source** | Instant formatted Markdown with commit hash links, closed issue references (`#42`), and contributor credits. |
| **3. Customer Update Emails & Blogs** | **Marketing & Growth** | Auto-generates an executive summary and top bullet points ready to paste into Mailchimp, Substack, or Intercom newsletters. |

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **⚡ Conventional Commits Parser** | Auto-detects `feat`, `fix`, `perf`, `security`, `docs`, and breaking changes (`!:`) |
| **🧹 Smart Noise Filter** | Automatically strips internal dev chores, memory syncs, and messy commit shorthand |
| **🧠 Jargon Humanizer** | Replaces dev shortcuts (`auth` → `Authentication`, `ui` → `User Interface`, `pwa` → `Mobile App & PWA`) |
| **✨ In-App SaaS Widget** | Generate a drop-in HTML/JS "What's New" modal with an unread version badge |
| **📄 Multi-Format Export** | Export to **Markdown** (`CHANGELOG.md`), **HTML Widget**, **JSON API**, and **RSS Feed** |
| **🖥️ Interactive Visual Studio** | Live browser UI on `localhost:4200` to preview, edit, and simulate in-app popups |
| **🔗 Issue & PR Linking** | Automatically identifies and links `#12`, `GH-45`, and commit short hashes |
| **👥 Contributor Attribution** | Recognizes and lists all commit authors for each release |

---

## 🚀 Quick Start

### 1. Launch the Visual Studio in your Browser

Run inside any Git repository:
```bash
npx @damisile_ayoola/releasenote-studio --ui
```
Open `http://localhost:4200` to inspect commits, customize themes, test the live in-app widget simulator, and copy notes with 1 click.

---

### 2. CLI Usage (Generate directly to terminal or file)

```bash
# Generate Markdown changelog for the latest commits:
npx @damisile_ayoola/releasenote-studio

# Generate release notes between two Git tags:
npx @damisile_ayoola/releasenote-studio --from v1.0.0 --to v1.1.0

# Save output directly to CHANGELOG.md:
npx @damisile_ayoola/releasenote-studio --from v1.0.0 --output CHANGELOG.md

# Export as an In-App SaaS Widget HTML snippet:
npx @damisile_ayoola/releasenote-studio --format widget --output widget.html
```

---

## 🛠️ CLI Flags & Options

| Flag | Description | Default |
|------|-------------|---------|
| `-f, --from <tag>` | Starting Git tag or commit (exclusive) | Repository start |
| `-t, --to <tag>` | Ending Git tag or commit (inclusive) | `HEAD` |
| `-v, --release-version <semver>` | Release version string | `v1.0.0` |
| `--title <title>` | Custom release title | `Release <version>` |
| `--format <format>` | `markdown`, `widget`, `json`, `rss` | `markdown` |
| `-o, --output <file>` | Save output directly to a file | stdout |
| `--ui` | Launch the interactive Web Studio UI | `false` |
| `-p, --port <number>` | Port for the Web Studio UI | `4200` |

---

## 🖥️ Visual Studio Interface (`localhost:4200`)

The built-in Web Studio lets you:
- **Filter Commit Ranges**: Select starting and ending tags from a dropdown.
- **Tweak Details**: Add a release title (e.g. *The Biometrics & Instant Settlement Update*).
- **Style In-App Widgets**: Toggle Dark / Light theme and select your brand accent color.
- **Simulate SaaS Modals**: Test opening the modal, reading executive summaries, and checking category breakdowns.
- **Copy in 1-Click**: Instant clipboard buttons for Markdown, HTML Embed Code, JSON, and RSS.

---

## 🧪 Running Automated Tests

```bash
npm test
```

Runs the full 6-step integration suite verifying conventional parsing, breaking change detection, humanization logic, and server endpoints.

---

## 📜 License

MIT © [Ayoola Damisile](https://github.com/Ayoola-tech2024)
