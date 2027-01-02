'use strict';
// Assign new JSON metric keys to a group here; unlisted keys appear under Other.
const metricGroups = [
  ['US Stock Indices', ['s_and_p', 'nasdaq', 'dow_jones', 'ft_wilshire_5000']],
  ['Small Cap', ['russell_2000']],
  ['U.S. Sectors', ['us_energy_equities', 'us_technology', 'us_healthcare', 'us_financials', 'us_materials', 'us_communication_services', 'us_consumer_discretionary', 'us_consumer_staples', 'us_utilities', 'us_industrials']],
  ['International Indices', ['msci_eafe']],
  ['Rates', ['us_10_year_treasury', 'bloomberg_us_aggregate', 'us_3_month_treasury_bill']],
  ['Real Estate', ['us_reits']],
  ['Commodities', ['Gold', 'copper', 'silver', 'wti_crude', 'henry_hub_gas']],
  ['Currencies', ['dxy']],
  ['Digital Assets', ['btc', 'eth', 'xrp']]
];
function groupMetrics(keys) {
  const assigned = new Set(metricGroups.flatMap(([, members]) => members));
  return [...metricGroups.map(([name, members]) => [name, members.filter(key => keys.includes(key))]), ['Other', keys.filter(key => !assigned.has(key))]].filter(([, members]) => members.length);
}

function updateSelectAll() {
  const checkbox = document.getElementById('select-all');
  const selected = keys.filter(key => visible.has(key)).length;
  checkbox.disabled = keys.length === 0;
  checkbox.checked = keys.length > 0 && selected === keys.length;
  checkbox.indeterminate = selected > 0 && selected < keys.length;
}

// Keep report titles consistent as the selected measures and years change.
function updateReportHeading(view, count, start, end, year) {
  const titles = {table:'Table view', timeline:'Timeline', comparison:'Comparison', growth:'Growth of $100', heatmap:'Heatmap'};
  const title = titles[view];
  const measureText = `<span class="report-dynamic-value">${count}</span> ${count === 1 ? 'metric' : 'metrics'} analyzed`;
  let period;
  if (view === 'comparison') period = `in <span class="report-dynamic-value">${year}</span>`;
  else if (start > end) period = 'Choose a valid year range';
  else {
    const years = end - start + 1;
    period = `over <span class="report-dynamic-value">${years}</span> ${years === 1 ? 'year' : 'years'}`;
  }
  document.querySelector('.report-heading .title-main').textContent = title;
  document.getElementById('view-description').innerHTML = start > end && view !== 'comparison' ? period : `${measureText} ${period}`;
  document.title = `${title} — Key Economic Measures`;
}

function createGroupHeading(group, members, visible, onChange) {
  const heading = document.createElement('h3');
  heading.className = 'filter-group';
  const checkbox = document.createElement('input');
  const selected = members.filter(key => visible.has(key)).length;
  checkbox.type = 'checkbox';
  checkbox.className = 'group-select';
  checkbox.setAttribute('aria-label', `Select ${group}`);
  checkbox.checked = selected === members.length;
  checkbox.indeterminate = selected > 0 && selected < members.length;
  checkbox.addEventListener('change', () => onChange(members, checkbox.checked));
  heading.append(document.createTextNode(group), checkbox);
  return heading;
}

function setupThemeSettings() {
  const link = document.getElementById('flat-theme');
  const darkLink = document.getElementById('dark-theme');
  const topbar = document.querySelector('.sidebar-topbar');
  if (!link || !topbar || document.getElementById('theme-settings')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-settings-button';
  button.setAttribute('aria-label', 'Report appearance settings');
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.72l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
  topbar.append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'theme-settings';
  dialog.innerHTML = '<div class="dialog-heading"><h2>Report appearance</h2><button type="button" class="theme-close" aria-label="Close appearance settings">×</button></div><label class="theme-choice">Layout <select id="theme-layout"><option value="flat">Divider</option><option value="cards">Cards</option></select></label><label class="theme-choice">Color scheme <select id="theme-color"><option value="auto">Auto</option><option value="light">Light</option><option value="dark">Dark</option><option value="mike">Mike Mode</option></select></label><button type="button" class="copy-report-link">Copy link</button>';
  document.body.append(dialog);
  const layoutChoice = dialog.querySelector('#theme-layout');
  const colorChoice = dialog.querySelector('#theme-color');
  const close = dialog.querySelector('.theme-close');
  const copyLink = dialog.querySelector('.copy-report-link');
  copyLink.addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); copyLink.textContent = 'Copied!'; setTimeout(() => copyLink.textContent = 'Copy link', 1800); } catch { copyLink.textContent = 'Copy from address bar'; setTimeout(() => copyLink.textContent = 'Copy link', 2500); } });
  const savedValue = localStorage.getItem('yearly-performance-theme');
  const savedLayout = localStorage.getItem('yearly-performance-layout') || 'flat';
  const savedColor = localStorage.getItem('yearly-performance-color') || (savedValue === 'dark' ? 'dark' : 'light');
  const apply = (layout, color) => { const effectiveColor = color === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : color; link.disabled = layout !== 'flat'; darkLink.disabled = effectiveColor !== 'dark' && effectiveColor !== 'mike'; document.body.classList.toggle('flat-theme', layout === 'flat'); document.body.classList.toggle('dark-theme', effectiveColor === 'dark' || effectiveColor === 'mike'); document.body.classList.toggle('mike-theme', effectiveColor === 'mike'); localStorage.setItem('yearly-performance-layout', layout); localStorage.setItem('yearly-performance-color', color); };
  layoutChoice.value = savedLayout;
  colorChoice.value = savedColor;
  apply(savedLayout, savedColor);
  button.addEventListener('click', () => dialog.showModal());
  close.addEventListener('click', () => dialog.close());
  layoutChoice.addEventListener('change', () => apply(layoutChoice.value, colorChoice.value));
  colorChoice.addEventListener('change', () => apply(layoutChoice.value, colorChoice.value));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (localStorage.getItem('yearly-performance-color') === 'auto') apply(layoutChoice.value, 'auto'); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}

function setupChartInfo() {
  const help = document.querySelector('.chart-help');
  const title = document.querySelector('.report-heading h2');
  if (!help || !title || document.getElementById('chart-info-dialog')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'info-button chart-info-button';
  button.setAttribute('aria-label', 'About chart controls');
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  title.append(' ', button);
  const dialog = document.createElement('dialog');
  dialog.id = 'chart-info-dialog';
  dialog.innerHTML = `<div class="dialog-heading"><h2>Chart controls</h2><button type="button" aria-label="Close chart information">×</button></div><p>${help.textContent}</p>`;
  document.body.append(dialog);
  help.hidden = true;
  button.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
