(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileLayout = window.matchMedia('(max-width: 700px)').matches;
  const get = (id) => document.getElementById(id);

  const ambient = get('ambient');
  const petals = get('petals');
  const audio = get('soundtrack');
  const startTrackBtn = get('startTrackBtn');
  const letterButton = get('letterOpen');
  const loveLetter = get('loveLetter');
  const dayCountElement = get('daysTogether');

  // Generate lightweight decorative effects only when motion is permitted.
  if (!reducedMotion && ambient) {
    const fragment = document.createDocumentFragment();
    const count = mobileLayout ? 18 : 42;

    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement('i');
      spark.className = 'spark';
      spark.style.left = `${Math.random() * 100}%`;
      spark.style.top = `${Math.random() * 100}%`;
      spark.style.setProperty('--d', `${2 + Math.random() * 5}s`);
      spark.style.animationDelay = `${-Math.random() * 6}s`;
      fragment.appendChild(spark);
    }

    ambient.appendChild(fragment);
  }

  if (!reducedMotion && petals) {
    const fragment = document.createDocumentFragment();
    const count = mobileLayout ? 6 : 12;

    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('i');
      petal.className = 'petal';
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty('--fall', `${13 + Math.random() * 17}s`);
      petal.style.setProperty('--delay', `${-Math.random() * 25}s`);
      petal.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
      fragment.appendChild(petal);
    }

    petals.appendChild(fragment);
  }

  // Calculate elapsed calendar days from the first day of the story.
  if (dayCountElement) {
    const start = new Date(2026, 5, 1);
    const now = new Date();
    const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const todayDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.max(0, Math.floor((todayDay - startDay) / 86400000));
    dayCountElement.textContent = days.toLocaleString();
  }

  // Reveal story content as it enters the viewport.
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('visible'));
  }

  // Keep the chapter indicator synchronized with the visible section.
  const navLinks = [...document.querySelectorAll('.chapter-nav a')];
  const navTargets = navLinks
    .map((link) => ({ link, target: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.target);

  if ('IntersectionObserver' in window && navTargets.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navTargets.forEach(({ link, target }) => {
          const active = target === entry.target;
          link.classList.toggle('active', active);

          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -50% 0px' });

    navTargets.forEach(({ target }) => navObserver.observe(target));
  }

  // START TRACK is the only audio control. Once started, the soundtrack loops
  // in the background; no pause button or toggle is exposed in the interface.
  if (startTrackBtn && audio) {
    startTrackBtn.addEventListener('click', async () => {
      if (!audio.paused) return;

      startTrackBtn.disabled = true;
      startTrackBtn.textContent = '♫ STARTING...';

      try {
        await audio.play();
        startTrackBtn.textContent = '♫ TRACK STARTED';
        startTrackBtn.setAttribute('aria-label', 'Soundtrack is playing');
      } catch (error) {
        startTrackBtn.disabled = false;
        startTrackBtn.textContent = '♫ START TRACK';
        console.error('Music playback failed:', error);
      }
    });

    audio.addEventListener('error', () => {
      startTrackBtn.disabled = false;
      startTrackBtn.textContent = '♫ TRY AGAIN';
      console.error('Could not load assets/music/on-and-on-we-go.mp3.');
    });
  } else if (startTrackBtn) {
    startTrackBtn.disabled = true;
    startTrackBtn.textContent = '♫ AUDIO UNAVAILABLE';
  }

  // Open and close the January love letter.
  if (letterButton && loveLetter) {
    letterButton.addEventListener('click', () => {
      const isOpen = !loveLetter.classList.contains('open');
      loveLetter.classList.toggle('open', isOpen);
      loveLetter.setAttribute('aria-hidden', String(!isOpen));
      letterButton.setAttribute('aria-expanded', String(isOpen));
      letterButton.innerHTML = isOpen
        ? 'Keep this close to your heart <span>♡</span>'
        : 'Open the letter I kept for you <span>♡</span>';

      if (isOpen) {
        window.setTimeout(() => {
          loveLetter.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }, reducedMotion ? 0 : 100);
      }
    });
  }
})();
