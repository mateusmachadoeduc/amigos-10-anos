/* 10 anos de @migos — navegação, ajuste automático, animações e áudio */
(() => {
  const W = 1600, H = 900;              // tamanho do palco (16:9)
  const AUTO_MS = 14000;                // tempo de cada slide no modo automático

  const deck = document.getElementById('deck');
  const slides = [...deck.querySelectorAll('.slide')];
  const dotsBox = document.getElementById('dots');
  const counter = document.getElementById('counter');
  const progress = document.getElementById('progress');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const fsBtn = document.getElementById('fsBtn');
  const autoBtn = document.getElementById('autoBtn');
  const player = document.getElementById('player');
  const rotateTip = document.getElementById('rotateTip');
  const music = document.getElementById('music');
  const musicBtn = document.getElementById('musicBtn');
  let current = -1, autoOn = false, autoTimer = null, countTimers = [];

  /* ---------- Fotos da equipe ---------- */
  const team = Array.from({ length: 20 }, (_, i) => `assets/img/equipe/${String(i + 1).padStart(2, '0')}.jpg`);
  const families = ['assets/img/historia/familia-1.jpg', 'assets/img/historia/familia-2.jpg'];
  const teamAll = [...team, ...families, 'assets/img/historia/adriana.jpg', 'assets/img/historia/marcelo.jpg'];
  const grid = document.getElementById('teamGrid');
  teamAll.forEach((src, i) => {
    const c = document.createElement('div');
    c.className = 'team-card' + (families.includes(src) ? ' family' : '');
    c.style.setProperty('--d', (0.45 + i * 0.07).toFixed(2) + 's');
    c.innerHTML = `<img src="${src}" alt="Integrante da equipe @migos" loading="lazy">`;
    grid.appendChild(c);
  });
  const marquee = document.getElementById('marquee');
  [...team, ...families, ...team, ...families].forEach(src => {
    const im = document.createElement('img'); im.src = src; im.alt = ''; im.loading = 'lazy';
    marquee.appendChild(im);
  });

  /* ---------- Texto palavra por palavra ---------- */
  document.querySelectorAll('[data-words]').forEach(el => {
    let n = 0;
    const walk = node => {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = part;
            s.style.setProperty('--wd', (0.35 + n++ * 0.09).toFixed(2) + 's');
            frag.appendChild(s);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(el);
  });

  /* ---------- Brasas ---------- */
  const embers = document.getElementById('embers');
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('span');
    const size = 3 + Math.random() * 6;
    s.style.cssText = `left:${Math.random() * 100}%;--s:${size}px;--t:${9 + Math.random() * 10}s;--d:${-Math.random() * 18}s;--x:${(Math.random() - .5) * 200}px;--o:${.25 + Math.random() * .5}`;
    embers.appendChild(s);
  }

  /* ---------- Ajuste automático à tela ---------- */
  function fit() {
    const s = Math.min(window.innerWidth / W, window.innerHeight / H);
    deck.style.setProperty('--scale', s);
    const portraitPhone = window.innerHeight > window.innerWidth && window.innerWidth < 820;
    rotateTip.classList.toggle('show', portraitPhone);
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 250));
  fit();

  /* ---------- Bolinhas ---------- */
  slides.forEach((sl, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Ir para o slide ${i + 1}: ${sl.dataset.title || ''}`);
    b.title = sl.dataset.title || `Slide ${i + 1}`;
    b.addEventListener('click', e => { e.stopPropagation(); go(i); });
    dotsBox.appendChild(b);
  });

  /* ---------- Contadores ---------- */
  const fmt = n => n.toLocaleString('pt-BR');
  function runCounters(slide) {
    slide.querySelectorAll('.count').forEach(el => {
      const to = +el.dataset.to, delay = +(el.dataset.delay || 300), suf = el.dataset.suffix || '';
      const dur = to > 100 ? 1800 : 1200;
      el.textContent = '0';
      countTimers.push(setTimeout(() => {
        const t0 = performance.now();
        const step = now => {
          const p = Math.min(1, (now - t0) / dur);
          const e = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(Math.round(to * e)) + (p === 1 ? suf : '');
          if (p < 1 && el.closest('.slide').classList.contains('active')) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay));
    });
  }

  /* ---------- Música de fundo ---------- */
  const MUSIC_VOL = 0.32;      // volume normal
  const DUCK_VOL = 0.05;       // volume enquanto a voz da Adriana toca
  let musicOn = true, musicStarted = false, fadeRaf = null;
  // Em alguns aparelhos (iPhone) o volume não pode ser alterado por código: aí a música pausa durante a voz
  const canSetVolume = (() => { try { music.volume = 0.5; const ok = music.volume === 0.5; music.volume = 1; return ok; } catch { return false; } })();
  function fadeMusic(to, ms = 700) {
    cancelAnimationFrame(fadeRaf);
    if (!canSetVolume) return;
    const from = music.volume, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / ms);
      music.volume = from + (to - from) * p;
      if (p < 1) fadeRaf = requestAnimationFrame(step);
    };
    fadeRaf = requestAnimationFrame(step);
  }
  const voicePlaying = () => !player.paused && !player.ended;
  function startMusic() {
    if (!musicOn) return;
    if (canSetVolume) music.volume = 0;
    music.play().then(() => {
      musicStarted = true;
      if (voicePlaying()) { if (!canSetVolume) music.pause(); else fadeMusic(DUCK_VOL); }
      else fadeMusic(MUSIC_VOL, 2500);
    }).catch(() => {});
    musicBtn.classList.add('on');
  }
  function setMusic(on) {
    musicOn = on;
    musicBtn.classList.toggle('on', on);
    musicBtn.title = on ? 'Desligar música (M)' : 'Ligar música (M)';
    if (on) startMusic();
    else { fadeMusic(0, 500); setTimeout(() => { if (!musicOn) music.pause(); }, 520); }
  }
  musicBtn.classList.add('on');
  musicBtn.addEventListener('click', e => { e.stopPropagation(); setMusic(!musicOn); });
  // O navegador só deixa tocar som depois da primeira interação
  const firstTouch = () => { if (!musicStarted) startMusic(); };
  ['click', 'keydown', 'touchend'].forEach(ev => document.addEventListener(ev, firstTouch, { once: true, capture: true }));
  function duck(on) {
    if (!musicOn || !musicStarted) return;
    if (!canSetVolume) { on ? music.pause() : music.play().catch(() => {}); return; }
    fadeMusic(on ? DUCK_VOL : MUSIC_VOL, on ? 500 : 1500);
  }
  player.addEventListener('play', () => duck(true));
  player.addEventListener('pause', () => duck(false));

  /* ---------- Áudio ---------- */
  let audioBtn = null;
  function stopAudio() {
    player.pause();
    if (audioBtn) audioBtn.classList.remove('playing');
    audioBtn = null;
  }
  document.querySelectorAll('.audio-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (audioBtn === btn && !player.paused) { stopAudio(); return; }
      stopAudio();
      player.src = btn.dataset.audio;
      player.currentTime = 0;
      player.play().then(() => { audioBtn = btn; btn.classList.add('playing'); }).catch(() => {});
    });
  });
  player.addEventListener('ended', () => {
    duck(false);
    if (audioBtn) audioBtn.classList.remove('playing');
    audioBtn = null;
    if (autoOn) scheduleAuto(2500);
  });

  /* ---------- Navegação ---------- */
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === current) return;
    countTimers.forEach(clearTimeout); countTimers = [];
    stopAudio();
    slides.forEach((s, k) => s.classList.toggle('active', k === i));
    current = i;
    [...dotsBox.children].forEach((d, k) => d.classList.toggle('on', k === i));
    counter.textContent = `${i + 1} / ${slides.length}`;
    progress.style.width = ((i + 1) / slides.length * 100) + '%';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === slides.length - 1;
    runCounters(slides[i]);
    history.replaceState(null, '', '#' + (i + 1));
    if (autoOn) scheduleAuto();
  }
  const next = () => go(current + 1);
  const prev = () => go(current - 1);
  prevBtn.addEventListener('click', e => { e.stopPropagation(); prev(); });
  nextBtn.addEventListener('click', e => { e.stopPropagation(); next(); });

  // Clique no palco: terço esquerdo volta, resto avança
  deck.addEventListener('click', e => {
    if (e.target.closest('button, a')) return;
    const r = deck.getBoundingClientRect();
    (e.clientX - r.left) < r.width * 0.3 ? prev() : next();
  });

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
      case 'Home': go(0); break;
      case 'End': go(slides.length - 1); break;
      case 'f': case 'F': toggleFs(); break;
      case 'a': case 'A': toggleAuto(); break;
      case 'm': case 'M': setMusic(!musicOn); break;
    }
  });

  // Deslizar no celular/tablet
  let tx = null, ty = null;
  deck.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  deck.addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); deck.dataset.swiped = '1'; setTimeout(() => delete deck.dataset.swiped, 400); }
    tx = ty = null;
  });
  deck.addEventListener('click', e => { if (deck.dataset.swiped) e.stopImmediatePropagation(); }, true);

  /* ---------- Tela cheia ---------- */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function toggleFs() {
    const root = document.documentElement;
    if (!fsEl()) (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root);
    else (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  }
  fsBtn.addEventListener('click', e => { e.stopPropagation(); toggleFs(); });
  const onFs = () => {
    const on = !!fsEl();
    document.body.classList.toggle('is-fs', on);
    fsBtn.title = on ? 'Sair da tela cheia (F)' : 'Tela cheia (F)';
    fsBtn.setAttribute('aria-label', on ? 'Sair da tela cheia' : 'Tela cheia');
    setTimeout(fit, 60);
  };
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);
  if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) fsBtn.style.display = 'none';

  /* ---------- Modo automático ---------- */
  function scheduleAuto(ms = AUTO_MS) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      if (!autoOn) return;
      if (!player.paused) return;                 // espera o áudio terminar
      if (current < slides.length - 1) next(); else toggleAuto(false);
    }, ms);
  }
  function toggleAuto(force) {
    autoOn = typeof force === 'boolean' ? force : !autoOn;
    autoBtn.classList.toggle('on', autoOn);
    autoBtn.title = autoOn ? 'Parar modo automático (A)' : 'Modo automático (A)';
    clearTimeout(autoTimer);
    if (autoOn) scheduleAuto();
  }
  autoBtn.addEventListener('click', e => { e.stopPropagation(); toggleAuto(); });

  /* ---------- Esconde os controles quando parado ---------- */
  let idleTimer;
  const wake = () => {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
  };
  ['mousemove', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, wake, { passive: true }));
  document.getElementById('hud').addEventListener('mouseenter', () => clearTimeout(idleTimer));
  document.getElementById('hud').addEventListener('mouseleave', wake);
  wake();

  /* ---------- Início ---------- */
  const fromHash = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(fromHash) ? fromHash - 1 : 0);

  // Pré-carrega as imagens dos próximos slides
  window.addEventListener('load', () => {
    document.querySelectorAll('img[loading="lazy"]').forEach(im => { const p = new Image(); p.src = im.src; });
  });
})();
