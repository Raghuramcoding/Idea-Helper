const start = document.querySelector('#start-game'), tap = document.querySelector('#tap-game');
const time = document.querySelector('#time-left'), points = document.querySelector('#game-score'), result = document.querySelector('#game-result');
let interval, endsAt = null, score = 0;
function refreshRound() {
  if (endsAt === null) return;
  const left = Math.max(0, Math.ceil((endsAt - performance.now()) / 1000));
  time.textContent = left;
  if (left > 0) return;
  clearInterval(interval);
  endsAt = null;
  tap.disabled = true;
  start.disabled = false;
  result.textContent = 'Round over — you scored ' + score + '. Try again or change the rules.';
}
start.addEventListener('click', () => {
  score = 0;
  points.textContent = score;
  result.textContent = '';
  endsAt = performance.now() + 10000;
  tap.disabled = false;
  start.disabled = true;
  refreshRound();
  interval = setInterval(refreshRound, 1000);
});
tap.addEventListener('click', () => {
  refreshRound();
  if (endsAt !== null) points.textContent = ++score;
});
document.addEventListener('visibilitychange', refreshRound);
