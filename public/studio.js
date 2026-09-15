// ReleaseNote Studio Client
let currentFormat = 'markdown';
let activeTheme = 'dark';
let generatedOutputs = {
  markdown: '',
  htmlWidget: '',
  json: '',
  rss: ''
};
let customCommitsData = null;

// DOM Elements
const versionInput = document.getElementById('versionInput');
const titleInput = document.getElementById('titleInput');
const fromTagSelect = document.getElementById('fromTagSelect');
const toTagSelect = document.getElementById('toTagSelect');
const brandColorInput = document.getElementById('brandColorInput');
const generateBtn = document.getElementById('generateBtn');
const loadSampleBtn = document.getElementById('loadSampleBtn');
const copyOutputBtn = document.getElementById('copyOutputBtn');
const repoBranchName = document.getElementById('repoBranchName');

const statTotalCommits = document.getElementById('statTotalCommits');
const statIncludedCommits = document.getElementById('statIncludedCommits');
const statContributors = document.getElementById('statContributors');

const markdownViewer = document.getElementById('markdownViewer');
const snippetViewer = document.getElementById('snippetViewer');
const jsonViewer = document.getElementById('jsonViewer');
const rssViewer = document.getElementById('rssViewer');
const widgetContainer = document.getElementById('widgetContainer');

// Initialize Studio
async function init() {
  setupEventListeners();
  await loadRepoInfo();
  await triggerGenerate();
}

// Setup Event Listeners
function setupEventListeners() {
  // Generate button
  generateBtn.addEventListener('click', () => {
    customCommitsData = null; // Use live repo commits
    triggerGenerate();
  });

  // Load sample demo button
  loadSampleBtn.addEventListener('click', async () => {
    try {
      loadSampleBtn.innerText = '⏳ Loading...';
      const res = await fetch('/api/sample');
      const data = await res.json();
      customCommitsData = data.commits;
      versionInput.value = 'v1.1.0';
      titleInput.value = 'The Biometrics & Instant Settlement Update';
      await triggerGenerate();
    } finally {
      loadSampleBtn.innerText = '🧪 Load Sample Demo';
    }
  });

  // Theme switcher
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-btn').forEach(b => {
        b.classList.remove('active', 'bg-blue-600', 'text-white');
        b.classList.add('bg-slate-800', 'text-slate-300');
      });
      btn.classList.add('active', 'bg-blue-600', 'text-white');
      btn.classList.remove('bg-slate-800', 'text-slate-300');
      activeTheme = btn.dataset.theme;
      triggerGenerate();
    });
  });

  // Format Tabs
  document.querySelectorAll('.out-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.out-tab-btn').forEach(b => {
        b.classList.remove('active', 'bg-slate-800', 'text-blue-400');
        b.classList.add('text-slate-400');
      });
      btn.classList.add('active', 'bg-slate-800', 'text-blue-400');
      btn.classList.remove('text-slate-400');

      currentFormat = btn.dataset.format;
      document.querySelectorAll('.out-content').forEach(c => c.classList.add('hidden'));

      if (currentFormat === 'markdown') document.getElementById('outTabMarkdown').classList.remove('hidden');
      if (currentFormat === 'widget') document.getElementById('outTabWidget').classList.remove('hidden');
      if (currentFormat === 'snippet') document.getElementById('outTabSnippet').classList.remove('hidden');
      if (currentFormat === 'json') document.getElementById('outTabJson').classList.remove('hidden');
      if (currentFormat === 'rss') document.getElementById('outTabRss').classList.remove('hidden');
    });
  });

  // Copy Output
  copyOutputBtn.addEventListener('click', () => {
    let contentToCopy = '';
    if (currentFormat === 'markdown') contentToCopy = markdownViewer.value;
    else if (currentFormat === 'widget' || currentFormat === 'snippet') contentToCopy = snippetViewer.value;
    else if (currentFormat === 'json') contentToCopy = jsonViewer.value;
    else if (currentFormat === 'rss') contentToCopy = rssViewer.value;

    if (contentToCopy) {
      navigator.clipboard.writeText(contentToCopy);
      copyOutputBtn.innerHTML = '<span>✅ Copied!</span>';
      setTimeout(() => {
        copyOutputBtn.innerHTML = '<span>📋 Copy to Clipboard</span>';
      }, 2000);
    }
  });
}

// Load Repo Info & Tags
async function loadRepoInfo() {
  try {
    const res = await fetch('/api/info');
    const data = await res.json();

    if (data.isRepo) {
      repoBranchName.innerText = `${data.branch} (${data.totalCommits} commits)`;
      if (data.tags && data.tags.length > 0) {
        data.tags.forEach(tag => {
          const opt1 = document.createElement('option');
          opt1.value = tag;
          opt1.innerText = tag;
          fromTagSelect.appendChild(opt1);

          const opt2 = document.createElement('option');
          opt2.value = tag;
          opt2.innerText = tag;
          toTagSelect.appendChild(opt2);
        });
      }
    } else {
      repoBranchName.innerText = 'Standalone Mode';
    }
  } catch {
    repoBranchName.innerText = 'Offline';
  }
}

// Trigger Release Notes Generation
async function triggerGenerate() {
  generateBtn.disabled = true;
  generateBtn.innerText = 'Generating...';

  try {
    const payload = {
      from: fromTagSelect.value || null,
      to: toTagSelect.value || 'HEAD',
      version: versionInput.value || 'v1.0.0',
      title: titleInput.value || null,
      brandColor: brandColorInput.value || '#3b82f6',
      theme: activeTheme,
      customCommits: customCommitsData
    };

    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await res.json();
    if (result.success) {
      generatedOutputs = result.outputs;

      // Update viewers
      markdownViewer.value = result.outputs.markdown;
      snippetViewer.value = result.outputs.htmlWidget;
      jsonViewer.value = result.outputs.json;
      rssViewer.value = result.outputs.rss;

      // Inject widget into preview container
      renderLiveWidget(result.outputs.htmlWidget);

      // Update stats
      statTotalCommits.innerText = result.totalCommits || 0;
      statIncludedCommits.innerText = result.includedCommits || 0;
      statContributors.innerText = (result.authors || []).length;
    }
  } catch (err) {
    console.error('Failed to generate release notes:', err);
  } finally {
    generateBtn.disabled = false;
    generateBtn.innerText = '✨ Generate Notes';
  }
}

// Render Live Interactive In-App Widget in Simulator
function renderLiveWidget(htmlString) {
  // Remove existing widget if present
  const oldRoot = document.getElementById('rn-studio-widget-root');
  if (oldRoot) oldRoot.remove();

  // Create temporary container
  const temp = document.createElement('div');
  temp.innerHTML = htmlString;

  // Extract script and execute
  const scriptTag = temp.querySelector('script');
  widgetContainer.innerHTML = '';
  widgetContainer.appendChild(temp.firstElementChild);

  if (scriptTag) {
    const newScript = document.createElement('script');
    newScript.textContent = scriptTag.textContent;
    document.body.appendChild(newScript);
  }
}

// Initialize on page load
init();
