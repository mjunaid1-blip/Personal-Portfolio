(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reload site at top when tapping/clicking JUNAID WAQAR in the header
  const brandLink = $('.brand');
  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo(0, 0);
      window.location.reload();
    });
  }

  // Reload Intro Shutter Sequence (00% -> 100%, then lift curtain & reveal hero)
  const pageIntro = $('#page-intro');
  const introPct = $('#intro-pct');
  const introFill = $('#intro-fill');

  if (pageIntro && !reducedMotion) {
    const startIntro = performance.now();
    const introDuration = 680;
    const tickIntro = (now) => {
      const t = Math.min(1, (now - startIntro) / introDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);
      if (introPct) introPct.textContent = `${String(pct).padStart(2, '0')}%`;
      if (introFill) introFill.style.transform = `scaleX(${eased})`;

      if (t < 1) {
        requestAnimationFrame(tickIntro);
      } else {
        pageIntro.classList.add('is-leaving');
        requestAnimationFrame(() => {
          document.documentElement.classList.add('is-loaded');
        });
      }
    };
    requestAnimationFrame(tickIntro);
  } else {
    if (pageIntro) pageIntro.classList.add('is-leaving');
    document.documentElement.classList.add('is-loaded');
  }

  // Helper for SVG sprite icons
  const icon = (id) => `<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#${id}"/></svg>`;

  // Populate Marquee, Skills, and Learning lists
  const coreSkills = [
    ['html', 'HTML'],
    ['css', 'CSS'],
    ['cpp', 'C++'],
    ['python', 'Python'],
    ['numpy', 'NumPy'],
    ['pandas', 'pandas'],
    ['mpl', 'matplotlib']
  ];

  const learningSkills = [
    ['powerbi', 'Power BI', 'Business intelligence', 36],
    ['tableau', 'Tableau', 'Data visualization', 0],
    ['sql', 'SQL', 'Databases', 0]
  ];

  const allMarquee = [...coreSkills, ...learningSkills.map(([id, name]) => [id, name])];
  const marqueeTrack = $('#marquee-track');
  if (marqueeTrack) {
    let chips = '';
    for (let repeat = 0; repeat < 3; repeat++) {
      chips += allMarquee.map(([id, name]) => `<span class="chip">${icon(id)}${name}</span>`).join('');
    }
    marqueeTrack.innerHTML = chips;
  }

  const skillsGrid = $('#skills-list');
  if (skillsGrid) {
    skillsGrid.innerHTML = coreSkills
      .map(([id, name]) => `<div class="skill-tile">${icon(id)}<span>${name}</span></div>`)
      .join('');
  }

  const learningList = $('#learning-list');
  if (learningList) {
    learningList.innerHTML = learningSkills
      .map(
        ([id, name, sub, pct]) =>
          `<div class="learn-row" tabindex="0" style="--pct:${pct}%">${icon(id)}<div class="learn-slot"><div class="learn-front"><strong>${name}</strong><small>${sub}</small></div><div class="learn-back" aria-hidden="true"><div class="learn-progress-head"><span class="mono">${name}</span><span class="mono learn-pct">${pct}%</span></div><div class="learn-track"><span class="learn-fill"></span></div></div></div><span class="pulse-dot" aria-hidden="true"></span></div>`
      )
      .join('');
  }

  // Islamabad PKT Live Clock
  function updateClock() {
    const el = $('#clock');
    if (!el) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date());
      el.textContent = `Islamabad ${formatted} PKT`;
    } catch {
      el.textContent = 'Islamabad PKT';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  // Theme Toggle (Pill Switch)
  const root = document.documentElement;
  const themeBtn = $('#theme-toggle');
  const applyTheme = (mode) => {
    root.dataset.theme = mode;
    if (themeBtn) themeBtn.setAttribute('aria-checked', String(mode === 'light'));
    if (window.PortfolioScene) window.PortfolioScene.setTheme(mode);
  };

  try {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    }
  } catch {
    // Ignore storage access errors
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch {
        // Ignore storage access errors
      }
    });
  }

  // Mobile Navigation Drawer
  const menuBtn = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('is-open');
      mobileMenu.hidden = true;
    };

    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        menuBtn.setAttribute('aria-expanded', 'true');
        mobileMenu.hidden = false;
        mobileMenu.classList.add('is-open');
      }
    });

    $$('#mobile-menu a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  // Subtle Cursor-Following Glow Beneath Navbar
  const siteHeader = $('.site-header');
  if (siteHeader && !reducedMotion) {
    siteHeader.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = siteHeader.getBoundingClientRect();
        siteHeader.style.setProperty('--nav-x', `${(e.clientX - rect.left).toFixed(1)}px`);
        siteHeader.style.setProperty('--nav-y', `${(e.clientY - rect.top).toFixed(1)}px`);
        siteHeader.style.setProperty('--nav-glow', '1');
      },
      { passive: true }
    );
    siteHeader.addEventListener('pointerleave', () => {
      siteHeader.style.setProperty('--nav-glow', '0');
    });
  }

  // Metric Counter Animation
  function animateCounter(el) {
    const target = Number(el.dataset.count || 0);
    if (reducedMotion) {
      el.textContent = String(target);
      return;
    }
    let start = null;
    function step(ts) {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / 900, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // IntersectionObserver for reveals & active nav
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
          revealObs.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );
    $$('.reveal-up').forEach((el) => revealObs.observe(el));

    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          $$('.nav-links a, #mobile-menu a').forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-25% 0px -55% 0px' }
    );
    $$('.section-track').forEach((sec) => navObs.observe(sec));
  } else {
    $$('.reveal-up').forEach((el) => el.classList.add('is-visible'));
    $$('[data-count]').forEach((el) => {
      el.textContent = el.dataset.count || '0';
    });
  }

  // Split JUNAID WAQAR wordmark & brand into individual hoverable letters
  const splitLetters = (el) => {
    if (!el) return;
    const text = el.textContent || '';
    el.innerHTML = Array.from(text)
      .map((ch) => (ch === ' ' ? '<span class="char-space">&nbsp;</span>' : `<span class="char">${ch}</span>`))
      .join('');
  };
  splitLetters($('.word-left'));
  splitLetters($('.word-right'));
  splitLetters($('.brand span'));

  // Dynamic Sticky Section Pinning + Depth Separation (Venus-style curtain wipe)
  const sectionLayers = $$('.section-layer');
  const updateStickyOffsets = () => {
    if (reducedMotion) return;
    const vh = window.innerHeight;
    const headerH = window.innerWidth <= 760 ? 74 : 84;
    sectionLayers.forEach((layer) => {
      const h = layer.offsetHeight;
      if (h + headerH <= vh) {
        layer.style.top = `${headerH}px`;
      } else {
        layer.style.top = `${Math.round(vh - h)}px`;
      }
    });
  };
  updateStickyOffsets();
  window.addEventListener('load', updateStickyOffsets);
  window.addEventListener('resize', updateStickyOffsets);

  // Scroll Choreography Loop (Progress bar, Three.js sync, Hero Parallax, Marquee, Sticky Depth)
  const progressBar = $('#progress-bar');
  const scrollPct = $('#scroll-pct');
  const sceneState = $('#scene-state');
  const heroPortrait = $('#hero-portrait');
  const heroPortraitImg = $('#hero-portrait img');
  const heroBottomFade = $('.hero-bottom-fade');
  const parallaxWords = $$('[data-parallax]');
  let scrollQueued = false;

  function onScrollFrame() {
    scrollQueued = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
    const heroRatio = Math.max(0, Math.min(1, scrollY / Math.max(600, window.innerHeight * 1.9)));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }
    if (scrollPct) {
      scrollPct.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
    }
    if (sceneState) {
      if (progress < 0.25) sceneState.textContent = 'ORBIT';
      else if (progress < 0.6) sceneState.textContent = 'WAVE';
      else if (progress < 0.85) sceneState.textContent = 'LATTICE';
      else sceneState.textContent = 'HORIZON';
    }

    if (window.PortfolioScene) {
      window.PortfolioScene.setScroll(progress);
      if (typeof window.PortfolioScene.setHeroDissolve === 'function') {
        window.PortfolioScene.setHeroDissolve(heroRatio, scrollY);
      }
    }

    if (!reducedMotion) {
      if (heroPortrait) {
        const lift = Math.min(scrollY * 0.06, 80);
        const shrink = Math.max(0.94, 1 - scrollY * 0.0001);
        heroPortrait.style.transform = `translate3d(0, ${-lift}px, 0) scale(${shrink})`;
      }
      parallaxWords.forEach((el) => {
        const factor = Number(el.dataset.parallax || 0);
        el.style.transform = `translateX(${scrollY * factor}px)`;
      });

      // Depth recession when next sticky layer glides up over current layer (fade out fully to avoid ghosting)
      const vh = window.innerHeight;
      sectionLayers.forEach((layer, idx) => {
        const next = sectionLayers[idx + 1];
        if (!next) {
          layer.style.transform = '';
          layer.style.opacity = '';
          layer.style.visibility = '';
          return;
        }
        const nextTop = next.getBoundingClientRect().top;
        const overlap = Math.max(0, Math.min(1, (vh - nextTop) / vh));
        layer.style.transform = overlap > 0 ? `scale(${(1 - overlap * 0.04).toFixed(4)})` : '';
        const op = overlap > 0.85 ? 0 : 1 - overlap * 0.65;
        layer.style.opacity = overlap > 0 ? String(Math.max(0, op).toFixed(3)) : '';
        layer.style.visibility = overlap > 0.92 ? 'hidden' : '';
      });
    }
  }

  function requestScrollFrame() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  onScrollFrame();

  // Middle-Section Smart Navbar Hide/Show:
  // - Always visible near top (<220px) and bottom (<260px from end)
  // - Vanishes when scrolling down in the middle of the site
  // - On upward scroll in the middle, stays hidden while scrolling;
  //   appears on scroll stop ONLY if it was a small upward scroll (<= 260px).
  if (siteHeader) {
    let lastNavY = window.scrollY || document.documentElement.scrollTop;
    let upScrollDist = 0;
    let navStopTimer = null;

    const updateNavbarVisibility = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const inTopZone = y < 220;
      const inBottomZone = maxScroll - y < 260;
      const menuOpen = mobileMenu && mobileMenu.classList.contains('is-open');

      if (inTopZone || inBottomZone || menuOpen) {
        clearTimeout(navStopTimer);
        upScrollDist = 0;
        siteHeader.classList.remove('is-nav-hidden');
        lastNavY = y;
        return;
      }

      const dy = y - lastNavY;
      lastNavY = y;

      if (dy > 2) {
        // Scrolling down in middle -> vanish immediately
        clearTimeout(navStopTimer);
        upScrollDist = 0;
        siteHeader.classList.add('is-nav-hidden');
      } else if (dy < -1) {
        // Scrolling up in middle -> accumulate upward distance; wait for scroll stop
        upScrollDist += Math.abs(dy);
        clearTimeout(navStopTimer);
        navStopTimer = setTimeout(() => {
          if (upScrollDist > 8 && upScrollDist <= 260) {
            siteHeader.classList.remove('is-nav-hidden');
          }
          upScrollDist = 0;
        }, 160);
      }
    };

    window.addEventListener('scroll', updateNavbarVisibility, { passive: true });
  }

  // Continuous Leftward Skills Marquee (Pauses smoothly on hover, resumes on mouse leave)
  const marqueeStrip = $('.marquee-strip');
  if (marqueeTrack && marqueeStrip && !reducedMotion) {
    let marqueeOffset = 0;
    let marqueeHovered = false;
    let speedFactor = 1;
    let lastTs = performance.now();

    marqueeStrip.addEventListener('mouseenter', () => {
      marqueeHovered = true;
    });
    marqueeStrip.addEventListener('mouseleave', () => {
      marqueeHovered = false;
    });

    const tickMarquee = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const targetFactor = marqueeHovered ? 0 : 1;
      speedFactor += (targetFactor - speedFactor) * 0.14;

      if (speedFactor > 0.002) {
        const loopWidth = marqueeTrack.scrollWidth / 3 || 1;
        marqueeOffset = (marqueeOffset + 48 * speedFactor * dt) % loopWidth;
        marqueeTrack.style.transform = `translate3d(${-marqueeOffset.toFixed(2)}px, 0, 0)`;
      }

      requestAnimationFrame(tickMarquee);
    };
    requestAnimationFrame(tickMarquee);
  }

  // Subtle Magnetic Buttons
  if (!reducedMotion) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Portrait Cutout Hover 3D Tilt, Floating Parallax & Backside Glow Boost
    const attachPortraitTilt = (imgEl, stageEl, baseOffsetX) => {
      if (!imgEl) return;
      let targetX = 0;
      let targetY = 0;
      let targetRx = 0;
      let targetRy = 0;
      let targetScale = 1;
      let curX = 0;
      let curY = 0;
      let curRx = 0;
      let curRy = 0;
      let curScale = 1;
      let portraitRaf = null;

      const tickPortrait = () => {
        curX += (targetX - curX) * 0.12;
        curY += (targetY - curY) * 0.12;
        curRx += (targetRx - curRx) * 0.12;
        curRy += (targetRy - curRy) * 0.12;
        curScale += (targetScale - curScale) * 0.12;

        const prefix = baseOffsetX ? `translateX(${baseOffsetX}) ` : '';
        imgEl.style.transform =
          `${prefix}perspective(900px) translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) ` +
          `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) scale(${curScale.toFixed(4)})`;

        const settled =
          Math.abs(targetX - curX) < 0.05 &&
          Math.abs(targetY - curY) < 0.05 &&
          Math.abs(targetRx - curRx) < 0.05 &&
          Math.abs(targetRy - curRy) < 0.05 &&
          Math.abs(targetScale - curScale) < 0.0005;

        if (!settled) {
          portraitRaf = requestAnimationFrame(tickPortrait);
        } else {
          portraitRaf = null;
        }
      };

      const startPortraitLoop = () => {
        if (!portraitRaf) portraitRaf = requestAnimationFrame(tickPortrait);
      };

      imgEl.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = imgEl.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

        targetX = nx * 16;
        targetY = ny * 10 - 8;
        targetRy = nx * 7.5;
        targetRx = -ny * 5;
        targetScale = 1.045;
        imgEl.classList.add('is-hovered');
        if (stageEl) stageEl.classList.add('is-glow-boost');
        startPortraitLoop();
      });

      imgEl.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        targetRx = 0;
        targetRy = 0;
        targetScale = 1;
        imgEl.classList.remove('is-hovered');
        if (stageEl) stageEl.classList.remove('is-glow-boost');
        startPortraitLoop();
      });
    };

    const primaryStageEl = $('#hero-primary-stage');
    const heroStageEl = $('#hero-stage');
    attachPortraitTilt($('#hero-portrait img'), primaryStageEl, '-4.2%');
    attachPortraitTilt($('#aspiring-portrait img'), heroStageEl, '');

    // Gentle Mouse Parallax on Hero Editorial Headlines
    const depthEls = $$('.hero-editorial-title [data-depth]');
    if (heroStageEl && depthEls.length > 0) {
      let targetPx = 0;
      let targetPy = 0;
      let curPx = 0;
      let curPy = 0;
      let depthRaf = null;

      const tickDepth = () => {
        curPx += (targetPx - curPx) * 0.08;
        curPy += (targetPy - curPy) * 0.08;
        depthEls.forEach((el) => {
          const d = Number(el.dataset.depth || 0);
          const tx = curPx * d * 420;
          const ty = curPy * d * 260;
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        });
        if (Math.abs(targetPx - curPx) > 0.002 || Math.abs(targetPy - curPy) > 0.002) {
          depthRaf = requestAnimationFrame(tickDepth);
        } else {
          depthRaf = null;
        }
      };

      heroStageEl.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = heroStageEl.getBoundingClientRect();
        targetPx = ((e.clientX - r.left) / r.width) * 2 - 1;
        targetPy = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (!depthRaf) depthRaf = requestAnimationFrame(tickDepth);
      }, { passive: true });

      heroStageEl.addEventListener('pointerleave', () => {
        targetPx = 0;
        targetPy = 0;
        if (!depthRaf) depthRaf = requestAnimationFrame(tickDepth);
      });
    }
  }

  // Hero 3D Dotted Data Wave Canvas + Moving Glowing Nodes
  const waveCanvas = $('#hero-wave-canvas');
  if (waveCanvas) {
    const wctx = waveCanvas.getContext('2d');
    const isLowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const cols = isLowPower ? 48 : 84;
    const rows = isLowPower ? 12 : 20;
    let cw = 0;
    let ch = 0;
    let waveMouseX = 0;
    let waveMouseY = 0;

    const resizeWave = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isLowPower ? 1.25 : 1.75);
      const rect = waveCanvas.getBoundingClientRect();
      cw = rect.width || window.innerWidth;
      ch = rect.height || window.innerHeight;
      waveCanvas.width = Math.round(cw * dpr);
      waveCanvas.height = Math.round(ch * dpr);
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeWave();
    window.addEventListener('resize', resizeWave);

    if (!reducedMotion) {
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        waveMouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        waveMouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      }, { passive: true });
    }

    const nodeSpecs = [
      { u: 0.12, v: 0.38, speed: 0.018, stem: 34 },
      { u: 0.74, v: 0.48, speed: -0.014, stem: 42 },
      { u: 0.84, v: 0.30, speed: 0.012, stem: 30 },
      { u: 0.92, v: 0.56, speed: -0.016, stem: 38 }
    ];

    const renderWave = (nowMs) => {
      const t = reducedMotion ? 0.6 : nowMs * 0.00085;
      wctx.clearRect(0, 0, cw, ch);

      const isLight = root.dataset.theme === 'light';
      const dotRgb = isLight ? '18,20,25' : '255,255,255';
      const baseTop = ch * 0.68;
      const spreadY = ch * 0.32;
      const tiltX = waveMouseX * 14;
      const tiltY = waveMouseY * 8;

      const evalWave = (u, v) => {
        const nx = (u - 0.5) * 2;
        const crest =
          Math.sin(u * 9.5 + t) * 24 +
          Math.cos(v * 6.0 - t * 0.75) * 16 +
          Math.sin((u + v) * 11.0 + t * 0.6) * 9;
        // Lift gently toward outer left/right edges like reference wave
        const edgeLift = Math.pow(Math.abs(nx), 1.65) * (ch * 0.14);
        const px = u * cw + tiltX * (0.4 + v * 0.6);
        const py = baseTop + v * spreadY - crest - edgeLift + tiltY * v;
        return { px, py };
      };

      for (let r = 0; r < rows; r++) {
        const v = r / Math.max(1, rows - 1);
        const perspective = 0.55 + v * 0.45;
        const alpha = (0.14 + v * 0.38) * (1 - Math.abs(v - 0.55) * 0.35);
        wctx.fillStyle = `rgba(${dotRgb},${alpha.toFixed(3)})`;

        for (let c = 0; c < cols; c++) {
          const u = c / Math.max(1, cols - 1);
          const { px, py } = evalWave(u, v);
          const radius = 0.8 + perspective * 0.85;
          wctx.beginPath();
          wctx.arc(px, py, radius, 0, Math.PI * 2);
          wctx.fill();
        }
      }

      // Draw glowing data nodes on thin vertical stems moving along the wave
      nodeSpecs.forEach((spec, idx) => {
        const movingU = ((spec.u + (reducedMotion ? 0 : t * spec.speed)) % 1 + 1) % 1;
        const { px, py } = evalWave(movingU, spec.v);
        const headY = py - spec.stem;

        wctx.strokeStyle = `rgba(${dotRgb},0.34)`;
        wctx.lineWidth = 1;
        wctx.beginPath();
        wctx.moveTo(px, py);
        wctx.lineTo(px, headY);
        wctx.stroke();

        const glowR = 7 + Math.sin(t * 2 + idx) * 1.5;
        const grad = wctx.createRadialGradient(px, headY, 0, px, headY, glowR);
        grad.addColorStop(0, `rgba(${dotRgb},0.95)`);
        grad.addColorStop(0.4, `rgba(${dotRgb},0.35)`);
        grad.addColorStop(1, `rgba(${dotRgb},0)`);
        wctx.fillStyle = grad;
        wctx.beginPath();
        wctx.arc(px, headY, glowR, 0, Math.PI * 2);
        wctx.fill();

        wctx.fillStyle = `rgba(${dotRgb},1)`;
        wctx.beginPath();
        wctx.arc(px, headY, 2.2, 0, Math.PI * 2);
        wctx.fill();
      });

      if (!reducedMotion) {
        requestAnimationFrame(renderWave);
      }
    };

    if (reducedMotion) {
      renderWave(0);
    } else {
      requestAnimationFrame(renderWave);
    }
  }

  // Demo 1: Run-Length Encoding (RLE)
  const sample = 'A'.repeat(40) + 'B'.repeat(20) + 'C'.repeat(35) + 'D'.repeat(25);
  const runs = sample.match(/(.)\1*/g).map((seg) => [seg.length, seg[0]]);
  const encoded = runs.map(([n, ch]) => n + ch).join('');
  const restored = runs.map(([n, ch]) => ch.repeat(n)).join('');
  const baseWidths = [94, 68, 84, 52, 74];
  let isCompressed = false;

  const inputLines = $('#input-lines');
  const outputLines = $('#output-lines');
  const inputSize = $('#input-size');
  const outputSize = $('#output-size');
  const compressNote = $('#compress-note');
  const compressBtn = $('#compress-btn');

  if (inputLines && outputLines && compressBtn) {
    inputLines.innerHTML = baseWidths.map((w) => `<i style="width:${w}%"></i>`).join('');
    outputLines.innerHTML = baseWidths.map((w) => `<i style="width:${w}%"></i>`).join('');
    inputSize.textContent = `${sample.length} B`;

    compressBtn.addEventListener('click', () => {
      isCompressed = !isCompressed;
      outputSize.textContent = isCompressed ? `${encoded.length} B` : '—';
      outputLines.querySelectorAll('i').forEach((bar, idx) => {
        const w = isCompressed
          ? Math.max(8, (baseWidths[idx] * encoded.length) / sample.length)
          : baseWidths[idx];
        bar.style.width = `${w}%`;
      });
      compressNote.textContent = isCompressed
        ? `${Math.round((1 - encoded.length / sample.length) * 100)}% smaller · ${restored === sample ? 'exact match' : 'error'}`
        : 'Sample run-length encoding';
      compressBtn.textContent = isCompressed ? 'Reset ↺' : 'Compress ↗';
    });
  }

  // Demo 2: Procedural Canvas Landscape & Live Downsampling
  const origCanvas = $('#original-image');
  const compCanvas = $('#compressed-image');
  const slider = $('#quality-slider');
  const qualityVal = $('#quality-value');
  const resBadge = $('#resolution-badge');

  if (origCanvas && compCanvas && slider) {
    const ctx = origCanvas.getContext('2d');
    const compCtx = compCanvas.getContext('2d');

    const sky = ctx.createLinearGradient(0, 0, 0, 130);
    sky.addColorStop(0, '#182039');
    sky.addColorStop(0.65, '#7e6285');
    sky.addColorStop(1, '#f2b895');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 240, 130);

    ctx.fillStyle = '#ffe2bc';
    ctx.beginPath();
    ctx.arc(172, 42, 18, 0, Math.PI * 2);
    ctx.fill();

    const drawMountain = (color, pts) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 130);
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(240, 130);
      ctx.closePath();
      ctx.fill();
    };

    drawMountain('#4a5c7e', [[0, 92], [44, 38], [74, 72], [112, 26], [150, 82], [192, 44], [240, 88]]);
    drawMountain('#2d4360', [[0, 106], [36, 72], [78, 100], [122, 58], [162, 92], [208, 64], [240, 92]]);
    drawMountain('#162b40', [[0, 114], [40, 92], [82, 116], [126, 88], [164, 108], [202, 84], [240, 102]]);

    const tmpCanvas = document.createElement('canvas');
    const updateDownsample = () => {
      const q = Number(slider.value);
      const w = Math.max(1, Math.round((240 * q) / 100));
      const h = Math.max(1, Math.round((130 * q) / 100));
      tmpCanvas.width = w;
      tmpCanvas.height = h;
      tmpCanvas.getContext('2d').drawImage(origCanvas, 0, 0, w, h);
      compCtx.imageSmoothingEnabled = false;
      compCtx.clearRect(0, 0, 240, 130);
      compCtx.drawImage(tmpCanvas, 0, 0, 240, 130);
      qualityVal.textContent = `${q}%`;
      resBadge.textContent = `${w} PX`;
    };
    slider.addEventListener('input', updateDownsample);
    updateDownsample();
  }

  // Demo 3: Data Quest Bar Chart Toggle
  const chartStage = $('#chart-stage');
  const chartDatasets = [
    [35, 62, 49, 82, 70, 94],
    [76, 43, 91, 58, 83, 66]
  ];

  if (chartStage) {
    chartStage.innerHTML = chartDatasets[0]
      .map(
        (val, idx) =>
          `<div class="chart-col"><div class="chart-bar" style="--h:${val}%" data-val="${val}"></div><span>${String.fromCharCode(65 + idx)}</span></div>`
      )
      .join('');

    const setChart = (index) => {
      $$('.chart-bar').forEach((bar, i) => {
        const val = chartDatasets[index][i];
        bar.style.setProperty('--h', `${val}%`);
        bar.dataset.val = String(val);
      });
      $$('[data-chart]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.chart) === index));
      });
    };

    $$('[data-chart]').forEach((btn) => {
      btn.addEventListener('click', () => setChart(Number(btn.dataset.chart)));
    });
  }

  // Demo 4: O(sqrt(n)) Prime Checker
  const primeGrid = $('#prime-grid');
  const primeInput = $('#prime-number');
  const primeBtn = $('#prime-run');
  const primeResult = $('#prime-result');

  if (primeGrid && primeInput && primeBtn && primeResult) {
    primeGrid.innerHTML = Array.from({ length: 24 }, (_, i) => `<span data-div="${i + 2}">${i + 2}</span>`).join('');

    const runPrimeCheck = () => {
      const n = Number(primeInput.value);
      $$('#prime-grid span').forEach((cell) => {
        cell.className = '';
      });

      if (!Number.isInteger(n) || n < 2 || n > 9999) {
        primeResult.textContent = 'Enter a whole number from 2 to 9999.';
        return;
      }

      let divisor = 0;
      let checks = 0;
      for (let d = 2; d * d <= n; d++) {
        checks++;
        const cell = primeGrid.querySelector(`[data-div="${d}"]`);
        if (cell) cell.classList.add('checked');
        if (n % d === 0) {
          divisor = d;
          if (cell) cell.classList.add('factor');
          break;
        }
      }

      primeResult.textContent = divisor
        ? `${n} is composite · factor ${divisor} · ${checks} checks`
        : `${n} is prime · ${checks} divisor checks`;
    };

    primeBtn.addEventListener('click', runPrimeCheck);
    primeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runPrimeCheck();
    });
  }

  // Custom Architectural Pointer Cursor & Dynamic State Changes
  const cursorEl = $('#custom-cursor');
  const cursorLabel = $('#cursor-label');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursorEl && finePointer && !reducedMotion) {
    document.documentElement.classList.add('has-custom-cursor');
    const arrowEl = cursorEl.querySelector('.cursor-arrow');
    const coreEl = cursorEl.querySelector('.cursor-core');
    const bracketEl = cursorEl.querySelector('.cursor-bracket');
    let mouseX = -100;
    let mouseY = -100;
    let bracketX = -100;
    let bracketY = -100;
    let cursorVisible = false;
    let cursorRaf = null;

    const setCursorState = (state, label) => {
      cursorEl.classList.remove('is-pointer', 'is-card', 'is-portrait', 'is-range', 'is-text', 'has-label');
      if (state) cursorEl.classList.add(state);
      if (label && cursorLabel) {
        cursorLabel.textContent = label;
        cursorEl.classList.add('has-label');
      } else if (cursorLabel) {
        cursorLabel.textContent = '';
      }
    };

    const tickCursor = () => {
      bracketX += (mouseX - bracketX) * 0.16;
      bracketY += (mouseY - bracketY) * 0.16;

      if (arrowEl) arrowEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      if (coreEl) coreEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      if (bracketEl) {
        const angle = cursorEl.classList.contains('is-pointer') || cursorEl.classList.contains('is-portrait') || cursorEl.classList.contains('is-range') ? 0 : 45;
        bracketEl.style.transform = `translate3d(${bracketX}px, ${bracketY}px, 0) rotate(${angle}deg)`;
      }
      if (cursorLabel) {
        cursorLabel.style.transform = `translate3d(${bracketX + 22}px, ${bracketY + 20}px, 0)`;
      }

      if (Math.abs(mouseX - bracketX) > 0.2 || Math.abs(mouseY - bracketY) > 0.2) {
        cursorRaf = requestAnimationFrame(tickCursor);
      } else {
        cursorRaf = null;
      }
    };

    const startCursorLoop = () => {
      if (!cursorRaf) cursorRaf = requestAnimationFrame(tickCursor);
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!cursorVisible) {
          bracketX = mouseX;
          bracketY = mouseY;
          cursorVisible = true;
          cursorEl.classList.add('is-active');
        }
        startCursorLoop();

        const target = e.target;
        if (!(target instanceof Element)) return;

        if (target.closest('input[type="range"]')) {
          setCursorState('is-range', 'DRAG');
        } else if (target.closest('input[type="number"], input[type="text"], textarea')) {
          setCursorState('is-text', '');
        } else if (target.closest('a, button, .btn, .mini-btn, .theme-switch, .circle-icon')) {
          const el = target.closest('a, button');
          const isExternal = el && el.getAttribute('target') === '_blank';
          setCursorState('is-pointer', isExternal ? 'OPEN ↗' : '');
        } else if (target.closest('#hero-portrait img, #aspiring-portrait img')) {
          setCursorState('is-portrait', 'JW');
        } else if (target.closest('.project-card, .skill-tile, .learn-row, .milestone-card, .marquee-strip .chip')) {
          setCursorState('is-card', '');
        } else {
          setCursorState('', '');
        }
      },
      { passive: true }
    );

    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') cursorEl.classList.add('is-down');
    });

    window.addEventListener('pointerup', () => {
      cursorEl.classList.remove('is-down');
    });

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      cursorEl.classList.remove('is-active');
    });
  }
})();
