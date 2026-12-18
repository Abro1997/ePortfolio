// Preserve bookmarks to the earlier one-page portfolio when the site is updated.
(() => {
  const legacy={education:'education.html',projects:'projects.html',mobility:'mobility.html',csr:'csr.html',career:'career.html'};
  if(document.body.classList.contains('home-page')){
    const key=location.hash.slice(1);
    if(Object.hasOwn(legacy,key)) location.replace(legacy[key]);
  }
})();


// A client-side Easter egg, not a security or authentication boundary.
(() => {
  const trigger = document.querySelector('.terminal-trigger');
  const dialog = document.querySelector('#secret-terminal');
  if (!trigger || !dialog) return;
  const login = document.querySelector('#terminal-login');
  const game = document.querySelector('#terminal-game');
  const gameScreen = document.querySelector('#game-screen');
  const status = document.querySelector('#terminal-status');
  const form = document.querySelector('#code-form');
  const submit = form.querySelector('button');
  const fields = [...form.querySelectorAll('input')];
  const motion = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, loadTimer, closeTimer;
  let closing = false;

  function setOrigin() {
    const screen = trigger.getBoundingClientRect();
    const panel = dialog.getBoundingClientRect();
    dialog.style.setProperty('--from-x', (screen.x + screen.width / 2 - panel.x - panel.width / 2) + 'px');
    dialog.style.setProperty('--from-y', (screen.y + screen.height / 2 - panel.y - panel.height / 2) + 'px');
  }
  function closeTerminal() {
    if (!dialog.open || closing) return;
    closing = true;
    clearTimeout(timer);
    clearTimeout(loadTimer);
    if (!motion()) { dialog.close(); return; }
    dialog.classList.remove('power-on');
    setOrigin();
    dialog.classList.add('power-off');
    closeTimer = setTimeout(() => { if (dialog.open) dialog.close(); }, 320);
  }

  function reset() {
    clearTimeout(timer);
    clearTimeout(loadTimer);
    clearTimeout(closeTimer);
    closing = false;
    gameScreen.replaceChildren();
    gameScreen.classList.remove('frame-ready');
    gameScreen.removeAttribute('aria-busy');
    dialog.classList.remove('unlocked','power-on','power-off');
    login.hidden = false;
    game.hidden = true;
    fields.forEach(field => { field.value = ''; field.disabled = false; });
    submit.disabled = false;
    submit.classList.remove('is-booting');
    submit.textContent = '[ UNLOCK ]';
    status.classList.remove('denied','granted');
    status.textContent = '> AWAITING INPUT_';
  }
  trigger.addEventListener('click', () => {
    reset();
    dialog.showModal();
    setOrigin();
    dialog.classList.add('power-on');
    fields[0].focus();
  });
  dialog.querySelector('.terminal-close').addEventListener('click', closeTerminal);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeTerminal(); });
  dialog.addEventListener('close', () => { reset(); trigger.focus(); });
  fields.forEach((field, i) => {
    field.addEventListener('input', () => {
      field.value = field.value.replace(/[^0-9]/g, '').slice(0, 1);
      if (field.value && i < fields.length - 1) fields[i + 1].focus();
      else if (field.value) submit.focus();
    });
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !field.value && i > 0) {
        event.preventDefault();
        fields[i - 1].focus();
        fields[i - 1].value = '';
      }
      if (event.key === 'ArrowLeft' && i > 0) fields[i - 1].focus();
      if (event.key === 'ArrowRight' && i < fields.length - 1) fields[i + 1].focus();
    });
    field.addEventListener('paste', (event) => {
      const pasted = event.clipboardData.getData('text').replace(/[^0-9]/g, '');
      if (!pasted) return;
      event.preventDefault();
      const start = pasted.length >= fields.length ? 0 : i;
      const values = pasted.slice(0, fields.length - start);
      [...values].forEach((value, j) => fields[start + j].value = value);
      const next = start + values.length;
      (fields[next] || submit).focus();
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const code = fields.map(field => field.value).join('');
    if (code !== '0914') {
      status.textContent = '> ACCESS DENIED. TRY AGAIN.';
      status.classList.add('denied');
      fields.forEach(field => field.value = '');
      fields[0].focus();
      return;
    }
    status.textContent = '> ACCESS GRANTED. BOOTING...';
    status.classList.remove('denied');
    status.classList.add('granted');
    submit.disabled = true;
    submit.classList.add('is-booting');
    submit.textContent = 'BOOTING...';
    fields.forEach(field => field.disabled = true);
    timer = setTimeout(() => {
      if (!dialog.open || closing) return;
      login.hidden = true;
      game.hidden = false;
      dialog.classList.remove('power-on');
      dialog.classList.add('unlocked');
      gameScreen.setAttribute('aria-busy','true');
      const skeleton = document.createElement('div');
      skeleton.className = 'game-skeleton';
      skeleton.innerHTML = '<div class="game-skeleton-display" aria-hidden="true"><i></i><i></i><i></i></div><p role="status">LOADING GAME...</p>';
      gameScreen.append(skeleton);
      const frame = document.createElement('iframe');
      frame.title = 'Play Freedoom';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-pointer-lock');
      frame.setAttribute('allow', 'fullscreen; autoplay; gamepad');
      frame.setAttribute('allowfullscreen', '');
      frame.referrerPolicy = 'no-referrer';
      // The embedded document has its own engine loading screen once loaded.
      frame.addEventListener('load', () => {
        if (!dialog.open || closing || !frame.isConnected) return;
        clearTimeout(loadTimer);
        gameScreen.classList.add('frame-ready');
        gameScreen.setAttribute('aria-busy', 'false');
        skeleton.remove();
      }, {once:true});
      frame.src = 'https://danborden1.github.io/doom-web/';
      gameScreen.append(frame);
      loadTimer = setTimeout(() => {
        if (skeleton.isConnected) skeleton.querySelector('p').textContent = 'WAITING FOR GAME HOST...';
      }, 12000);
      dialog.querySelector('.terminal-close').focus();
    }, motion() ? 750 : 0);
  });
})();

