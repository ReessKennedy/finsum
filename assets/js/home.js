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
