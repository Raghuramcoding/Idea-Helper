const time = document.querySelector('#practice-time'), toggle = document.querySelector('#practice-toggle');
let elapsed = 0, startedAt = null, interval;
function refreshTime() {
  const runningMs = startedAt === null ? 0 : performance.now() - startedAt;
  const seconds = Math.floor((elapsed + runningMs) / 1000);
  time.textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
}
toggle.addEventListener('click', () => {
  if (startedAt === null) {
    startedAt = performance.now();
    toggle.textContent = 'Pause practice';
    interval = setInterval(refreshTime, 250);
  } else {
    elapsed += performance.now() - startedAt;
    startedAt = null;
    clearInterval(interval);
    toggle.textContent = 'Resume practice';
  }
  refreshTime();
});
document.addEventListener('visibilitychange', refreshTime);
document.querySelector('#practice-focus').addEventListener('input', event => {
  document.querySelector('#practice-message').textContent = event.target.value ? 'Focus: ' + event.target.value : '';
});
