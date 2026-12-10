/* ==========================================================================
   SOMATIC AUDIO DOME — Elevated Organic Interactive & Binaural Audio Engine
   ========================================================================== */
(function () {
  'use strict';

  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TRACK_FILES = {
    'hero':      'assets/audio/preset-01-sutartine.mp3',
    'sut-3':     'assets/audio/preset-01-sutartine.mp3',
    'sut-2':     'assets/audio/lib-02-dvejine.mp3',
    'sut-4':     'assets/audio/kankles-02-sekundos.mp3',
    'p1':        'assets/audio/kankles-01-arpeggio.mp3',
    'p2':        'assets/audio/skuduciai-preview.mp3',
    'p3':        'assets/audio/lib-03-pusu-lajos.mp3',
    'p4':        'assets/audio/preset-02-sengire.mp3',
    'p5':        'assets/audio/lib-02-dvejine.mp3',
    'p6':        'assets/audio/kankles-03-burdonas.mp3'
  };

  const PRODUCTS = [
    { id: 'p1', cat: 'Instrumentai', name: 'Tradicinės Kanklės · 12 stygų', format: 'VST3 · AU · Kontakt', price: 39 },
    { id: 'p2', cat: 'Instrumentai', name: 'Skudučių ansamblis', format: 'VST3 · AU · Kontakt', price: 29 },
    { id: 'p3', cat: 'Garsovaizdžiai', name: 'Sengirės aušra', format: '60 min · Binaurinis + HOA3', price: 14 },
    { id: 'p4', cat: 'Garsovaizdžiai', name: 'Lietus per pušų lajas', format: '45 min · 21.2 / 7.1.4 WAV', price: 12 },
    { id: 'p5', cat: 'Rinkiniai', name: 'Sutartinių balsai · I', format: 'Daugiatakelis AmbiX WAV', price: 24 },
    { id: 'p6', cat: 'Rinkiniai', name: 'Kupolo akustika (IR)', format: '21.2 IR · 48 kHz / 24-bit', price: 19 }
  ];

  const SESSIONS = [
    { id: 's1', day: '5', weekday: 'Šeštadienis', time: '18:00', title: 'Gilusis klausymasis sutemose', price: 35 },
    { id: 's2', day: '12', weekday: 'Šeštadienis', time: '12:00', title: 'Sutartinių ratas', price: 45 },
    { id: 's3', day: '19', weekday: 'Šeštadienis', time: '21:00', title: 'Naktinis kupolas · 21.2 erdvė', price: 40 },
    { id: 's4', day: '27', weekday: 'Sekmadienis', time: '09:00', title: 'Tylos rytas ir žolelių arbata', price: 25 },
    { id: 's5', day: 'B2B', weekday: 'Pagal datą', time: '18:00', title: 'Privatus seansas komandai (10–20 asm.)', price: 160 }
  ];

  /* ------------------------------------------------------------------------
     1. REAL BINAURAL AUDIO ENGINE + PLAY/PAUSE BUTTON SYNC
     ------------------------------------------------------------------------ */
  const sharedAudio = new Audio();
  sharedAudio.preload = 'metadata';
  let activeAudioKey = null;
  let sutLobes = 7;
  let currentSutMode = 'sut-3';

  function fmtSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) sec = 0;
    const s = Math.floor(sec);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function updateAudioUI() {
    const isPlaying = Boolean(activeAudioKey && !sharedAudio.paused);

    // Hero listen button
    const heroBtn = document.getElementById('hero-listen-btn');
    const heroLbl = document.getElementById('hero-listen-label');
    if (heroBtn && heroLbl) {
      const me = isPlaying && activeAudioKey === 'hero';
      heroBtn.classList.toggle('is-playing', me);
      heroBtn.setAttribute('aria-pressed', me ? 'true' : 'false');
      const iconHost = heroBtn.querySelector('[data-btn-icon]');
      if (iconHost) {
        iconHost.innerHTML = me
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round"><path d="M9 5v14"/><path d="M15 5v14"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>';
      }
      heroLbl.textContent = me ? ('Sustabdyti · ' + fmtSec(sharedAudio.currentTime)) : (document.documentElement.lang === 'en' ? 'Listen closely' : 'Įsiklausyk');
    }

    // Sutartines listen button
    const sutBtn = document.getElementById('sut-listen-btn');
    const sutLbl = document.getElementById('sut-listen-label');
    if (sutBtn && sutLbl) {
      const me = isPlaying && activeAudioKey && activeAudioKey.startsWith('sut-');
      sutBtn.classList.toggle('is-playing', me);
      sutBtn.setAttribute('aria-pressed', me ? 'true' : 'false');
      const iconHost = sutBtn.querySelector('[data-btn-icon]');
      if (iconHost) {
        iconHost.innerHTML = me
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round"><path d="M9 5v14"/><path d="M15 5v14"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4v16l13-8Z"/></svg>';
      }
      sutLbl.textContent = me ? ('Skamba sutartinė · ' + fmtSec(sharedAudio.currentTime)) : (document.documentElement.lang === 'en' ? 'Listen to sutartinė motif' : 'Klausytis sutartinės motyvo');
    }

    // Storefront 6 product play buttons
    document.querySelectorAll('[data-play-product]').forEach((btn) => {
      const pid = btn.getAttribute('data-play-product');
      const me = isPlaying && activeAudioKey === pid;
      btn.classList.toggle('is-playing', me);
      btn.setAttribute('aria-pressed', me ? 'true' : 'false');
      btn.innerHTML = me
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round"><path d="M9 5v14"/><path d="M15 5v14"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4v16l13-8Z"/></svg>';
    });
  }

  function toggleTrack(key) {
    if (activeAudioKey === key && !sharedAudio.paused) {
      sharedAudio.pause();
      activeAudioKey = null;
      updateAudioUI();
      return;
    }
    const src = TRACK_FILES[key];
    if (!src) return;
    activeAudioKey = key;
    if (!sharedAudio.src.endsWith(src)) {
      sharedAudio.src = src;
      sharedAudio.currentTime = 0;
    }
    sharedAudio.play().then(updateAudioUI).catch(() => {
      activeAudioKey = null;
      updateAudioUI();
    });
  }

  sharedAudio.addEventListener('timeupdate', updateAudioUI);
  sharedAudio.addEventListener('ended', () => {
    activeAudioKey = null;
    sharedAudio.currentTime = 0;
    updateAudioUI();
  });

  /* ------------------------------------------------------------------------
     2. ORGANIC CONCENTRIC ACOUSTIC RING VISUALIZERS (CLAUDE'S SIGNATURE VIZ)
     ------------------------------------------------------------------------ */
  function initOrganicVisualizers() {
    const heroCv = document.getElementById('hero-viz-canvas');
    const sutCv = document.getElementById('sut-viz-canvas');

    const cols = {
      peach: '#ffc6a5',
      terra: '#f6a06b',
      sage:  '#ccdbb2',
      cream: '#f9f4ed'
    };

    function drawRingCanvas(cv, kind, t, isAudioLive) {
      if (!cv) return;
      const r = cv.getBoundingClientRect();
      if (r.bottom < -40 || r.top > window.innerHeight + 40 || !r.width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(r.width * dpr);
      const H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const g = cv.getContext('2d');
      g.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2;
      const amp = isAudioLive ? 1 : 0;

      const drawContour = (base, wob, k, ph, stroke, lw, alpha, audBoost) => {
        g.beginPath();
        const N = 180;
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2;
          const env = Math.sin((Math.PI * i) / N);
          const audioRipple = amp * Math.sin(a * 9 + t * 8.5) * Math.cos(t * 4.2 + i * 0.12) * audBoost * env;
          const rr = base
            + Math.sin(a * k + ph) * wob
            + Math.sin(a * (k + 2) - ph * 1.3) * wob * 0.5
            + audioRipple;
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.globalAlpha = alpha;
        g.strokeStyle = stroke;
        g.lineWidth = lw;
        g.lineJoin = 'round';
        g.stroke();
      };

      if (kind === 'hero') {
        for (let i = 0; i < 5; i++) {
          const base = R * (0.56 + i * 0.085) + Math.sin(t * 0.7 + i * 0.9) * R * 0.014;
          drawContour(
            base,
            R * 0.011 * (1 + i * 0.5) * (1 + amp * 1.6),
            3 + i,
            t * (0.32 + i * 0.08) * (i % 2 ? 1 : -1),
            i === 0 ? cols.peach : cols.cream,
            (i === 0 ? 2.4 : 1.25) * dpr,
            0.86 - i * 0.14,
            R * 0.075
          );
        }
      } else {
        drawContour(R * 0.85, R * 0.019 * (1 + amp * 1.9), sutLobes, t * 0.48, cols.terra, 2.6 * dpr, 0.95, R * 0.065);
        drawContour(R * 0.895, R * 0.019 * (1 + amp * 1.9), sutLobes, -t * 0.48 + Math.PI / sutLobes, cols.sage, 2.6 * dpr, 0.92, R * 0.065);
        drawContour(R * 0.96, R * 0.009, sutLobes + 4, t * 0.22, cols.cream, 1.1 * dpr, 0.38, R * 0.025);
      }
      g.globalAlpha = 1;
    }

    function loop(ts) {
      const t = REDUCED ? 1.2 : ts / 1000;
      const live = Boolean(activeAudioKey && !sharedAudio.paused);
      drawRingCanvas(heroCv, 'hero', t, live);
      drawRingCanvas(sutCv, 'sut', t, live);
      if (!REDUCED) requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------------
     3. STOREFRONT FILTERING, SHOPPING CART & TOAST
     ------------------------------------------------------------------------ */
  const cart = [];
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast-pill');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  function renderCart() {
    const badge = document.getElementById('cart-count-badge');
    const emptyMsg = document.getElementById('cart-empty-msg');
    const itemsBox = document.getElementById('cart-items-list');
    const footBox = document.getElementById('cart-footer-box');
    const totalEl = document.getElementById('cart-total-val');

    if (badge) {
      badge.hidden = cart.length === 0;
      badge.textContent = String(cart.length);
    }
    if (emptyMsg) emptyMsg.hidden = cart.length > 0;
    if (footBox) footBox.hidden = cart.length === 0;

    if (itemsBox) {
      itemsBox.innerHTML = '';
      let sum = 0;
      cart.forEach((pid) => {
        const p = PRODUCTS.find((x) => x.id === pid);
        if (!p) return;
        sum += p.price;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:14px;padding:14px;background:var(--color-surface);border-radius:18px;';
        row.innerHTML = `
          <span style="width:42px;height:42px;border-radius:50%;background:var(--color-accent-2-300);display:grid;place-items:center;color:var(--color-accent-2-900);font-weight:700;flex-shrink:0;">♪</span>
          <div style="flex:1;min-width:0;">
            <div style="font-family:var(--font-heading);font-size:17px;line-height:1.2;">${p.name}</div>
            <div style="font-size:13px;color:var(--color-neutral-700);">${p.format}</div>
          </div>
          <span style="font-weight:700;white-space:nowrap;">${p.price} €</span>
          <button type="button" class="btn btn-icon" aria-label="Pašalinti" style="width:34px;height:34px;color:var(--color-accent-700);">✕</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          const idx = cart.indexOf(pid);
          if (idx >= 0) cart.splice(idx, 1);
          syncProductAddButtons();
          renderCart();
        });
        itemsBox.appendChild(row);
      });
      if (totalEl) totalEl.textContent = sum + ' €';
    }
  }

  function syncProductAddButtons() {
    document.querySelectorAll('[data-add-product]').forEach((btn) => {
      const pid = btn.getAttribute('data-add-product');
      const inCart = cart.includes(pid);
      btn.className = inCart ? 'btn btn-secondary' : 'btn btn-primary';
      btn.textContent = inCart ? 'Krepšelyje ✓' : 'Į krepšelį';
    });
  }

  function openCartDrawer(open) {
    const ov = document.getElementById('cart-drawer-overlay');
    if (!ov) return;
    ov.classList.toggle('is-open', open);
    ov.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  function initStorefront() {
    document.querySelectorAll('[data-filter-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter-cat');
        document.querySelectorAll('[data-filter-cat]').forEach((b) => {
          const active = b === btn;
          b.className = active ? 'btn btn-primary' : 'btn btn-secondary';
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        let visibleCount = 0;
        document.querySelectorAll('[data-product-card]').forEach((card) => {
          const match = cat === 'Visi' || card.getAttribute('data-product-cat') === cat;
          card.hidden = !match;
          if (match) visibleCount++;
        });
        const cnt = document.getElementById('store-count-label');
        if (cnt) cnt.textContent = `Rodoma: ${visibleCount} iš 6`;
      });
    });

    document.querySelectorAll('[data-play-product]').forEach((btn) => {
      btn.addEventListener('click', () => toggleTrack(btn.getAttribute('data-play-product')));
    });

    document.querySelectorAll('[data-add-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-add-product');
        const p = PRODUCTS.find((x) => x.id === pid);
        if (cart.includes(pid)) {
          openCartDrawer(true);
          return;
        }
        cart.push(pid);
        syncProductAddButtons();
        renderCart();
        if (p) showToast(`„${p.name}“ pridėta į krepšelį`);
      });
    });

    const openBtn = document.getElementById('open-cart-btn');
    const closeBtn = document.getElementById('close-cart-btn');
    const ov = document.getElementById('cart-drawer-overlay');
    const checkoutBtn = document.getElementById('cart-checkout-btn');

    if (openBtn) openBtn.addEventListener('click', () => openCartDrawer(true));
    if (closeBtn) closeBtn.addEventListener('click', () => openCartDrawer(false));
    if (ov) ov.addEventListener('click', (e) => { if (e.target === ov) openCartDrawer(false); });
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        cart.length = 0;
        syncProductAddButtons();
        renderCart();
        openCartDrawer(false);
        showToast('Ačiū! Atsisiuntimo nuorodos ir PVM sąskaita išsiųstos el. paštu.');
      });
    }
    renderCart();
  }

  /* ------------------------------------------------------------------------
     4. CHAPTER INTERACTIONS, BOOKING MODAL, SCROLL PROGRESS & LANGUAGE
     ------------------------------------------------------------------------ */
  function initChaptersAndModals() {
    const heroListen = document.getElementById('hero-listen-btn');
    if (heroListen) heroListen.addEventListener('click', () => toggleTrack('hero'));

    const sutListen = document.getElementById('sut-listen-btn');
    if (sutListen) sutListen.addEventListener('click', () => toggleTrack(currentSutMode));

    // Sutartines Dvejines / Trejines / Keturines mode pills
    document.querySelectorAll('[data-sut-mode]').forEach((tag) => {
      tag.addEventListener('click', () => {
        const mode = tag.getAttribute('data-sut-mode');
        currentSutMode = mode;
        sutLobes = mode === 'sut-2' ? 5 : (mode === 'sut-4' ? 9 : 7);
        document.querySelectorAll('[data-sut-mode]').forEach((t) => t.classList.toggle('is-active', t === tag));
        toggleTrack(mode);
      });
    });

    // Chapter 01 Kupolas Photo | 21.2 Vector Diagram switch
    const photoView = document.getElementById('kupolas-view-photo');
    const vecView = document.getElementById('kupolas-view-vector');
    document.querySelectorAll('[data-kupolas-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.getAttribute('data-kupolas-view');
        document.querySelectorAll('[data-kupolas-view]').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (photoView && vecView) {
          photoView.hidden = v !== 'photo';
          vecView.hidden = v !== 'vector';
        }
      });
    });

    // Booking Dialog
    const bookOv = document.getElementById('booking-modal-overlay');
    const bookFormWrap = document.getElementById('booking-form-wrap');
    const bookDoneWrap = document.getElementById('booking-done-wrap');
    const bookSelect = document.getElementById('b-session');
    const peopleVal = document.getElementById('b-people-val');
    const totalVal = document.getElementById('b-total-val');
    const summaryText = document.getElementById('b-summary-text');
    let people = 2;

    function refreshBookingTotal() {
      const sid = bookSelect ? bookSelect.value : 's1';
      const sObj = SESSIONS.find((x) => x.id === sid) || SESSIONS[0];
      if (sid === 's5' && people < 10) people = 12;
      if (peopleVal) peopleVal.textContent = String(people);
      if (totalVal) totalVal.textContent = (sObj.price * people).toLocaleString('lt-LT') + ' €';
    }

    function openBooking(sessionId) {
      if (!bookOv) return;
      if (bookSelect && sessionId) bookSelect.value = sessionId;
      people = sessionId === 's5' ? 12 : 2;
      if (bookFormWrap) bookFormWrap.hidden = false;
      if (bookDoneWrap) bookDoneWrap.hidden = true;
      refreshBookingTotal();
      bookOv.classList.add('is-open');
      bookOv.setAttribute('aria-hidden', 'false');
    }

    function closeBooking() {
      if (!bookOv) return;
      bookOv.classList.remove('is-open');
      bookOv.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('[data-open-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-open-booking') || 's1';
        openBooking(sid);
        const mob = document.getElementById('mobile-menu-panel');
        if (mob) mob.classList.remove('is-open');
      });
    });

    if (bookSelect) bookSelect.addEventListener('change', refreshBookingTotal);
    const decBtn = document.getElementById('b-dec-btn');
    const incBtn = document.getElementById('b-inc-btn');
    if (decBtn) decBtn.addEventListener('click', () => { people = Math.max(1, people - 1); refreshBookingTotal(); });
    if (incBtn) incBtn.addEventListener('click', () => { people = Math.min(20, people + 1); refreshBookingTotal(); });

    document.querySelectorAll('[data-close-booking]').forEach((b) => b.addEventListener('click', closeBooking));
    if (bookOv) bookOv.addEventListener('click', (e) => { if (e.target === bookOv) closeBooking(); });

    const bForm = document.getElementById('booking-form');
    if (bForm) {
      bForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const sid = bookSelect ? bookSelect.value : 's1';
        const sObj = SESSIONS.find((x) => x.id === sid) || SESSIONS[0];
        if (summaryText) {
          summaryText.textContent = `${sObj.title} (${sObj.weekday}, ${sObj.time}) · Klausytojų: ${people}. Patvirtinimą ir tikslias sengirės tako koordinates išsiuntėme el. paštu.`;
        }
        if (bookFormWrap) bookFormWrap.hidden = true;
        if (bookDoneWrap) bookDoneWrap.hidden = false;
      });
    }

    // Newsletter subscription
    const newsForm = document.getElementById('newsletter-form');
    const newsDone = document.getElementById('newsletter-done');
    if (newsForm && newsDone) {
      newsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        newsForm.hidden = true;
        newsDone.hidden = false;
      });
    }

    // Mobile menu
    const mobBtn = document.getElementById('mobile-menu-btn');
    const mobPanel = document.getElementById('mobile-menu-panel');
    if (mobBtn && mobPanel) {
      mobBtn.addEventListener('click', () => {
        const open = mobPanel.classList.toggle('is-open');
        mobBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobPanel.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          mobPanel.classList.remove('is-open');
          mobBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Escape key closes drawers/modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        openCartDrawer(false);
        closeBooking();
      }
    });

    // Scroll progress bar & right-side dot navigation
    const prog = document.getElementById('scroll-progress');
    const secIds = ['top', 'kupolas', 'sutartines', 'klausymasis', 'programa', 'parduotuve', 'lankytis'];
    const dots = Array.from(document.querySelectorAll('[data-side-dot]'));

    function onScroll() {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      if (prog) prog.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;

      let activeIdx = 0;
      secIds.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < vh * 0.45) activeIdx = i;
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIdx));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // LT | EN switch
    const EN = {
      'nav-kupolas': 'The Dome',
      'nav-sutartines': 'Sutartinės',
      'nav-klausymasis': 'Deep Listening',
      'nav-programa': 'Program',
      'nav-parduotuve': 'Store',
      'nav-lankytis': 'Visit',
      'nav-book': 'Reserve',
      'hero-kicker': 'Spatial Sound Sanctuary · Lithuanian Old-Growth Pine Forest',
      'hero-title': 'Listen to how the ancient forest breathes.',
      'hero-desc': 'A geodesic dome among century-old pines where 21.2 spatial sound, archaic Lithuanian sutartinės, and silence meet. Come not to watch — come to listen with your whole body.',
      'hero-book': 'Reserve a session',
      'sec2-kicker': 'What It Is',
      'sec2-title': 'A dome among pines where sound becomes a place.',
      'prog-kicker': 'Seasonal Program',
      'prog-title': 'Upcoming sessions',
      'store-kicker': 'Digital Acoustic Storefront',
      'store-title': 'Bring the forest home.',
      'visit-kicker': 'Visit',
      'visit-title': 'The path to the dome leads through moss and pines.'
    };
    const LT = {};
    Object.keys(EN).forEach((k) => {
      const el = document.querySelector(`[data-i18n="${k}"]`);
      if (el) LT[k] = el.innerHTML;
    });

    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-lang') === lang));
        Object.keys(EN).forEach((k) => {
          const el = document.querySelector(`[data-i18n="${k}"]`);
          if (el) el.innerHTML = lang === 'en' ? EN[k] : LT[k];
        });
        updateAudioUI();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initOrganicVisualizers();
    initStorefront();
    initChaptersAndModals();
    updateAudioUI();
  });
})();
