/* =============================================
   script.js — Magia romántica v2
   Música sin pausas, jardín real, animaciones
   ============================================= */

(function () {
  'use strict';

  const path = window.location.pathname;

  /* ================================================
     MÚSICA PERSISTENTE SIN PAUSAS
     Guardamos tiempo en CADA click de navegación
  ================================================ */
  function initMusic() {
    const music = document.getElementById('bgMusic');
    if (!music) return;
    music.loop   = true;
    music.volume = 0.28;

    const toggle    = document.getElementById('musicToggle');
    const savedTime = parseFloat(sessionStorage.getItem('musicTime') || '0');
    const savedPlay = sessionStorage.getItem('musicPlaying') !== 'false';

    function updateBtn() {
      if (!toggle) return;
      toggle.innerHTML = music.paused
        ? '<i class="fas fa-music" style="opacity:0.4"></i>'
        : '<i class="fas fa-music"></i>';
      toggle.classList.toggle('playing', !music.paused);
    }

    function tryPlay() {
      if (savedTime > 0.1) {
        try { music.currentTime = savedTime; } catch(e) {}
      }
      if (savedPlay) {
        music.play().then(updateBtn).catch(() => {});
      }
      updateBtn();
    }

    if (music.readyState >= 2) tryPlay();
    else music.addEventListener('canplay', tryPlay, { once: true });

    // Guardar posición frecuentemente
    setInterval(() => {
      if (!music.paused) {
        sessionStorage.setItem('musicTime',    music.currentTime);
        sessionStorage.setItem('musicPlaying', 'true');
      }
    }, 500);

    // Guardar en visibilitychange (importante en móvil)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) saveMusic();
    });

    window.addEventListener('pagehide',     saveMusic);
    window.addEventListener('beforeunload', saveMusic);

    function saveMusic() {
      sessionStorage.setItem('musicTime',    music.currentTime);
      sessionStorage.setItem('musicPlaying', String(!music.paused));
    }

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (music.paused) {
          music.play().then(updateBtn).catch(() => {});
        } else {
          music.pause();
          updateBtn();
        }
        sessionStorage.setItem('musicPlaying', String(!music.paused));
      });
    }

    music.addEventListener('play',  updateBtn);
    music.addEventListener('pause', updateBtn);
    music.addEventListener('ended', () => { music.currentTime = 0; music.play().catch(() => {}); });
  }

  /* ================================================
     MENÚ HAMBURGUESA
  ================================================ */
  function initHamburgerMenu() {
    const btn     = document.getElementById('hamburgerBtn');
    const drawer  = document.getElementById('navDrawer');
    const overlay = document.getElementById('navOverlay');
    if (!btn || !drawer || !overlay) return;

    function openMenu()  { drawer.classList.add('open'); overlay.classList.add('visible'); btn.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeMenu() { drawer.classList.remove('open'); overlay.classList.remove('visible'); btn.classList.remove('open'); document.body.style.overflow = ''; }

    btn.addEventListener('click', () => drawer.classList.contains('open') ? closeMenu() : openMenu());
    overlay.addEventListener('click', closeMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    // Guardar música ANTES de navegar
    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        const m = document.getElementById('bgMusic');
        if (m) {
          sessionStorage.setItem('musicTime',    m.currentTime);
          sessionStorage.setItem('musicPlaying', String(!m.paused));
        }
      });
    });
  }

  /* ================================================
     PARTÍCULAS DE FONDO
  ================================================ */
  function initBackgroundParticles() {
    const container = document.getElementById('particlesContainer');
    if (!container) return;
    const emojis = ['🌸','✨','💗','🦋','💫','🌷','💖','🕊️'];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('div');
      p.className   = 'bg-particle';
      p.textContent = emojis[Math.floor(Math.random()*emojis.length)];
      p.style.left              = Math.random()*100+'%';
      p.style.top               = Math.random()*100+'%';
      p.style.animationDelay    = Math.random()*12+'s';
      p.style.animationDuration = (7+Math.random()*8)+'s';
      p.style.fontSize          = (13+Math.random()*18)+'px';
      container.appendChild(p);
    }
  }

  /* ================================================
     CORAZONES FLOTANTES
  ================================================ */
  function initFloatingHearts() {
    const container = document.getElementById('floatingHearts');
    if (!container) return;
    const hearts = ['💕','💖','💗','💝','✨','💫'];
    function spawnHeart() {
      const h = document.createElement('span');
      h.className = 'floating-heart';
      h.textContent = hearts[Math.floor(Math.random()*hearts.length)];
      h.style.left              = Math.random()*100+'%';
      h.style.animationDelay    = Math.random()*4+'s';
      h.style.animationDuration = (5+Math.random()*6)+'s';
      h.style.fontSize          = (14+Math.random()*18)+'px';
      container.appendChild(h);
      setTimeout(() => h.remove(), 9000);
    }
    setInterval(spawnHeart, 1800);
    for (let i = 0; i < 6; i++) setTimeout(spawnHeart, i*350);
  }

  /* ================================================
     NAVEGACIÓN (guarda música antes de salir)
  ================================================ */
  function navigateTo(url) {
    const m = document.getElementById('bgMusic');
    if (m) {
      sessionStorage.setItem('musicTime',    m.currentTime);
      sessionStorage.setItem('musicPlaying', String(!m.paused));
    }
    const app = document.getElementById('app');
    if (app) {
      app.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      app.style.opacity    = '0';
      app.style.transform  = 'translateY(-18px)';
    }
    setTimeout(() => { window.location.href = url; }, 360);
  }

  /* ================================================
     PÁGINA: INICIO
  ================================================ */
  function initIndexPage() {
    const btn = document.getElementById('goToQuestion');
    if (btn) btn.addEventListener('click', () => navigateTo('pregunta.html'));
  }

  /* ================================================
     PÁGINA: PREGUNTA
  ================================================ */
  function initQuestionPage() {
    const yesBtn = document.getElementById('yesBtn');
    const noBtn  = document.getElementById('noBtn');
    if (!yesBtn || !noBtn) return;

    yesBtn.addEventListener('click', () => {
      createTinyHearts(16);
      setTimeout(() => navigateTo('carta.html'), 500);
    });

    noBtn.addEventListener('click', () => {
      const m  = (noBtn.style.transform||'').match(/scale\(([^)]+)\)/);
      let sc   = m ? parseFloat(m[1]) : 1;
      sc       = Math.max(0.35, sc - 0.13);
      const rx = (Math.random()-0.5)*40, ry = (Math.random()-0.5)*25;
      noBtn.style.transform = `scale(${sc}) translate(${rx}px,${ry}px)`;
      noBtn.style.opacity   = Math.max(0.3, sc);
      const ym  = (yesBtn.style.transform||'').match(/scale\(([^)]+)\)/);
      let ys    = ym ? parseFloat(ym[1]) : 1;
      ys        = Math.min(1.9, ys+0.09);
      yesBtn.style.transform  = `scale(${ys})`;
      yesBtn.style.boxShadow  = `0 15px 35px rgba(240,100,120,${0.25+ys*0.2})`;
      createTinyHearts(5);
    });
  }

  function createTinyHearts(count) {
    count = count||8;
    const container = document.getElementById('tinyHeartsContainer');
    if (!container) return;
    const emojis = ['💖','💗','💕','✨','💝','🌸'];
    for (let i = 0; i < count; i++) {
      (function() {
        const h = document.createElement('span');
        h.textContent = emojis[Math.floor(Math.random()*emojis.length)];
        h.style.cssText = `position:absolute;left:${Math.random()*100}%;top:50%;
          animation:floatUp ${1.2+Math.random()*0.8}s ease-out forwards;
          animation-delay:${Math.random()*0.4}s;
          font-size:${14+Math.random()*20}px;opacity:0.9;pointer-events:none;`;
        container.appendChild(h);
        setTimeout(() => h.remove(), 2200);
      })();
    }
  }

  /* ================================================
     PÁGINA: CARTA
  ================================================ */
  function initLetterPage() {
    const envelope    = document.getElementById('envelope');
    const continueBtn = document.getElementById('continueToFinal');
    if (!envelope) return;
    let opened = false;

    envelope.addEventListener('click', () => {
      if (opened) return;
      opened = true;
      envelope.classList.add('open');
      createMagicParticles(10);
      if (continueBtn) {
        setTimeout(() => {
          continueBtn.style.display   = 'inline-flex';
          continueBtn.style.animation = 'fadeInUp 0.6s ease forwards';
        }, 1500);
      }
    });

    if (continueBtn) continueBtn.addEventListener('click', () => navigateTo('final.html'));
  }

  /* ================================================
     PÁGINA: FINAL
  ================================================ */
  function initFinalPage() {
    initGalaxyCanvas();

    const quotes = [
      "Eres la calma que siempre quise encontrar.",
      "Tu sonrisa ilumina hasta mis días más grises.",
      "Cada mensaje tuyo es un regalo que atesoro.",
      "Gracias por ser tan maravillosamente tú, Liz.",
      "Contigo el tiempo vuela suave y bonito.",
      "Eres mi lugar favorito para volver.",
      "Tu presencia es paz, tu risa es melodía.",
      "No sabes lo especial que eres para mí.",
      "Cada vez que te escribo, sonrío sin querer.",
      "Eres la persona más bonita que conozco.",
    ];

    const quoteEl   = document.getElementById('changingQuote');
    const changeBtn = document.getElementById('changeQuoteBtn');
    if (changeBtn && quoteEl) {
      let lastQ = quoteEl.textContent;
      changeBtn.addEventListener('click', () => {
        let q;
        do { q = quotes[Math.floor(Math.random()*quotes.length)]; } while (q === lastQ);
        lastQ = q;
        quoteEl.style.opacity   = '0';
        quoteEl.style.transform = 'translateY(8px)';
        setTimeout(() => {
          quoteEl.textContent     = q;
          quoteEl.style.opacity   = '1';
          quoteEl.style.transform = 'translateY(0)';
        }, 280);
      });
    }

    updateDaysCounter();

    const magicBtn = document.getElementById('extraMagicBtn');
    if (magicBtn) magicBtn.addEventListener('click', () => { createMagicParticles(24); createShootingStars(); });

    const tulipBtn = document.getElementById('goToTulips');
    if (tulipBtn) tulipBtn.addEventListener('click', () => navigateTo('tulipanes.html'));
  }



