'use strict';
document.title = 'Key Economic Measures (1921-Present)';
document.querySelector('.report-heading h2').innerHTML = '<span class="title-main">Table view</span>';
setupThemeSettings();
const names = {s_and_p:'S&P 500', nasdaq:'Nasdaq', russell_2000:'Russell 2000', dow_jones:'Dow Jones', ft_wilshire_5000:'FT Wilshire 5000', msci_eafe:'MSCI EAFE', us_10_year_treasury:'US 10-year Treasury Total Return', bloomberg_us_aggregate:'Bloomberg US Aggregate', us_3_month_treasury_bill:'3-month Treasury Bills', btc:'Bitcoin', Gold:'Gold', dxy:'US Dollar Index', us_reits:'US REITs', eth:'Ethereum', xrp:'XRP', copper:'Copper', silver:'Silver',wti_crude:'WTI Crude',henry_hub_gas:'Henry Hub Gas',us_energy_equities:'US Energy Equities',us_technology:'US Technology',us_healthcare:'US Healthcare',us_financials:'US Financials',us_materials:'US Materials',us_communication_services:'US Communication Services',us_consumer_discretionary:'US Consumer Discretionary',us_consumer_staples:'US Consumer Staples',us_utilities:'US Utilities',us_industrials:'US Industrials'};
const descriptions = {
  s_and_p: 'The S&P 500 is an index of large publicly traded US companies. It is commonly used as a broad measure of US large-company stock performance.',
  nasdaq: 'The Nasdaq is a stock-market index associated with companies listed on the Nasdaq exchange. It includes companies from several industries and is often associated with technology stocks. Check the source to see which Nasdaq index this series tracks.',
  russell_2000: 'The Russell 2000 is an index of smaller publicly traded US companies. It is commonly used to follow the performance of US small-cap stocks.',
  dow_jones: 'The Dow Jones Industrial Average is an index of 30 large US companies. It is price-weighted, so stocks with higher share prices have a larger influence on the index.',
  ft_wilshire_5000: 'The FT Wilshire 5000 is a broad US stock market index designed to represent a wide range of publicly traded US companies, including companies of different sizes.',
  msci_eafe: 'The MSCI EAFE Index measures stocks in developed markets outside the US and Canada, covering countries in Europe, Australasia, and the Far East.',
  us_10_year_treasury: 'Annual total return for a 10-year US Treasury bond benchmark, including coupon income and price movement. This is a bond return, not the quoted 10-year Treasury yield.',
  bloomberg_us_aggregate: 'Annual total return for the Bloomberg US Aggregate Bond Index, a broad benchmark of investment-grade, US dollar-denominated taxable bonds, including Treasuries, corporate bonds, and securitized bonds. Historical returns are backfilled to 1976.',
  us_3_month_treasury_bill: 'Annual return for 3-month US Treasury bills, using NYU Stern’s published average bill rate for each year as a practical measure of what an investor would have earned. Available from 1928.',
  btc: 'Bitcoin is a digital asset that operates on a decentralized network. Its market price can change substantially over short and long periods.',
  Gold: 'Gold is a precious metal traded globally as a commodity and held by investors and central banks. Its price can be influenced by interest rates, currencies, demand, and market conditions.',
  us_reits: 'US real estate investment trusts (REITs) are companies that own, operate, or finance income-producing real estate. Check the source for the specific index and return measure used in this series.',
  eth: 'Ether (ETH) is the native digital asset of the Ethereum network. It is used to pay network fees and can be traded as an investment.',
  xrp: 'XRP is a digital asset native to the XRP Ledger, a decentralized network used for transferring value.',
  copper: 'Copper is an industrial metal used in electrical equipment, construction, and manufacturing. Its price is influenced by supply and industrial demand.',
  silver: 'Silver is a precious metal used both as an investment and in industrial applications, including electronics and solar panels.',
  dxy: 'The US Dollar Index (DXY) measures the value of the US dollar against a basket of major foreign currencies. The euro has the largest weight in the basket.'
};
const shortNames = {ft_wilshire_5000:'WSHIRE 5000', russell_2000:'Russ 2000', us_10_year_treasury:'US 10-year', bloomberg_us_aggregate:'US Aggregate', us_3_month_treasury_bill:'3-month T-bills', dxy:'DXY', us_energy_equities:'Energy Equities', us_technology:'Technology', us_healthcare:'Healthcare', us_financials:'Financials', us_materials:'Materials', us_communication_services:'Communication', us_consumer_discretionary:'Cons Dis', us_consumer_staples:'Cons Staples', us_utilities:'Utilities', us_industrials:'Industrials'};
const $ = id => document.getElementById(id);
let rows = [], keys = [], visible = new Set(), selectedYear = null;
// Triangle icons adapted from Lucide (ISC license): https://lucide.dev/license
const icon = direction => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${direction === 'up' ? 'M12 3 2 21h20L12 3z' : 'M12 21 2 3h20L12 21z'}"/></svg>`;
function render() {
  updateSelectAll();
  $('columns').replaceChildren();
  for (const [group, members] of groupMetrics(keys)) {
    $('columns').append(createGroupHeading(group, members, visible, (groupMembers, checked) => { groupMembers.forEach(key => checked ? visible.add(key) : visible.delete(key)); render(); scheduleSave(); }));
    for (const key of members) {
    const label = document.createElement('label'), checkbox = document.createElement('input');
    checkbox.type = 'checkbox'; checkbox.checked = visible.has(key);
    checkbox.addEventListener('change', () => { checkbox.checked ? visible.add(key) : visible.delete(key); render(); scheduleSave(); });
    label.append(checkbox, document.createTextNode(shortNames[key] || names[key] || key.replaceAll('_', ' '))); $('columns').append(label);
    }
  }
  const selected = keys.filter(k => visible.has(k));
  updateReportHeading('table', selected.length, Number($('table-from').value), Number($('table-to').value));
  const header = document.createElement('tr');
  for (const key of [null, ...selected]) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = key === null ? 'Year' : (shortNames[key] || names[key] || key.replaceAll('_', ' ')); if (key) { const button = document.createElement('button'); button.type = 'button'; button.className = 'info-button'; button.setAttribute('aria-label', `About ${names[key] || key}`); button.textContent = 'ⓘ'; button.addEventListener('click', () => { $('metric-title').textContent = names[key] || key.replaceAll('_', ' '); $('metric-description').textContent = descriptions[key] || 'No description is available for this metric yet.'; $('metric-dialog').showModal(); }); th.append(' ', button); } header.append(th); }
  $('table-head').replaceChildren(header);
  const filteredRows = rows.filter(row => Number(row.title) >= Number($('table-from')?.value || 0) && Number(row.title) <= Number($('table-to')?.value || Infinity));
  if (selectedYear !== null && !filteredRows.some(row => Number(row.title) === selectedYear)) closeYearComparison();
  const fragment = document.createDocumentFragment();
  for (const row of filteredRows) {
    const tr = document.createElement('tr'); tr.className = 'table-data-row'; tr.dataset.year = row.title; tr.tabIndex = 0; tr.setAttribute('aria-label', `Compare metrics in ${row.title}`); tr.setAttribute('aria-pressed', String(Number(row.title) === selectedYear));
    tr.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openYearComparison(Number(row.title)); } });
    const year = document.createElement('td'); year.textContent = row.title; tr.append(year);
    for (const key of selected) {
      const td = document.createElement('td'), val = row[key];
      if (typeof val !== 'number' || !Number.isFinite(val)) { td.textContent = '—'; td.className = 'missing'; }
      else { const span = document.createElement('span'); span.className = 'value ' + (val > 0 ? 'positive' : val < 0 ? 'negative' : ''); span.append(document.createTextNode(new Intl.NumberFormat('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}).format(val))); const indicator = document.createElement('span'); indicator.className = 'indicator'; if (val !== 0) indicator.innerHTML = icon(val > 0 ? 'up' : 'down'); span.append(indicator); td.append(span); }
      tr.append(td);
    }
    fragment.append(tr);
  }
  $('table-body').replaceChildren(fragment);
  if (selectedYear !== null) renderYearComparison(selectedYear);
}
function closeYearComparison() { selectedYear = null; $('year-comparison-panel').hidden = true; document.querySelector('main').classList.remove('year-comparison-open'); document.querySelectorAll('.table-data-row[aria-pressed="true"]').forEach(row => row.setAttribute('aria-pressed', 'false')); }
function openYearComparison(year) { selectedYear = year; $('year-comparison-panel').hidden = false; document.querySelector('main').classList.add('year-comparison-open'); document.querySelectorAll('.table-data-row').forEach(row => row.setAttribute('aria-pressed', String(row.getAttribute('aria-label') === `Compare metrics in ${year}`))); renderYearComparison(year); }
function renderYearComparison(year) {
  alignYearComparison();
  const row = rows.find(item => Number(item.title) === year), selected = keys.filter(key => visible.has(key)); if (!row) return;
  $('year-comparison-summary').textContent = `${year} · ${selected.length} selected ${selected.length === 1 ? 'metric' : 'metrics'}`;
  const container = $('year-comparison-chart'); container.replaceChildren();
  if (!selected.length) { const empty = document.createElement('p'); empty.className = 'chart-empty'; empty.textContent = 'Select at least one metric to display the comparison.'; container.append(empty); return; }
  const entries = selected.map(key => ({name: names[key] || key.replaceAll('_', ' '), value: row[key]}));
  entries.sort((a, b) => { const av = typeof a.value === 'number' && Number.isFinite(a.value), bv = typeof b.value === 'number' && Number.isFinite(b.value); return av && bv ? b.value - a.value : av ? -1 : bv ? 1 : a.name.localeCompare(b.name); });
  const extent = Math.max(1, ...entries.map(entry => typeof entry.value === 'number' && Number.isFinite(entry.value) ? Math.abs(entry.value) : 0));
  const chart = document.createElement('div'); chart.className = 'comparison-chart comparison-chart-panel'; chart.setAttribute('aria-label', `Selected metrics in ${year}, sorted from highest to lowest`); const heading = document.createElement('h3'); heading.textContent = `${year} comparison – ${selected.length} ${selected.length === 1 ? 'metric' : 'metrics'}`; chart.append(heading);
  for (const {name, value} of entries) { const valid = typeof value === 'number' && Number.isFinite(value), item = document.createElement('div'); item.className = 'comparison-row'; const label = document.createElement('span'); label.className = 'comparison-name'; label.textContent = name; const track = document.createElement('span'); track.className = 'comparison-track'; if (valid) { const bar = document.createElement('span'); bar.className = `comparison-bar ${value < 0 ? 'comparison-negative' : 'comparison-positive'}`; bar.style.width = `${Math.abs(value) / extent * 50}%`; bar.style.left = value < 0 ? `${50 - Math.abs(value) / extent * 50}%` : '50%'; track.append(bar); } const amount = document.createElement('span'); amount.className = 'comparison-value'; amount.textContent = valid ? `${value > 0 ? '+' : ''}${new Intl.NumberFormat('en-US', {maximumFractionDigits: 2}).format(value)}%` : '—'; item.append(label, track, amount); chart.append(item); }
  container.append(chart);
}
function scheduleSave() {
  try { reportSettings.set('visibleColumns', keys.filter(k => visible.has(k))); $('save-status').textContent = 'Column selection saved.'; }
  catch { $('save-status').textContent = 'Could not save column selection.'; }
}
$('close-dialog').addEventListener('click', () => $('metric-dialog').close());
$('metric-dialog').addEventListener('click', event => { if (event.target === $('metric-dialog')) $('metric-dialog').close(); });
$('close-year-comparison').addEventListener('click', closeYearComparison);
function alignYearComparison() {
  const top = Math.max(0, document.querySelector('.report-body').getBoundingClientRect().top);
  $('year-comparison-panel').style.setProperty('--comparison-table-top', `${top}px`);
}
new ResizeObserver(alignYearComparison).observe(document.querySelector('.unified-header'));
window.addEventListener('resize', alignYearComparison);
window.addEventListener('scroll', alignYearComparison, {passive:true});
$('table-body').addEventListener('click', event => { const row = event.target.closest('.table-data-row'); if (row) openYearComparison(Number(row.dataset.year)); });
$('select-all').addEventListener('change', event => { visible = event.target.checked ? new Set(keys) : new Set(); render(); scheduleSave(); });
(async () => { try {
  const response = await fetch('../../../data/yearly-data.json', {cache:'no-store'}); if (!response.ok) throw new Error('Could not load yearly-data.json.');
  const data = await response.json(); if (!Array.isArray(data)) throw new Error('The JSON must contain an array of yearly records.');
  rows = data.filter(r => r && /^\d{4}$/.test(String(r.title))).sort((a,b) => Number(b.title)-Number(a.title));
  keys = [...new Set(rows.flatMap(row => Object.keys(row).filter(k => k !== 'title')))];
  visible = new Set(keys);
  try { const saved = reportSettings.get('visibleColumns'); if (Array.isArray(saved)) visible = new Set(saved.filter(k => keys.includes(k))); } catch { $('save-status').textContent = 'Could not load saved settings.'; }
  const params = new URLSearchParams(location.search);
  const years = rows.map(row => String(row.title)).sort();
  for (const [id, param, fallback] of [['table-from','from',years[0]],['table-to','to',years.at(-1)]]) {
    const select = $(id); if (!select) continue;
    for (const year of years) select.add(new Option(year, year));
    select.value = years.includes(params.get(param)) ? params.get(param) : fallback;
    select.addEventListener('change', () => {
      if ($('table-from').value > $('table-to').value) $(id === 'table-from' ? 'table-to' : 'table-from').value = select.value;
      const url = new URL(location.href); url.searchParams.set('from',$('table-from').value); url.searchParams.set('to',$('table-to').value); history.replaceState(null,'',url); render();
    });
  }
  render();
} catch (error) { $('message').textContent = `Unable to load report: ${error.message}`; } })();
