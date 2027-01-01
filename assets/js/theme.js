'use strict';

const colorThemeKey = 'yearly-performance-color';

function getSavedColorTheme() {
  const legacy = localStorage.getItem('yearly-performance-theme');
  const saved = localStorage.getItem(colorThemeKey) || (legacy === 'dark' ? 'dark' : 'light');
  return ['light', 'dark', 'mike'].includes(saved) ? saved : 'light';
}

function applyColorTheme(color) {
  const selected = ['light', 'dark', 'mike'].includes(color) ? color : 'light';
  const darkLink = document.getElementById('dark-theme');
  if (darkLink) darkLink.disabled = selected !== 'dark' && selected !== 'mike';
  document.body.classList.toggle('dark-theme', selected === 'dark' || selected === 'mike');
  document.body.classList.toggle('mike-theme', selected === 'mike');
  localStorage.setItem(colorThemeKey, selected);
  window.dispatchEvent(new CustomEvent('finsum-theme-change', {detail: {color: selected}}));
  return selected;
}

function setupSharedThemeSettings({topbarSelector = '.sidebar-topbar', heading = 'Report appearance', includeLayout = false} = {}) {
  const topbar = document.querySelector(topbarSelector);
  if (!topbar || document.getElementById('theme-settings')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-settings-button';
  button.setAttribute('aria-label', `${heading} settings`);
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15.08a2 2 0 0 0-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
  topbar.append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'theme-settings';
  dialog.innerHTML = `<div class="dialog-heading"><h2>${heading}</h2><button type="button" class="theme-close" aria-label="Close appearance settings">×</button></div>${includeLayout ? '<label class="theme-choice">Layout <select id="theme-layout"><option value="cards">Cards</option><option value="flat">Divider</option></select></label>' : ''}<label class="theme-choice">Color scheme <select id="theme-color"><option value="light">Light</option><option value="dark">Dark</option><option value="mike">Mike Mode</option></select></label>`;
  document.body.append(dialog);
  const colorChoice = dialog.querySelector('#theme-color');
  const layoutChoice = dialog.querySelector('#theme-layout');
  const apply = () => {
    if (layoutChoice) {
      const layoutLink = document.getElementById('flat-theme');
      if (layoutLink) layoutLink.disabled = layoutChoice.value !== 'flat';
      document.body.classList.toggle('flat-theme', layoutChoice.value === 'flat');
      localStorage.setItem('yearly-performance-layout', layoutChoice.value);
    }
    applyColorTheme(colorChoice.value);
  };
  if (layoutChoice) layoutChoice.value = localStorage.getItem('yearly-performance-layout') || 'cards';
  colorChoice.value = getSavedColorTheme();
  apply();
  button.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.theme-close').addEventListener('click', () => dialog.close());
  colorChoice.addEventListener('change', apply);
  layoutChoice?.addEventListener('change', apply);
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
