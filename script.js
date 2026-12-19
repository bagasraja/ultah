(() => {
  'use strict';

  const cfg = typeof birthdayConfig === 'object' && birthdayConfig ? birthdayConfig : {};
  const $ = (id) => document.getElementById(id);

  // Button di halaman ini hanya memicu aksi, bukan submit form.
  document.querySelectorAll('button').forEach((button) => { button.type = 'button'; });

  // Nama, tanggal, umur, dan surat dari config.
  const colors = cfg.colors && typeof cfg.colors === 'object' ? cfg.colors : {};
  Object.entries({ cream: '--cream', ink: '--ink', coral: '--coral', yellow: '--yellow', mint: '--mint', lavender: '--lav' }).forEach(([key, variable]) => {
    if (typeof colors[key] === 'string' && colors[key].trim()) document.documentElement.style.setProperty(variable, colors[key]);
  });
  const rawName = String(cfg.partnerName ?? '');
  const name = rawName.trim() ? rawName : 'kamu';
  $('gate-name').textContent = name;
  $('hero-name').textContent = name;
  $('hero-date').textContent = String(cfg.date ?? '');
  $('hero-age').textContent = String(cfg.age ?? '');
  $('love-letter').textContent = String(cfg.loveLetter ?? '');

  // Galeri foto.
  const photoBoard = $('photo-board');
  const photos = Array.isArray(cfg.photos) ? cfg.photos : [];

  function makePlaceholder(index) {
    const placeholder = document.createElement('div');
    placeholder.className = 'photo-placeholder';
    placeholder.setAttribute('role', 'img');
    placeholder.textContent = `Foto ${index + 1} belum ditambahkan`;
    return placeholder;
  }

  photos.forEach((photo, index) => {
    const item = photo && typeof photo === 'object' ? photo : {};
    const captionText = String(item.caption ?? '');
    const src = typeof item.src === 'string' ? item.src.trim() : '';

    const frame = document.createElement('figure');
    frame.className = 'photo-frame';

    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = captionText;
      img.loading = 'lazy';
      img.addEventListener('error', () => img.replaceWith(makePlaceholder(index)), { once: true });
      frame.append(img);
    } else {
      frame.append(makePlaceholder(index));
    }

    const caption = document.createElement('figcaption');
    caption.className = 'photo-caption';
    caption.textContent = captionText;
    frame.append(caption);
    photoBoard.append(frame);
  });

  if (!photos.length) {
    const empty = document.createElement('p');
    empty.className = 'gallery-empty';
    empty.textContent = 'Belum ada foto untuk ditampilkan.';
    photoBoard.append(empty);
  }

  // Alasan sayang, bisa satu, banyak, atau kosong.
  const reasonNote = $('reason-note');
  const reasonButton = $('reason-button');
  const reasonCount = $('reason-count');
  const reasons = Array.isArray(cfg.reasons) ? cfg.reasons.map((reason) => String(reason ?? '')) : [];
  let reasonIndex = 0;

  function showReason() {
    reasonNote.textContent = reasons[reasonIndex];
    reasonCount.textContent = `${reasonIndex + 1} / ${reasons.length}`;
  }

  if (reasons.length) {
    showReason();
    reasonButton.addEventListener('click', () => {
      reasonIndex = (reasonIndex + 1) % reasons.length;
      showReason();
    });
  } else {
    reasonNote.textContent = 'Belum ada alasan yang ditambahkan.';
    reasonCount.textContent = '0 / 0';
    reasonButton.disabled = true;
    reasonButton.textContent = 'Belum ada alasan';
  }

  // Buka amplop.
  const gate = $('gate');
  const celebration = $('celebration');
  const openLetter = $('open-letter');

  function fireConfetti() {
    try {
      if (typeof window.confetti !== 'function') return;
      const confettiColors = Object.values(colors).filter((color) => typeof color === 'string');
      window.confetti({ particleCount: 140, spread: 75, origin: { y: 0.6 }, colors: confettiColors.length ? confettiColors : undefined });
    } catch {
      // Konfeti hanya pemanis; halaman tetap jalan tanpa CDN.
    }
  }

  openLetter.addEventListener('click', () => {
    gate.hidden = true;
    celebration.hidden = false;
    const heading = celebration.querySelector('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
    fireConfetti();
  });

  // Lilin dan harapan.
  const candlesEl = $('candles');
  const blowButton = $('blow-button');
  const wishMessage = $('wish-message');
  const cakeInstruction = $('cake-instruction');
  const parsedAge = parseInt(cfg.age, 10);
  // shortcut: jumlah lilin dibatasi 60 agar halaman tetap ringan; naikkan bila umur besar perlu persis.
  const candleCount = Number.isFinite(parsedAge) && parsedAge > 0 ? Math.min(parsedAge, 60) : 5;
  const candles = [];
  let litCount = 0;

  cakeInstruction.textContent = 'Buat harapanmu dulu, lalu tekan tombol tiup atau ketuk lilinnya satu per satu 🕯️';
  blowButton.textContent = 'Aku sudah buat harapan, tiup lilinnya ✨';

  for (let i = 0; i < candleCount; i += 1) {
    const wrap = document.createElement('div');
    wrap.className = 'candle is-lit';
    wrap.dataset.lit = 'true';

    const flameButton = document.createElement('button');
    flameButton.type = 'button';
    flameButton.className = 'candle-flame';
    flameButton.setAttribute('aria-label', `Tiup lilin ke-${i + 1}`);
    flameButton.setAttribute('aria-pressed', 'true');

    const flame = document.createElement('span');
    flame.className = 'flame';
    flame.setAttribute('aria-hidden', 'true');
    flameButton.append(flame);

    const wick = document.createElement('span');
    wick.className = 'candle-wick';
    wick.setAttribute('aria-hidden', 'true');

    const body = document.createElement('span');
    body.className = 'candle-body';
    body.setAttribute('aria-hidden', 'true');

    wrap.append(flameButton, wick, body);
    candlesEl.append(wrap);

    const entry = { wrap, flameButton, index: i, lit: true };
    candles.push(entry);
    litCount += 1;
    flameButton.addEventListener('click', () => blowCandle(entry));
  }

  function finishWish() {
    if (wishMessage.textContent) return;
    blowButton.disabled = true;
    blowButton.textContent = 'Harapanmu sudah terbang ✨';
    cakeInstruction.textContent = 'Semua lilin sudah ditiup. Semoga harapanmu terkabul ✨';
    wishMessage.hidden = false;
    wishMessage.textContent = 'Yeay! Semoga semua harapanmu terkabul ✨';
  }

  function blowCandle(entry) {
    if (!entry.lit) return;
    entry.lit = false;
    entry.wrap.classList.remove('is-lit');
    entry.wrap.classList.add('is-blown');
    entry.wrap.dataset.lit = 'false';
    entry.flameButton.setAttribute('aria-pressed', 'false');
    entry.flameButton.setAttribute('aria-label', `Lilin ke-${entry.index + 1} sudah ditiup`);
    litCount -= 1;
    if (litCount === 0) finishWish();
  }

  blowButton.addEventListener('click', () => {
    candles.forEach(blowCandle);
    if (litCount === 0) finishWish();
  });

  // Musik: src baru dipasang setelah klik pertama, tidak pernah autoplay.
  const musicButton = $('music-button');
  const musicLabel = $('music-label');
  const audio = $('music');
  const musicSrc = typeof cfg.music === 'string' ? cfg.music.trim() : '';

  if (musicSrc) {
    musicButton.hidden = false;
    let isPlaying = false;
    let loading = false;
    let failed = false;

    function setMusicUi(playing, text) {
      const label = text || (playing ? 'Jeda lagu' : 'Putar lagu');
      musicLabel.textContent = label;
      musicButton.setAttribute('aria-label', label);
      musicButton.setAttribute('aria-pressed', String(playing));
      musicButton.classList.toggle('is-playing', playing);
    }

    function musicFailed() {
      failed = true;
      isPlaying = false;
      setMusicUi(false, 'Lagu belum bisa diputar');
      musicButton.disabled = true;
    }

    setMusicUi(false);

    audio.addEventListener('error', () => {
      if (audio.getAttribute('src') && !failed) musicFailed();
    });

    musicButton.addEventListener('click', async () => {
      if (loading || failed) return;
      if (isPlaying) {
        audio.pause();
        isPlaying = false;
        setMusicUi(false);
        return;
      }
      if (!audio.getAttribute('src')) audio.setAttribute('src', musicSrc);
      loading = true;
      try {
        await audio.play();
        if (!failed) {
          isPlaying = true;
          setMusicUi(true);
        }
      } catch {
        musicFailed();
      } finally {
        loading = false;
      }
    });
  }
})();
