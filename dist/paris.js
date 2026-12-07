/* Día 5: una cena imaginada en París. Las fechas públicas siguen en CalendarCore. */
(function () {
  'use strict';

  window.renderParis = function (gift, focusBack) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let phase = 'question', alive = true, finishTimer = 0;
    let stopFireworks = () => {}, disposeScratch = () => {};
    openModal('Día 05 · Una noche en París', `
      <article class="paris-experience" data-phase="question">
        <header class="paris-heading"><p class="brand">${esc(gift.brand)}</p>
          <h2 id="modal-title">${esc(gift.title)}</h2><p>${esc(gift.message)}</p></header>
        <div class="paris-layout">
          <figure class="paris-scene" id="paris-scene">
            <img class="paris-dinner" src="assets/paris/dinner-paris.png" alt="Aarón y Emi ilustrados con volumen 3D, cenando juntos en una terraza de París frente a la Torre Eiffel iluminada" decoding="async" draggable="false">
            <span class="paris-location">Paris, mon amour</span>
            <canvas class="paris-fireworks" aria-hidden="true"></canvas>
          </figure>
          <div class="paris-panel" id="paris-panel">
            <p class="paris-eyebrow">Aarón te pregunta</p>
            <h3 class="paris-question" id="paris-question">${esc(gift.parisQuestion)}</h3>
            <form id="paris-answer-form" novalidate>
              <label class="paris-input-label" for="paris-answer">Tu respuesta</label>
              <input id="paris-answer" class="answer-input" type="text" name="answer" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="paris-question paris-feedback" placeholder="Escríbela aquí…">
              <button class="action paris-submit" type="submit">Responder <span aria-hidden="true">♡</span></button>
              <p id="paris-feedback" class="paris-feedback" role="status"></p>
              <button id="paris-hint-button" class="text-button" type="button" aria-expanded="false" aria-controls="paris-hint">Dame una pista</button>
              <p id="paris-hint" class="paris-hint" hidden>Se habla en Francia.</p>
            </form>
            <div id="paris-celebrating" class="paris-celebrating" hidden>
              <p class="paris-oui" lang="fr">Oui, mon amour.</p>
              <p id="paris-status" role="status" tabindex="-1">Francés. Mira cómo se ilumina el cielo para nosotros.</p>
              <button class="text-button" id="paris-skip" type="button">Ir al recuerdo</button>
            </div>
          </div>
        </div>
      </article>`, focusBack);

    const root = document.querySelector('.paris-experience');
    const scene = root.querySelector('.paris-scene');
    const panel = root.querySelector('#paris-panel');
    const form = root.querySelector('#paris-answer-form');
    const input = root.querySelector('#paris-answer');
    const feedback = root.querySelector('#paris-feedback');
    const hintButton = root.querySelector('#paris-hint-button');

    function showMemory() {
      if (!alive || phase !== 'fireworks') return;
      clearTimeout(finishTimer);
      stopFireworks();
      phase = 'scratch';
      root.dataset.phase = phase;
      panel.innerHTML = `
        <p class="paris-eyebrow">Un recuerdo de verdad</p>
        <h3 class="paris-memory-title" id="paris-memory-title" tabindex="-1">Lo nuestro también brilla.</h3>
        <div class="paris-scratch">
          <img src="${memoryPath(gift.memory)}" alt="${esc(memories[gift.memory].alt)}" aria-hidden="true" draggable="false">
          <canvas aria-hidden="true"></canvas>
        </div>
        <p class="paris-scratch-help" role="status">Cargando nuestro recuerdo…</p>
        <button class="text-button paris-reveal" type="button" disabled>Descubrir sin raspar</button>
        <div class="paris-letter" hidden>
          ${gift.letter.map(text => '<p>' + esc(text) + '</p>').join('')}
          <p class="paris-sign">${esc(gift.sign)}</p>
          <p class="memory-saved">Guardado en Mis recuerdos</p>
          <button class="text-button paris-replay" type="button">Volver a París</button>
        </div>`;
      disposeScratch = createScratch(panel, reduced, () => {
        if (!alive || phase !== 'scratch') return;
        phase = 'revealed';
        root.dataset.phase = phase;
        remember(gift.memory);
        complete(gift.day);
        panel.querySelector('.paris-letter').hidden = false;
        panel.querySelector('.paris-scratch-help').textContent = 'Este ratito sí es nuestro.';
        chime();
      });
      panel.querySelector('.paris-replay').onclick = () => window.renderParis(gift, focusBack);
      panel.querySelector('#paris-memory-title').focus({ preventScroll: true });
      if (matchMedia('(max-width: 650px)').matches) panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }

    hintButton.onclick = () => {
      root.querySelector('#paris-hint').hidden = false;
      hintButton.setAttribute('aria-expanded', 'true');
      hintButton.hidden = true;
    };
    root.querySelector('#paris-skip').onclick = showMemory;
    form.onsubmit = event => {
      event.preventDefault();
      if (!alive || phase !== 'question') return;
      if (!Core.accepts(input.value, gift.parisAnswers)) {
        feedback.textContent = input.value.trim() ? 'Todavía no… prueba otra vez, mi amor.' : 'Escribe tu respuesta, mi amor.';
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      phase = 'fireworks';
      root.dataset.phase = phase;
      input.setAttribute('aria-invalid', 'false');
      if (!state.solved.includes(gift.day)) { state.solved.push(gift.day); save(); }
      form.hidden = true;
      root.querySelector('#paris-celebrating').hidden = false;
      root.querySelector('#paris-status').focus({ preventScroll: true });
      chime();
      stopFireworks = fireworks(scene.querySelector('canvas'), reduced);
      if (matchMedia('(max-width: 650px)').matches) scene.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      finishTimer = setTimeout(showMemory, reduced ? 1200 : 6200);
    };
    cleanup.push(() => {
      alive = false;
      clearTimeout(finishTimer);
      stopFireworks();
      disposeScratch();
    });
  };

  function fireworks(canvas, reduced) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    let width = 1, height = 1, frame = 0, stopped = false;
    const colors = ['#ffe4a0', '#fff4d8', '#efa1b1', '#e7bb68'];
    const shells = [
      [.22, .16, 0], [.76, .20, .65], [.49, .10, 1.30],
      [.25, .25, 2.05], [.79, .13, 2.75], [.50, .17, 3.40], [.38, .07, 4.05]
    ].map(([x, y, start], index) => ({ x, y, start, color: colors[index % colors.length],
      rays: Array.from({ length: 44 }, (_, i) => ({ a: i / 44 * Math.PI * 2, v: .055 + Math.random() * .06 })) }));
    function resize() {
      const rect = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width); height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reduced) draw(3.1, true);
    }
    function draw(time, still = false) {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      shells.forEach(shell => {
        const age = still ? 1.04 : time - shell.start;
        if (age < 0 || age > 1.95) return;
        ctx.strokeStyle = ctx.fillStyle = shell.color;
        if (age < .67) {
          const t = age / .67, x = (.50 + (shell.x - .50) * t) * width;
          const y = (.49 + (shell.y - .49) * t) * height;
          ctx.globalAlpha = .8; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x, y); ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
        } else {
          const t = age - .67;
          ctx.globalAlpha = Math.max(0, 1 - t / 1.28); ctx.lineWidth = 1.35;
          shell.rays.forEach(ray => {
            const radius = width * ray.v * (1 - Math.exp(-t * 3));
            const x = shell.x * width + Math.cos(ray.a) * radius;
            const y = shell.y * height + Math.sin(ray.a) * radius + t * t * height * .018;
            ctx.beginPath(); ctx.moveTo(x - Math.cos(ray.a) * 4, y - Math.sin(ray.a) * 4); ctx.lineTo(x, y); ctx.stroke();
            ctx.beginPath(); ctx.arc(x, y, 1.1, 0, Math.PI * 2); ctx.fill();
          });
        }
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas); resize();
    if (!reduced) {
      let first;
      const tick = now => {
        if (stopped) return;
        first ??= now;
        const elapsed = (now - first) / 1000;
        draw(elapsed);
        if (elapsed < 6.1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => { stopped = true; cancelAnimationFrame(frame); observer.disconnect(); ctx.clearRect(0, 0, width, height); };
  }

  function createScratch(panel, reduced, onReveal) {
    const card = panel.querySelector('.paris-scratch'), image = card.querySelector('img');
    const canvas = card.querySelector('canvas'), ctx = canvas.getContext('2d');
    const button = panel.querySelector('.paris-reveal'), help = panel.querySelector('.paris-scratch-help');
    if (!ctx) card.classList.add('paris-no-canvas');
    let alive = true, loaded = false, revealed = false, pointer = null, previous = null;
    let width = 0, height = 0;
    const points = [], covered = new Set(), cols = 48, rows = 36;
    function reveal() {
      if (!alive || !loaded || revealed) return;
      revealed = true; pointer = null;
      card.classList.add('is-revealed');
      image.removeAttribute('aria-hidden');
      button.hidden = true;
      observer?.disconnect();
      onReveal();
    }
    button.onclick = reveal;
    function ready() {
      if (!alive) return;
      loaded = true; button.disabled = false;
      help.textContent = ctx ? 'Raspa el dorado con el dedo para descubrir nuestra foto.' : 'Toca «Descubrir sin raspar» para ver nuestra foto.';
    }
    image.onload = ready;
    image.onerror = () => { if (alive) { loaded = false; button.disabled = true; help.textContent = 'La foto no pudo cargar. Cierra esta sorpresa y vuelve a abrirla.'; } };
    if (image.complete && image.naturalWidth > 0) ready();
    function erase(point) {
      ctx.beginPath(); ctx.arc(point.x * width, point.y * height, point.r * Math.min(width, height), 0, Math.PI * 2); ctx.fill();
    }
    function resize() {
      if (!ctx || revealed || !alive) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || (width === rect.width && height === rect.height)) return;
      width = rect.width; height = rect.height;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      const gold = ctx.createLinearGradient(0, 0, width, height);
      gold.addColorStop(0, '#eed6a4'); gold.addColorStop(.47, '#b68b4a'); gold.addColorStop(1, '#f3dfb5');
      ctx.fillStyle = gold; ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#fff6df99'; ctx.lineWidth = 1; ctx.strokeRect(11, 11, width - 22, height - 22);
      ctx.fillStyle = '#6c482a'; ctx.textAlign = 'center';
      ctx.font = Math.max(19, width * .063) + 'px Georgia';
      ctx.fillText('Un recuerdo de nosotros', width / 2, height / 2);
      ctx.font = Math.max(12, width * .038) + 'px Arial';
      ctx.fillText('Raspa este pedacito de oro', width / 2, height / 2 + 27);
      ctx.globalCompositeOperation = 'destination-out';
      points.forEach(erase);
    }
    const observer = ctx ? new ResizeObserver(resize) : null;
    observer?.observe(canvas); resize();
    function record(x, y) {
      const point = { x: x / width, y: y / height, r: .085 };
      points.push(point); erase(point);
      const radius = point.r * Math.min(width, height);
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        if (Math.hypot((col + .5) / cols * width - x, (row + .5) / rows * height - y) <= radius) covered.add(row * cols + col);
      }
      if (covered.size / (cols * rows) >= .42) reveal();
    }
    function move(event) {
      if (!ctx || !loaded || revealed || pointer !== event.pointerId || !width || !height) return;
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const current = { x: Math.max(0, Math.min(width, event.clientX - rect.left)), y: Math.max(0, Math.min(height, event.clientY - rect.top)) };
      if (previous) {
        const count = Math.max(1, Math.ceil(Math.hypot(current.x - previous.x, current.y - previous.y) / (Math.min(width, height) * .035)));
        for (let i = 1; i <= count && !revealed; i++) record(previous.x + (current.x - previous.x) * i / count, previous.y + (current.y - previous.y) * i / count);
      } else record(current.x, current.y);
      previous = current;
    }
    canvas.onpointerdown = event => {
      if (!loaded || revealed || pointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
      pointer = event.pointerId; previous = null;
      try { canvas.setPointerCapture(pointer); } catch {}
      move(event);
    };
    canvas.onpointermove = move;
    const end = event => { if (pointer === event.pointerId) { pointer = null; previous = null; } };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = end;
    if (reduced) card.classList.add('no-motion');
    return () => {
      alive = false; observer?.disconnect(); image.onload = image.onerror = null;
      canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = null;
      button.onclick = null;
    };
  }
})();
