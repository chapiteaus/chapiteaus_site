(function () {
  const PASS = 'qwertyasdf';
  const input = document.getElementById('safe-input');
  const btn = document.getElementById('safe-btn');
  const msg = document.getElementById('safe-msg');
  const dial = document.getElementById('safe-dial');

  let dialRotation = 0;
  let timerId = null;

  function tryOpen() {
    if (input.value.trim().toLowerCase() === PASS) {
      dialRotation += 720;
      dial.style.transform = `rotate(${dialRotation}deg)`;

      clearTimeout(timerId);
      msg.textContent = 'ПРОМОКОД: YOUDIDTHAT! — скидка 30%';
      msg.className = 'safe-hint ok promo';
      input.value = '';

      timerId = setTimeout(() => {
        msg.textContent = 'заперто';
        msg.className = 'safe-hint';
      }, 10000);
    } else {
      msg.textContent = 'неверный код';
      msg.className = 'safe-hint err';
      input.value = '';
      clearTimeout(timerId);
      setTimeout(() => {
        if (msg.textContent === 'неверный код') {
          msg.textContent = 'заперто';
          msg.className = 'safe-hint';
        }
      }, 1500);
    }
  }

  btn.addEventListener('click', tryOpen);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') tryOpen(); });
})();