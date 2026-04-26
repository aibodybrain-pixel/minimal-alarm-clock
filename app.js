const clockEl = document.getElementById('clock');
const alarmInput = document.getElementById('alarm-input');
const toggleBtn = document.getElementById('toggle-btn');
const statusEl = document.getElementById('status');

let alarmTime = null;
let isRinging = false;
let audioCtx = null;
let oscillator = null;

function pad(n) {
  return String(n).padStart(2, '0');
}

function tick() {
  const now = new Date();
  const h = pad(now.getHours());
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  clockEl.textContent = `${h}:${m}:${s}`;

  if (alarmTime && !isRinging) {
    const current = `${h}:${m}`;
    if (current === alarmTime && s === '00') {
      triggerAlarm();
    }
  }
}

function triggerAlarm() {
  isRinging = true;
  statusEl.textContent = 'アラーム鳴動中...';
  statusEl.classList.add('ringing');
  toggleBtn.textContent = '止める';
  toggleBtn.classList.add('active');
  startBeep();
}

function startBeep() {
  audioCtx = new AudioContext();
  function beep() {
    if (!isRinging) return;
    oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.4);
    oscillator.onended = () => {
      if (isRinging) setTimeout(beep, 600);
    };
  }
  beep();
}

function stopAlarm() {
  isRinging = false;
  alarmTime = null;
  alarmInput.value = '';
  statusEl.textContent = '';
  statusEl.classList.remove('ringing');
  toggleBtn.textContent = 'セット';
  toggleBtn.classList.remove('active');
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
}

toggleBtn.addEventListener('click', () => {
  if (isRinging) {
    stopAlarm();
    return;
  }
  if (alarmTime) {
    stopAlarm();
    return;
  }
  const val = alarmInput.value;
  if (!val) {
    statusEl.textContent = '時刻を入力してください';
    return;
  }
  alarmTime = val;
  toggleBtn.textContent = 'キャンセル';
  toggleBtn.classList.add('active');
  statusEl.textContent = `${val} にアラームをセット`;
});

setInterval(tick, 1000);
tick();