function updateDaysCounter() {
  const el = document.getElementById('daysNumber');
  if (!el) return;

  // Fecha desde que se conocieron
  const start = new Date('2026-04-06T00:00:00');

  // Fecha actual
  const today = new Date();

  // Diferencia en milisegundos
  const diffTime = today - start;

  // Convertir a días
  const target = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Animación del contador
  let cur = 0;

  // Velocidad de animación
  const step = target / 60;

  const iv = setInterval(() => {
    cur += step;

    if (cur >= target) {
      el.textContent = target;
      clearInterval(iv);
    } else {
      el.textContent = Math.floor(cur);
    }
  }, 30);
}


  function initGalaxyCanvas() {
    const canvas = document.getElementById('galaxyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({length:140}, () => ({
      x: Math.random()*canvas.width, y: Math.random()*canvas.height,
      r: Math.random()*1.8+0.4, a: Math.random(), da: (Math.random()-0.5)*0.018,
    }));

    (function draw() {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      stars.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fillStyle = `rgba(255,220,220,${s.a})`;
        ctx.fill();
        s.a += s.da;
        if (s.a>0.9||s.a<0.05) s.da *= -1;
      });
      requestAnimationFrame(draw);
    })();
  }

  function createShootingStars() {
    const container = document.getElementById('shootingStars');
    if (!container) return;
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('div');
      s.className = 'shooting-star';
      s.style.top  = (5+Math.random()*45)+'%';
      s.style.left = (10+Math.random()*75)+'%';
      s.style.animationDelay = (Math.random()*1.2)+'s';
      container.appendChild(s);
      setTimeout(() => s.remove(), 3000);
    }
  }

  /* ================================================
     PÁGINA: JARDÍN DE TULIPANES — REHECHO
     Los tulipanes tienen la BASE ABAJO,
     alineados con flex align-items:flex-end
     El SVG cresce de abajo hacia arriba
  ================================================ */
  function initTulipPage() {
    const garden   = document.getElementById('tulipsGarden');
    const message  = document.getElementById('flowerMessage');
    const backBtn  = document.getElementById('goBackToFinal');
    const growBtn  = document.getElementById('growTulips');
    const waterBtn = document.getElementById('waterTulips');
    if (!garden) return;

    if (backBtn)  backBtn.addEventListener('click',  () => navigateTo('final.html'));

    const flowerMessages = [
      '🌷 Cada tulipán es un pensamiento tuyo...',
      '💕 Mi cariño crece igual que estas flores...',
      '✨ Como este jardín, lo nuestro florece solo...',
      '🌸 Eres el jardín más bonito que he encontrado...',
      '🦋 Contigo todo se llena de color, Liz...',
      '💖 Tus pétalos de ternura alegran mi mundo...',
      '🌹 Esta flor te la regalo desde el corazón...',
      '🪷 Eres la flor más especial de mi jardín...',
    ];

    const tulipColors = [
      { p:['#ff8fab','#fb6f92','#c9184a'], s:'#52b788', l:'#74c69d' },
      { p:['#ffd6a5','#ffb347','#e07b00'], s:'#588157', l:'#3a7d44' },
      { p:['#d4adfc','#9d4edd','#6a0572'], s:'#52b788', l:'#74c69d' },
      { p:['#ff6b6b','#e63946','#9d0208'], s:'#588157', l:'#3a7d44' },
      { p:['#ffe5ec','#ffb3c6','#ff4d6d'], s:'#52b788', l:'#95d5b2' },
      { p:['#fff3b0','#ffd60a','#e07b00'], s:'#588157', l:'#74c69d' },
      { p:['#caf0f8','#90e0ef','#0096c7'], s:'#52b788', l:'#74c69d' },
      { p:['#ffcbf2','#f72585','#7209b7'], s:'#588157', l:'#3a7d44' },
    ];

    const tulipPhrases = [
      'Tu sonrisa alegra mi día 🌸',
      'Eres increíblemente especial 💖',
      'Me encanta hablar contigo ✨',
      'Tu presencia me da paz 🕊️',
      'Eres auténtica y hermosa 🌷',
      'Me haces muy feliz 💕',
      'Eres mi persona favorita 🦋',
      'Gracias por existir, Liz 💝',
      'Tu risa es mi canción favorita 🎵',
      'Eres única en el universo 🌙',
      'Cada día contigo es un regalo 🎁',
      'Tu forma de ser me fascina 💫',
    ];

    /* SVG del tulipán.
       El viewBox va de 0 a H.
       La BASE del tallo está en y=H (abajo).
       La flor está arriba.
       Así, cuando el contenedor flex tiene align-items:flex-end,
       el SVG se apoya en la línea de tierra. */
    function makeTulipSVG(c, stemH) {
      const W   = 56;
      const fH  = 68;           // altura de la flor (zona de pétalos)
      const H   = stemH + fH;   // altura total del SVG
      const cx  = W / 2;
      const gid = 'tg' + Math.random().toString(36).slice(2,7);

      // Tallo: de y=H (base) a y=fH (donde empieza la flor)
      const sb = H;       // stem bottom
      const st = fH;      // stem top

      // Posición de hoja: a mitad del tallo
      const lm = st + (sb-st)*0.45;

      // Centro de la flor
      const fy = st - 6;

      return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"
                   width="${W}" height="${H}">
        <defs>
          <radialGradient id="${gid}" cx="50%" cy="42%" r="55%">
            <stop offset="0%"   stop-color="${c.p[0]}"/>
            <stop offset="55%"  stop-color="${c.p[1]}"/>
            <stop offset="100%" stop-color="${c.p[2]}"/>
          </radialGradient>
        </defs>

        <!-- Tallo -->
        <path d="M${cx} ${sb} Q${cx-2} ${(st+sb)/2} ${cx} ${st}"
              stroke="${c.s}" stroke-width="3.5" fill="none" stroke-linecap="round"/>

        <!-- Hoja izquierda -->
        <path d="M${cx} ${lm+8} Q${cx-20} ${lm-8} ${cx-12} ${lm-22}
                 Q${cx-2} ${lm-8} ${cx} ${lm+8}"
              fill="${c.l}" opacity="0.92"/>

        <!-- Hoja derecha -->
        <path d="M${cx} ${lm+16} Q${cx+20} ${lm+2} ${cx+14} ${lm-14}
                 Q${cx+3} ${lm+2} ${cx} ${lm+16}"
              fill="${c.l}" opacity="0.86"/>

        <!-- Pétalos traseros (sombra) -->
        <ellipse cx="${cx-8}" cy="${fy-8}" rx="9" ry="17"
                 fill="${c.p[2]}" opacity="0.50" transform="rotate(-18,${cx-8},${fy-8})"/>
        <ellipse cx="${cx+8}" cy="${fy-8}" rx="9" ry="17"
                 fill="${c.p[2]}" opacity="0.50" transform="rotate(18,${cx+8},${fy-8})"/>

        <!-- Pétalos medios -->
        <ellipse cx="${cx-9}" cy="${fy-4}" rx="10" ry="18"
                 fill="${c.p[1]}" opacity="0.80" transform="rotate(-14,${cx-9},${fy-4})"/>
        <ellipse cx="${cx+9}" cy="${fy-4}" rx="10" ry="18"
                 fill="${c.p[1]}" opacity="0.80" transform="rotate(14,${cx+9},${fy-4})"/>

        <!-- Pétalos frontales -->
        <ellipse cx="${cx-6}" cy="${fy-2}" rx="10" ry="19"
                 fill="url(#${gid})" opacity="0.97" transform="rotate(-8,${cx-6},${fy-2})"/>
        <ellipse cx="${cx+6}" cy="${fy-2}" rx="10" ry="19"
                 fill="url(#${gid})" opacity="0.97" transform="rotate(8,${cx+6},${fy-2})"/>
        <ellipse cx="${cx}" cy="${fy-5}" rx="9.5" ry="19"
                 fill="url(#${gid})"/>

        <!-- Brillo -->
        <ellipse cx="${cx-3}" cy="${fy-16}" rx="3" ry="5.5"
                 fill="white" opacity="0.24" transform="rotate(-10,${cx-3},${fy-16})"/>
      </svg>`;
    }

    let tulipCount = 0;

    function createTulips(count) {
      garden.innerHTML = '';
      tulipCount = count;

      for (let i = 0; i < count; i++) {
        (function(idx) {
          const color  = tulipColors[idx % tulipColors.length];
          const stemH  = 75 + Math.random()*45;
          const phrase = tulipPhrases[idx % tulipPhrases.length];

          const wrap = document.createElement('div');
          wrap.className = 'tulip-wrap';
          wrap.style.animationDelay = (idx * 0.09) + 's';

          const tooltip = document.createElement('div');
          tooltip.className   = 'tulip-tooltip';
          tooltip.textContent = phrase;

          const svgWrap = document.createElement('div');
          svgWrap.className = 'tulip-svg';
          svgWrap.innerHTML = makeTulipSVG(color, stemH);

          wrap.addEventListener('click', () => {
            wrap.classList.toggle('tulip-clicked');
            createMagicParticles(5);
            if (message) {
              message.textContent = flowerMessages[Math.floor(Math.random()*flowerMessages.length)];
              message.style.animation = 'none';
              void message.offsetWidth;
              message.style.animation = 'fadeInUp 0.6s ease forwards';
            }
          });

          wrap.appendChild(tooltip);
          wrap.appendChild(svgWrap);
          garden.appendChild(wrap);
        })(i);
      }
    }

    createTulips(6);

    if (growBtn) {
      growBtn.addEventListener('click', () => {
        createTulips(Math.min(tulipCount+3, 15));
        createMagicParticles(14);
        if (message) {
          message.textContent = '🌱 ¡Nuevos tulipanes floreciendo con amor! 🌱';
          message.style.animation = 'none';
          void message.offsetWidth;
          message.style.animation = 'fadeInUp 0.6s ease forwards';
        }
      });
    }

    if (waterBtn) {
      waterBtn.addEventListener('click', () => {
        for (let i = 0; i < 32; i++) {
          (function() {
            const drop = document.createElement('div');
            drop.className = 'rain-drop';
            drop.style.left              = (3+Math.random()*94)+'vw';
            drop.style.animationDelay    = (Math.random()*1.5)+'s';
            drop.style.animationDuration = (0.5+Math.random()*0.8)+'s';
            document.body.appendChild(drop);
            setTimeout(() => drop.remove(), 3200);
          })();
        }
        garden.querySelectorAll('.tulip-svg').forEach(t => {
          t.style.filter = 'drop-shadow(0 0 12px rgba(90,200,255,0.8)) brightness(1.1)';
          setTimeout(() => { t.style.filter = ''; }, 2500);
        });
        if (message) {
          message.textContent = '💧 Regando con mucho amor... los tulipanes te lo agradecen, Liz 💧';
          message.style.animation = 'none';
          void message.offsetWidth;
          message.style.animation = 'fadeInUp 0.6s ease forwards';
        }
      });
    }

    initPetals();
  }

  function initPetals() {
    const container = document.getElementById('petalsContainer');
    if (!container) return;
    const petals = ['🌸','💮','🌷','🪷','💐','🍃'];
    function spawnPetal() {
      const p = document.createElement('span');
      p.className = 'petal';
      p.textContent = petals[Math.floor(Math.random()*petals.length)];
      p.style.left              = Math.random()*100+'%';
      p.style.top               = '-6%';
      p.style.animationDelay    = Math.random()*2+'s';
      p.style.animationDuration = (7+Math.random()*9)+'s';
      p.style.fontSize          = (16+Math.random()*22)+'px';
      container.appendChild(p);
      setTimeout(() => p.remove(), 12000);
    }
    setInterval(spawnPetal, 1600);
    for (let i = 0; i < 14; i++) setTimeout(spawnPetal, i*220);
  }

  function createMagicParticles(count) {
    count = count||12;
    const emojis = ['💫','✨','💖','🌟','💕','🦋','💗','🌸'];
    for (let i = 0; i < count; i++) {
      (function() {
        const p = document.createElement('div');
        p.className = 'magic-particle';
        p.textContent = emojis[Math.floor(Math.random()*emojis.length)];
        p.style.left              = (15+Math.random()*70)+'%';
        p.style.top               = (15+Math.random()*55)+'%';
        p.style.fontSize          = (18+Math.random()*14)+'px';
        p.style.animationDelay    = Math.random()*0.4+'s';
        p.style.animationDuration = (1.6+Math.random()*1.8)+'s';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 3200);
      })();
    }
  }

  /* ================================================
     INIT
  ================================================ */
  function init() {
    initMusic();
    initHamburgerMenu();
    initBackgroundParticles();
    initFloatingHearts();

    if      (path.includes('pregunta'))  initQuestionPage();
    else if (path.includes('carta'))     initLetterPage();
    else if (path.includes('final'))     initFinalPage();
    else if (path.includes('tulipanes')) initTulipPage();
    else                                 initIndexPage();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
