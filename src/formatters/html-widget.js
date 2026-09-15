import { humanizeDescription, generateExecutiveSummary } from '../humanizer.js';

/**
 * Generates an embeddable, standalone HTML/JS "What's New" widget for SaaS applications.
 */
export function formatHtmlWidget({
  version = 'v1.0.0',
  title = "What's New",
  categories = [],
  authors = [],
  brandColor = '#3b82f6',
  theme = 'dark'
}) {
  const summary = generateExecutiveSummary({ version, categories, authors });

  const categoryBlocks = categories.map(cat => {
    const listItems = cat.items.map(item => {
      const desc = humanizeDescription(item.cleanDescription, item.scope);
      return `
        <li style="margin-bottom: 8px; line-height: 1.5; font-size: 13px; color: ${theme === 'dark' ? '#cbd5e1' : '#334155'};">
          ${desc}
          ${item.breakingReason ? `<div style="margin-top: 4px; font-size: 11px; color: #f87171; background: rgba(239, 68, 68, 0.1); padding: 4px 8px; border-radius: 4px;">⚠️ ${item.breakingReason}</div>` : ''}
        </li>
      `;
    }).join('');

    return `
      <div style="margin-bottom: 16px;">
        <h4 style="display: flex; items-center; gap: 6px; margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: ${theme === 'dark' ? '#f1f5f9' : '#0f172a'}; text-transform: uppercase; letter-spacing: 0.05em;">
          <span>${cat.definition.icon}</span> ${cat.definition.title}
        </h4>
        <ul style="margin: 0; padding-left: 18px;">
          ${listItems}
        </ul>
      </div>
    `;
  }).join('');

  return `<!-- ReleaseNote Studio In-App "What's New" Widget -->
<div id="rn-studio-widget-root">
  <!-- Trigger Button / Badge -->
  <button id="rn-studio-trigger" style="
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: ${brandColor};
    color: #ffffff;
    border: none;
    border-radius: 9999px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transition: transform 0.15s ease;
  " onmouseover="this.style.transform='scale(1.03)'" onmouseout="this.style.transform='scale(1)'">
    <span>✨</span>
    <span>What's New</span>
    <span style="background: #ef4444; color: #fff; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 9999px;">${version}</span>
  </button>

  <!-- Modal Backdrop & Dialog -->
  <div id="rn-studio-modal" style="
    display: none;
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    align-items: center;
    justify-content: center;
    padding: 16px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  ">
    <div style="
      background: ${theme === 'dark' ? '#0f172a' : '#ffffff'};
      color: ${theme === 'dark' ? '#f8fafc' : '#0f172a'};
      border: 1px solid ${theme === 'dark' ? '#1e293b' : '#e2e8f0'};
      border-radius: 16px;
      width: 100%;
      max-width: 520px;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      overflow: hidden;
      animation: rnFadeIn 0.2s ease-out;
    ">
      <!-- Modal Header -->
      <div style="padding: 18px 20px; border-bottom: 1px solid ${theme === 'dark' ? '#1e293b' : '#e2e8f0'}; display: flex; justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 18px;">🚀</span>
          <div>
            <h3 style="margin: 0; font-size: 15px; font-weight: 700;">${title} (${version})</h3>
            <span style="font-size: 11px; color: ${theme === 'dark' ? '#94a3b8' : '#64748b'};">${new Date().toLocaleDateString()}</span>
          </div>
        </div>
        <button id="rn-studio-close-btn" style="background: transparent; border: none; font-size: 16px; color: #94a3b8; cursor: pointer; padding: 4px;">✕</button>
      </div>

      <!-- Modal Body -->
      <div style="padding: 20px; overflow-y: auto; flex: 1;">
        <p style="font-size: 13px; line-height: 1.5; margin: 0 0 16px 0; color: ${theme === 'dark' ? '#94a3b8' : '#64748b'}; background: ${theme === 'dark' ? '#1e293b' : '#f1f5f9'}; padding: 10px 14px; border-radius: 8px;">
          ${summary}
        </p>
        ${categoryBlocks}
      </div>

      <!-- Modal Footer -->
      <div style="padding: 12px 20px; border-top: 1px solid ${theme === 'dark' ? '#1e293b' : '#e2e8f0'}; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b;">
        <span>ReleaseNote Studio</span>
        <button id="rn-studio-gotit-btn" style="background: ${brandColor}; color: #fff; border: none; border-radius: 6px; padding: 6px 14px; font-size: 12px; font-weight: 600; cursor: pointer;">
          Got it!
        </button>
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  const trigger = document.getElementById('rn-studio-trigger');
  const modal = document.getElementById('rn-studio-modal');
  const closeBtn = document.getElementById('rn-studio-close-btn');
  const gotItBtn = document.getElementById('rn-studio-gotit-btn');

  function openModal() { modal.style.display = 'flex'; }
  function closeModal() { modal.style.display = 'none'; }

  trigger.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  gotItBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function(e) { if (e.target === modal) closeModal(); });
})();
</script>
`;
}
