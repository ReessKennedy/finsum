'use strict';

function updateLocalClock() {
  const now = new Date();
  const pad = value => String(value).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${now.getHours() % 12 || 12}:${pad(now.getMinutes())} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
  const clock = document.getElementById('local-clock');
  clock.dateTime = now.toISOString();
  clock.textContent = `${date} · ${time}`;
}

updateLocalClock();
setInterval(updateLocalClock, 1000);

applyColorTheme(getSavedColorTheme());
const themeCards = [...document.querySelectorAll('.theme-card')];
function syncThemeCards() {
  const selected = getSavedColorTheme();
  for (const card of themeCards) {
    card.setAttribute('aria-pressed', String(card.dataset.theme === selected));
  }
}
for (const card of themeCards) card.addEventListener('click', () => {
  applyColorTheme(card.dataset.theme);
  syncThemeCards();
});
syncThemeCards();
window.addEventListener('finsum-theme-change', syncThemeCards);

async function inlineHeroChart() {
  const figure = document.querySelector('.hero-chart');
  const image = figure?.querySelector('img');
  if (!figure || !image) return;
  try {
    const response = await fetch(image.src);
    if (!response.ok) return;
    figure.innerHTML = await response.text();
  } catch {
    // Keep the image fallback when the chart cannot be inlined.
  }
}

inlineHeroChart();
