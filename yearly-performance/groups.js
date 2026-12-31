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
  heading.append(checkbox, document.createTextNode(group));
  return heading;
}