// Microinteractions are progressively enhanced, and never replace usable links.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reduced.matches) return;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // Section indicator glides from the previous section after a normal page navigation.
  const nav = document.querySelector('.site-nav');
  const current = nav?.querySelector('a.current');
  const memoryKey = 'am-section-glide';
  if (nav && current) {
    const links = [...nav.querySelectorAll('a[href]')];
    let last = null;
    try {
      last = JSON.parse(sessionStorage.getItem(memoryKey) || 'null');
      sessionStorage.removeItem(memoryKey);
    } catch {}
    nav.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || link === current || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduced.matches) return;
      try {
        sessionStorage.setItem(memoryKey, JSON.stringify({
          from:current.getAttribute('href'), to:link.getAttribute('href'), time:Date.now()
        }));
      } catch {}
    });
    const mount = () => {
      if (reduced.matches) return;
      const marker = document.createElement('span');
      marker.className = 'nav-glider';
      marker.setAttribute('aria-hidden','true');
      nav.append(marker);
      const rect = link => {
        const navBox = nav.getBoundingClientRect(), box = link.getBoundingClientRect();
        return {x:box.left-navBox.left, y:box.bottom-navBox.top-(window.innerWidth <= 600 ? 5 : 4), w:box.width};
      };
      const place = p => {
        marker.style.width = p.w + 'px';
        marker.style.transform = 'translate3d(' + p.x + 'px,' + p.y + 'px,0)';
      };
      const target = rect(current);
      const prev = last && last.to === current.getAttribute('href') &&
        Date.now() - last.time < 3000 && links.find(link => link.getAttribute('href') === last.from);
      const start = prev ? rect(prev) : target;
      // Do not glide across wrapped mobile rows where it could pass over text.
      const canGlide = !!prev && Math.abs(start.y - target.y) < 3;
      place(canGlide ? start : target);
      nav.classList.add('has-glider');
      if (canGlide) requestAnimationFrame(() => requestAnimationFrame(() => {
        marker.classList.add('gliding');
        place(target);
      }));
      const align = () => {
        marker.classList.remove('gliding');
        place(rect(current));
      };
      window.addEventListener('resize', align, {passive:true});
      window.addEventListener('pageshow', event => { if (event.persisted) align(); });
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(mount);
  }

  // Magnetic text links retain a fixed clickable hit area and a stable focus outline.
  if (fine.matches) {
    for (const link of document.querySelectorAll('.home-actions .primary-text, .project-link')) {
      const inner = document.createElement('span');
      inner.className = 'magnetic-inner';
      inner.append(...link.childNodes);
      link.append(inner);
      link.classList.add('magnetic-link');
      link.addEventListener('pointermove', event => {
        if (reduced.matches || event.pointerType !== 'mouse') return;
        const b = link.getBoundingClientRect();
        const x = clamp((event.clientX - b.left - b.width/2) * 0.13, -7, 7);
        const y = clamp((event.clientY - b.top - b.height/2) * 0.23, -4, 4);
        inner.style.setProperty('--mag-x', x + 'px');
        inner.style.setProperty('--mag-y', y + 'px');
      });
      const reset = () => {
        inner.style.setProperty('--mag-x','0px');
        inner.style.setProperty('--mag-y','0px');
      };
      link.addEventListener('pointerleave', reset);
      link.addEventListener('pointercancel', reset);
      link.addEventListener('blur', reset);
    }
  }

  // The cover art leans slightly with actual scroll speed and settles at rest.
  const covers = [...document.querySelectorAll('.project-art')];
  if (covers.length) {
    let lastY = window.scrollY, lastTime = performance.now(), speed = 0, currentTilt = 0, frame = 0;
    const render = now => {
      if (reduced.matches) {
        covers.forEach(art => art.style.setProperty('--velocity-tilt','0deg'));
        frame = 0;
        return;
      }
      const target = now - lastTime < 95 ? speed : 0;
      currentTilt += (target - currentTilt) * .22;
      const active = Math.abs(currentTilt) > .035 || Math.abs(target) > .035;
      if (!active) currentTilt = 0;
      for (const art of covers) art.style.setProperty('--velocity-tilt', currentTilt.toFixed(2) + 'deg');
      frame = active ? requestAnimationFrame(render) : 0;
    };
    window.addEventListener('scroll', () => {
      const now = performance.now(), y = window.scrollY;
      if (reduced.matches) return;
      const dt = Math.max(12, now - lastTime);
      speed = clamp((y-lastY) / dt * 2.4, -4.5, 4.5);
      lastY = y;
      lastTime = now;
      if (!frame) frame = requestAnimationFrame(render);
    }, {passive:true});
  }
})();
