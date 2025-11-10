(() => {
  const symbols = ['🍒', '🔔', '⭐', '7️⃣', '🍋', '🍇'];
  const reels = document.querySelectorAll('.reel');
  const spinBtn = document.getElementById('spinBtn');
  const autoBtn = document.getElementById('autoBtn');
  const info = document.getElementById('info');
  const saldoEl = document.getElementById('saldo');
  const autoCountSelect = document.getElementById('autoCount');
  const reloadBtn = document.getElementById('reloadBtn');

  // suara
  const sndSpin = document.getElementById('sndSpin');
  const sndSmallWin = document.getElementById('sndSmallWin');
  const sndJackpot = document.getElementById('sndJackpot');

  // preload semua suara
  [sndSpin, sndSmallWin, sndJackpot].forEach(s => s.load());

  let saldo = 100;
  const biayaSpin = 10;
  let autoMode = false;
  let autoSisa = 0;

  // suara tanpa delay (pakai clone)
  function playSound(sound) {
    const clone = sound.cloneNode();
    clone.play().catch(() => {});
  }

  function buildStrip(reelEl) {
    const strip = reelEl.querySelector('.strip');
    strip.innerHTML = '';
    for (let i = 0; i < 13; i++) {
      const s = document.createElement('div');
      s.className = 'symbol';
      s.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      strip.appendChild(s);
    }
  }
  reels.forEach(r => buildStrip(r));

  function randomResult() {
    return Array.from({ length: 3 }, () => Math.floor(Math.random() * symbols.length));
  }

  function updateSaldo(value) {
    saldo += value;
    saldoEl.textContent = saldo;
  }

  function spin(isAuto = false, callback = () => {}) {
    if (saldo < biayaSpin) {
      info.textContent = '💀 Saldo habis!';
      spinBtn.disabled = true;
      autoBtn.disabled = true;
      reloadBtn.style.display = 'inline-block';
      stopAutoSpin();
      return;
    }

    playSound(sndSpin);
    updateSaldo(-biayaSpin);
    spinBtn.disabled = true;
    info.textContent = '🎡 Berputar...';

    const results = randomResult();

    reels.forEach((reel, i) => {
      const strip = reel.querySelector('.strip');
      strip.innerHTML = '';
      for (let k = 0; k < 10; k++) {
        const s = document.createElement('div');
        s.className = 'symbol';
        s.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        strip.appendChild(s);
      }
      const targetSym = document.createElement('div');
      targetSym.className = 'symbol';
      targetSym.textContent = symbols[results[i]];
      strip.appendChild(targetSym);

      strip.style.transition = 'none';
      strip.style.transform = 'translateY(0)';
      void strip.offsetWidth;

      const symbolHeight = strip.children[0].offsetHeight + 12;
      const move = -((strip.children.length - 1) * symbolHeight - (reel.offsetHeight - symbolHeight) / 2);
      const dur = 3000 + i * 200 + Math.floor(Math.random() * 200);

      strip.style.transition = `transform ${dur}ms cubic-bezier(.2,.9,.2,1)`;
      setTimeout(() => {
        strip.style.transform = `translateY(${move}px)`;
      }, 50 + i * 80);
    });

    const maxWait = 3000 + 2 * 200 + 400;

    setTimeout(() => {
      const final = [];
      reels.forEach(reel => {
        const strip = reel.querySelector('.strip');
        const children = Array.from(strip.children);
        const last = children[children.length - 1];
        final.push(last.textContent);
      });

      let hasil = `Coba lagi — hasil: ${final.join(' ')}`;
      let jedaSetelahMenang = 500;

      if (final[0] === final[1] && final[1] === final[2]) {
        hasil = `🎉 JACKPOT! ${final[0]} ${final[0]} ${final[0]} — +50💰`;
        updateSaldo(50);
        playSound(sndJackpot);
        jedaSetelahMenang = 2500; // pause 2,5 detik setelah jackpot
      } else if (final[0] === final[1] || final[1] === final[2] || final[0] === final[2]) {
        hasil = `✨ Dapat dua sama: ${final.join(' ')} — +20💰`;
        updateSaldo(20);
        playSound(sndSmallWin);
        jedaSetelahMenang = 1500; // pause 1,5 detik setelah menang kecil
      }

      info.textContent = hasil;
      spinBtn.disabled = false;

      if (saldo <= 0) {
        info.textContent = '💀 Game Over — saldo 0.';
        spinBtn.disabled = true;
        autoBtn.disabled = true;
        reloadBtn.style.display = 'inline-block';
        stopAutoSpin();
        return;
      }

      callback(jedaSetelahMenang); // kirim jeda ke auto spin
    }, maxWait);
  }

  function startAutoSpin() {
    if (autoMode) return;
    autoMode = true;
    autoBtn.textContent = '⏹ STOP';
    spinBtn.disabled = true;
    const jumlah = parseInt(autoCountSelect.value);
    autoSisa = jumlah;
    info.textContent = `🔁 Auto Spin dimulai (${jumlah === 9999 ? '∞' : jumlah + 'x'})...`;

    function doAutoSpin() {
      if (!autoMode || saldo <= 0) {
        stopAutoSpin();
        return;
      }

      spin(true, (delayAfterWin) => {
        autoSisa--;
        if (autoSisa <= 0) {
          stopAutoSpin();
          info.textContent += ' ⏹ Auto Spin selesai.';
          return;
        }

        // waktu jeda total = durasi spin (3 detik) + jeda setelah menang
        const totalDelay = 3000 + delayAfterWin;
        setTimeout(() => {
          if (autoMode && saldo > 0) doAutoSpin();
        }, totalDelay);
      });
    }

    doAutoSpin();
  }

  function stopAutoSpin() {
    autoMode = false;
    autoBtn.textContent = 'AUTO SPIN';
    spinBtn.disabled = false;
  }

  function isiUlangGratis() {
    saldo = 100;
    saldoEl.textContent = saldo;
    info.textContent = '💸 Saldo diisi ulang ke 100!';
    spinBtn.disabled = false;
    autoBtn.disabled = false;
    reloadBtn.style.display = 'none';
  }

  reloadBtn.addEventListener('click', isiUlangGratis);
  autoBtn.addEventListener('click', () => {
    if (autoMode) stopAutoSpin();
    else startAutoSpin();
  });
  spinBtn.addEventListener('click', () => spin(false));
})();