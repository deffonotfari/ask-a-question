'use strict';
const question = document.querySelector('#question');
const date = document.querySelector('#date');
const countdown = document.querySelector('#countdown');
let bank = [];
let displayedDay;
// A fixed seeded shuffle gives everyone the same daily sequence.
function shuffle(items) {
  const result = [...items];
  let seed = 172903;
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function dayNumber(now) {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}
function update() {
  const now = new Date();
  const day = dayNumber(now);
  if (day !== displayedDay) {
    date.textContent = new Intl.DateTimeFormat('en-GB', {dateStyle: 'full'}).format(now);
    if (bank.length) {
      question.textContent = bank[((day % bank.length) + bank.length) % bank.length];
      displayedDay = day;
    }
  }
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const seconds = Math.max(0, Math.ceil((midnight - now) / 1000));
  countdown.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}
async function init() {
  try {
    const response = await fetch('./questions.json');
    if (!response.ok) throw new Error('Question bank unavailable');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid question bank');
    bank = shuffle(data.filter(q => typeof q === 'string' && q.trim()));
    if (!bank.length) throw new Error('Empty question bank');
    update();
  } catch (error) {
    question.textContent = 'Unable to load today’s question. Please refresh or open the site through GitHub Pages.';
    console.error(error);
  }
}
update();
init();
setInterval(update, 1000);
document.addEventListener('visibilitychange', update);
