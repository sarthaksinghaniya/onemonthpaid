document.addEventListener('DOMContentLoaded', () => {
  const envelopeScreen = document.getElementById('envelope-screen');
  const envelopeCard = document.getElementById('envelope-card');
  const openSealBtn = document.getElementById('open-seal-btn');
  const replayBtn = document.getElementById('replay-envelope-btn');
  const keepsakeMain = document.getElementById('keepsake-main');
  const bookmarkNav = document.getElementById('bookmark-nav');
  const readingProgress = document.getElementById('reading-progress');
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const revealElements = document.querySelectorAll('.reveal');

  let observer = null;

  /* =========================
     1. Ambient Dust Motes
     ========================= */
  const canvas = document.getElementById('dust-canvas');
  const ctx = canvas.getContext('2d');
  const motes = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initMotes() {
    resizeCanvas();
    const count = Math.min(36, Math.floor(window.innerWidth / 38));
    motes.length = 0;
    for (let i = 0; i < count; i += 1) {
      motes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.25 - 0.08,
        alpha: Math.random() * 0.38 + 0.12,
      });
    }
  }

  function animateMotes() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    motes.forEach((m) => {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -10) {
        m.y = canvas.height + 10;
        m.x = Math.random() * canvas.width;
      }
      if (m.x < -10) m.x = canvas.width + 10;
      if (m.x > canvas.width + 10) m.x = -10;

      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(197, 155, 95, ${m.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(animateMotes);
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    initMotes();
    animateMotes();
    window.addEventListener('resize', initMotes);
  }

  /* =========================
     2. Vintage Music-Box Audio
     ========================= */
  let audioCtx = null;
  let melodyTimer = null;
  let isPlayingMelody = false;
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 440.0, 523.25];
  let noteIndex = 0;

  function playMusicBoxNote(freq, duration = 1.4, volume = 0.045) {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function startMelody() {
    isPlayingMelody = true;
    audioToggleBtn.classList.add('is-playing');
    audioToggleBtn.setAttribute('aria-pressed', 'true');
    audioToggleBtn.querySelector('.audio-label').textContent = 'Melody: On';

    playMusicBoxNote(notes[noteIndex % notes.length]);
    noteIndex += 1;

    melodyTimer = setInterval(() => {
      playMusicBoxNote(notes[noteIndex % notes.length]);
      noteIndex += 1;
    }, 950);
  }

  function stopMelody() {
    isPlayingMelody = false;
    clearInterval(melodyTimer);
    melodyTimer = null;
    audioToggleBtn.classList.remove('is-playing');
    audioToggleBtn.setAttribute('aria-pressed', 'false');
    audioToggleBtn.querySelector('.audio-label').textContent = 'Melody: Off';
  }

  audioToggleBtn.addEventListener('click', () => {
    if (isPlayingMelody) {
      stopMelody();
    } else {
      startMelody();
    }
  });

  /* =========================
     3. Envelope & Scroll Reveals
     ========================= */
  function setupScrollReveals() {
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (observer) observer.disconnect();

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    revealElements.forEach((el) => observer.observe(el));
  }

  function spawnHearts(x, y, count = 6) {
    const symbols = ['♥', '✦', '❦'];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'floating-heart';
      el.textContent = symbols[i % symbols.length];
      const dx = (Math.random() - 0.5) * 90;
      el.style.left = `${x + (Math.random() - 0.5) * 26}px`;
      el.style.top = `${y + (Math.random() - 0.5) * 16}px`;
      el.style.setProperty('--dx', `${dx}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1350);
    }
  }

  function openLetter(event) {
    const rect = openSealBtn.getBoundingClientRect();
    spawnHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
    playMusicBoxNote(523.25, 1.2, 0.04);
    setTimeout(() => playMusicBoxNote(659.25, 1.4, 0.04), 160);

    envelopeCard.classList.add('is-unfolding');
    setTimeout(() => {
      envelopeScreen.classList.add('is-opened');
      keepsakeMain.classList.remove('is-hidden');
      bookmarkNav.classList.remove('is-hidden');
      audioToggleBtn.classList.remove('is-hidden');
      window.scrollTo({ top: 0, behavior: 'instant' });
      setupScrollReveals();
    }, 340);
  }

  function foldLetter() {
    stopMelody();
    envelopeCard.classList.remove('is-unfolding');
    envelopeScreen.classList.remove('is-opened');
    keepsakeMain.classList.add('is-hidden');
    bookmarkNav.classList.add('is-hidden');
    audioToggleBtn.classList.add('is-hidden');
    revealElements.forEach((el) => el.classList.remove('is-visible'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  openSealBtn.addEventListener('click', openLetter);
  replayBtn.addEventListener('click', foldLetter);

  /* =========================
     4. Reading Progress Bar
     ========================= */
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    readingProgress.style.width = `${pct}%`;
  });

  /* =========================
     5. Keepsake Drawers
     ========================= */
  document.querySelectorAll('.drawer-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const content = btn.nextElementSibling;
      const chevron = btn.querySelector('.drawer-chevron');
      btn.setAttribute('aria-expanded', String(!expanded));
      content.hidden = expanded;
      chevron.textContent = expanded ? '+' : '−';
    });
  });

  /* =========================
     6. 3D Polaroid Flip & Photo Upload
     ========================= */
  document.querySelectorAll('.polaroid-flipper').forEach((flipper) => {
    const inner = flipper.querySelector('.polaroid-flip-inner');
    const toggleFlip = () => flipper.classList.toggle('is-flipped');

    inner.addEventListener('click', toggleFlip);
    inner.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });
  });

  function applySavedPhoto(slotName, dataUrl) {
    const slot = document.querySelector(`[data-photo-slot="${slotName}"]`);
    if (!slot || !dataUrl) return;
    slot.innerHTML = `<img src="${dataUrl}" alt="Uploaded memory photo for ${slotName}" />`;
  }

  ['crush-coffee', 'mcdonalds'].forEach((slotName) => {
    const saved = localStorage.getItem(`keepsake_photo_${slotName}`);
    if (saved) applySavedPhoto(slotName, saved);
  });

  document.querySelectorAll('.photo-input').forEach((input) => {
    input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      const target = input.dataset.target;
      if (!file || !target) return;

      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result);
        try {
          localStorage.setItem(`keepsake_photo_${target}`, result);
        } catch {
          // Ignore storage quota errors if image is large
        }
        applySavedPhoto(target, result);
      };
      reader.readAsDataURL(file);
    });
  });

  /* =========================
     7. Poem Book Mode vs Full Letter
     ========================= */
  const modeScrollBtn = document.getElementById('mode-scroll-btn');
  const modeBookBtn = document.getElementById('mode-book-btn');
  const bookControls = document.getElementById('book-controls');
  const poemStanzasWrap = document.getElementById('poem-stanzas');
  const stanzas = Array.from(poemStanzasWrap.querySelectorAll('.stanza'));
  const prevStanzaBtn = document.getElementById('prev-stanza-btn');
  const nextStanzaBtn = document.getElementById('next-stanza-btn');
  const stanzaCounter = document.getElementById('stanza-counter');
  let currentStanzaIdx = 0;

  function updateBookPage() {
    stanzas.forEach((stanza, idx) => {
      stanza.classList.toggle('is-current-page', idx === currentStanzaIdx);
    });
    stanzaCounter.textContent = `Stanza ${currentStanzaIdx + 1} of ${stanzas.length}`;
    prevStanzaBtn.disabled = currentStanzaIdx === 0;
    nextStanzaBtn.disabled = currentStanzaIdx === stanzas.length - 1;
  }

  modeScrollBtn.addEventListener('click', () => {
    modeScrollBtn.classList.add('is-active');
    modeBookBtn.classList.remove('is-active');
    poemStanzasWrap.classList.remove('is-book-mode');
    bookControls.hidden = true;
    stanzas.forEach((s) => s.classList.remove('is-current-page'));
  });

  modeBookBtn.addEventListener('click', () => {
    modeBookBtn.classList.add('is-active');
    modeScrollBtn.classList.remove('is-active');
    poemStanzasWrap.classList.add('is-book-mode');
    bookControls.hidden = false;
    updateBookPage();
  });

  prevStanzaBtn.addEventListener('click', () => {
    if (currentStanzaIdx > 0) {
      currentStanzaIdx -= 1;
      updateBookPage();
    }
  });

  nextStanzaBtn.addEventListener('click', () => {
    if (currentStanzaIdx < stanzas.length - 1) {
      currentStanzaIdx += 1;
      updateBookPage();
    }
  });

  /* =========================
     8. Heart Keepsake Sparkle Button
     ========================= */
  const sendSparkleBtn = document.getElementById('send-sparkle-btn');
  sendSparkleBtn.addEventListener('click', () => {
    const rect = sendSparkleBtn.getBoundingClientRect();
    spawnHearts(rect.left + rect.width / 2, rect.top, 10);
    playMusicBoxNote(783.99, 1.3, 0.04);
    sendSparkleBtn.textContent = '♥ Moment kept';
  });
});
