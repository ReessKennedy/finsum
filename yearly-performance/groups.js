'use strict';
// Assign new JSON metric keys to a group here; unlisted keys appear under Other.
const metricGroups = [
  ['US Stock Indices', ['s_and_p', 'nasdaq', 'dow_jones', 'ft_wilshire_5000']],
  ['Small Cap', ['russell_2000']],
  ['U.S. Sectors', ['us_energy_equities', 'us_technology', 'us_healthcare', 'us_financials', 'us_materials', 'us_communication_services', 'us_consumer_discretionary', 'us_consumer_staples', 'us_utilities', 'us_industrials']],
  ['International Indices', ['msci_eafe']],
  ['Rates', ['us_10_year_treasury']],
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
  const heading = document.querySelector('.report-heading');
  if (!link || !heading || document.getElementById('theme-settings')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-settings-button';
  button.setAttribute('aria-label', 'Report appearance settings');
  button.textContent = '⚙';
  heading.append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'theme-settings';
  dialog.innerHTML = '<div class="dialog-heading"><h2>Report appearance</h2><button type="button" class="theme-close" aria-label="Close appearance settings">×</button></div><label class="theme-choice">Layout <select id="theme-choice"><option value="cards">Cards</option><option value="flat">Divider</option></select></label>';
  document.body.append(dialog);
  const choice = dialog.querySelector('#theme-choice');
  const close = dialog.querySelector('.theme-close');
  const saved = localStorage.getItem('yearly-performance-theme') === 'flat' ? 'flat' : 'cards';
  const apply = theme => { link.disabled = theme !== 'flat'; document.body.classList.toggle('flat-theme', theme === 'flat'); localStorage.setItem('yearly-performance-theme', theme); };
  choice.value = saved;
  apply(saved);
  button.addEventListener('click', () => dialog.showModal());
  close.addEventListener('click', () => dialog.close());
  choice.addEventListener('change', () => apply(choice.value));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
