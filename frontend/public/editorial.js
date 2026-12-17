(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const simpleMode = reduceMotion || matchMedia('(max-width: 767px)').matches;
  const stages = Object.fromEntries([...document.querySelectorAll('[data-stage]')].map(node => [node.dataset.stage, node]));
  const rail = document.querySelector('.output-rail');
  const railMeter = document.querySelector('.rail-meter i');
  const packetCues = [...document.querySelectorAll('[data-cue]')];
  const packetLot = document.querySelector('[data-packet-lot]');
  const packetGerm = document.querySelector('[data-packet-germ]');
  const packetSow = document.querySelector('[data-packet-sow]');
  const packetStatus = document.querySelector('.packet-status');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const visibleCanvases = new WeakSet();
  const canvasObserver = !simpleMode && 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    visibleCanvases.add(entry.target);
    canvasObserver.unobserve(entry.target);
  }), { rootMargin: '160px' }) : null;
  document.querySelectorAll('canvas').forEach(canvas => {
    if (canvasObserver) canvasObserver.observe(canvas);
    else if (!simpleMode) visibleCanvases.add(canvas);
  });
  const currentPhase = { packet: -1, season: -1 };
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const progress = node => {
    const rect = node.getBoundingClientRect();
    return clamp(-rect.top / Math.max(1, rect.height - innerHeight));
  };
  let frame = 0;

  function setupReveal() {
    const selectors = 'h1,h2,h3,.micro-label,.manifesto-foot,.hero-meta span,.hero-scroll,.output-card,.output-card-copy>div,.packet-cues li,.packet-row,.packet-status,.season-chapters article,.season-note,tbody tr,summary,.footer-top>*,.footer-bottom span,button,.fr-header nav a';
    const nodes = [...document.querySelectorAll(selectors)];
    nodes.forEach((node, index) => {
      node.dataset.rev = '';
      node.style.setProperty('--d', `${Math.min(index % 8, 7) * 55}ms`);
    });
    const wordTargets = [...document.querySelectorAll('[data-words]')];
    for (const target of wordTargets) {
      const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) textNodes.push(walker.currentNode);
      for (const textNode of textNodes) {
        const fragment = document.createDocumentFragment();
        const parts = textNode.nodeValue.split(/(\s+)/);
        let wordIndex = 0;
        parts.forEach(part => {
          if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
          else if (part) {
            const word = document.createElement('span');
            word.dataset.word = '';
            word.style.setProperty('--d', `${wordIndex++ * 38}ms`);
            word.textContent = part;
            fragment.append(word);
          }
        });
        textNode.replaceWith(fragment);
      }
    }
    if (simpleMode || !('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-rev],[data-word]').forEach(node => node.classList.add('is-revealed'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }), { threshold: .12 });
    document.querySelectorAll('[data-rev],[data-word]').forEach(node => observer.observe(node));
  }

  function fitPoster() {
    document.querySelectorAll('[data-fit]').forEach(node => {
      const measure = document.createElement('canvas').getContext('2d');
      measure.font = '100px Anton';
      const fitLines = [...node.querySelectorAll('[data-fit-line]')];
      const textWidth = Math.max(1, ...fitLines.map(line => measure.measureText(line.textContent.trim()).width), ...(!fitLines.length ? [measure.measureText(node.textContent.trim()).width] : []));
      const fit = (node.parentElement.clientWidth * 100) / textWidth;
      const minimum = innerWidth < 760 ? 27 : 52;
      node.style.fontSize = `${Math.max(minimum, Math.min(innerWidth * .21, 310, fit))}px`;
    });
  }

  function sizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * ratio));
    const height = Math.max(1, Math.round(rect.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, width: rect.width, height: rect.height };
  }

  function drawPlate(canvas, time = 0) {
    const { ctx, width: w, height: h } = sizeCanvas(canvas);
    const type = canvas.dataset.plate || '';
    const accent = type === 'react' ? '#7770df' : type === 'vue' ? '#54a67a' : '#ef493c';
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#c8c0b2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fffdf8'; ctx.fillRect(w * .08, h * .1, w * .84, h * .78);
    ctx.strokeStyle = '#171717'; ctx.lineWidth = 1; ctx.strokeRect(w * .08, h * .1, w * .84, h * .78);
    ctx.fillStyle = '#241a12'; ctx.fillRect(w * .08, h * .1, w * .84, h * .12);
    for (let dot = 0; dot < 3; dot++) { ctx.fillStyle = dot === 0 ? accent : '#e7e2d8'; ctx.beginPath(); ctx.arc(w * (.12 + dot * .035), h * .16, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#171717'; ctx.fillRect(w * .14, h * .3, w * .36, h * .065);
    ctx.fillStyle = '#77736d'; ctx.fillRect(w * .14, h * .4, w * .58, 3);
    ctx.fillRect(w * .14, h * .44, w * .46, 3);
    if (type === 'project') {
      ctx.fillStyle = '#241a12'; ctx.fillRect(w * .14, h * .52, w * .72, h * .26);
      for (let line = 0; line < 5; line++) { ctx.fillStyle = line % 2 ? '#d4c7a9' : accent; ctx.fillRect(w * .19, h * (.57 + line * .035), w * (.2 + (line % 3) * .08), 2); }
      ctx.fillStyle = '#fffdf8'; ctx.font = '9px "Martian Mono",monospace'; ctx.fillText('FRAME → FILES', w * .56, h * .72);
    } else {
      ctx.fillStyle = '#d4ccbd'; ctx.fillRect(w * .14, h * .52, w * .2, h * .24);
      ctx.fillStyle = accent; ctx.fillRect(w * .4, h * .52, w * .2, h * .24);
      ctx.fillStyle = '#d4ccbd'; ctx.fillRect(w * .66, h * .52, w * .2, h * .24);
    }
    ctx.fillStyle = 'rgba(23,23,23,.62)'; ctx.font = '8px "Martian Mono",monospace'; ctx.fillText(type.toUpperCase() + ' / FRAME TO CODE', w * .12, h * .83);
    if (time) { ctx.globalAlpha = .035; ctx.fillStyle = accent; ctx.fillRect(Math.sin(time / 1800) * 8, 0, w, h); }
  }

  function drawSoil(canvas, time) {
    const { ctx, width: w, height: h } = sizeCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    const cols = Math.ceil(w / 35); const rows = Math.ceil(h / 28);
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const x = col * 35 + Math.sin(time / 1300 + row * .6 + col * .25) * 9;
      const y = row * 28 + Math.cos(time / 1800 + col * .3) * 4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(col * .5 + row * .12) * .32);
      ctx.strokeStyle = `rgba(239,73,60,${.05 + ((col * 7 + row * 3) % 15) / 100})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(6 + (col + row) % 8, 0); ctx.stroke(); ctx.restore();
    }
  }

  function drawContours(canvas, time) {
    const { ctx, width: w, height: h } = sizeCanvas(canvas); ctx.clearRect(0, 0, w, h);
    for (let line = 0; line < 22; line++) {
      ctx.beginPath();
      for (let x = 0; x <= w + 5; x += 5) {
        const y = h * .32 + line * 17 + Math.sin(x * .007 + line * .36 + time / 3600) * 42 + Math.sin(x * .002 + line * .12 - time / 6200) * 24;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = line % 5 === 0 ? 'rgba(185,39,37,.42)' : 'rgba(23,23,23,.22)'; ctx.lineWidth = line % 5 === 0 ? 1.5 : .8; ctx.stroke();
    }
  }

  function updatePacket(value) {
    const phase = Math.min(3, Math.floor(value * 4));
    if (phase === currentPhase.packet) return;
    currentPhase.packet = phase;
    packetCues.forEach(cue => cue.classList.toggle('is-active', Number(cue.dataset.cue) <= phase));
    if (phase < 1) {
      packetLot.textContent = 'PLUGIN JSON'; packetGerm.textContent = 'CHOOSE ONE'; packetSow.textContent = 'PREVIEW + ZIP'; packetStatus.textContent = 'READY WHEN YOU ARE';
    } else if (phase === 1) {
      packetLot.textContent = 'FRAME.JSON'; packetGerm.textContent = 'SECTION SELECTED'; packetSow.textContent = 'CHOOSE FORMAT'; packetStatus.textContent = 'FRAME IMPORTED';
    } else if (phase === 2) {
      packetLot.textContent = 'FRAME.JSON'; packetGerm.textContent = 'HTML / REACT / VUE'; packetSow.textContent = 'BUILD PROJECT'; packetStatus.textContent = 'OUTPUT FORMAT SELECTED';
    } else {
      packetLot.textContent = 'FRAME.JSON'; packetGerm.textContent = 'PREVIEW READY'; packetSow.textContent = 'DOWNLOAD ZIP'; packetStatus.textContent = 'REVIEW THE PREVIEW, THEN DOWNLOAD';
    }
  }

  function render(time) {
    frame = 0;
    const hero = stages.hero ? progress(stages.hero) : 0;
    root.style.setProperty('--hero-type-y', `${-90 * smooth(hero)}px`);
    root.style.setProperty('--hero-type-scale', `${1 - .26 * smooth(hero)}`);
    root.style.setProperty('--hero-type-alpha', `${1 - smooth(hero)}`);
    root.style.setProperty('--hero-meta-alpha', `${1 - smooth(hero * 1.4)}`);
    const manifesto = stages.manifesto ? progress(stages.manifesto) : 0;
    root.style.setProperty('--manifesto-wipe', `${manifesto * 100}%`);
    root.style.setProperty('--manifesto-scale', `${1 + .05 * manifesto}`);
    const railProgress = stages.rail ? progress(stages.rail) : 0;
    if (rail && !reduceMotion) {
      const pad = innerWidth * (innerWidth < 760 ? .07 : .08);
      const overflow = Math.max(0, rail.scrollWidth - (innerWidth - pad * 2));
      root.style.setProperty('--rail-x', `${-overflow * railProgress}px`);
      root.style.setProperty('--rail-progress', `${railProgress * 100}%`);
      document.querySelector('.rail-count').textContent = `${String(Math.min(4, Math.floor(railProgress * 4) + 1)).padStart(2, '0')} — 04`;
    } else if (railMeter) root.style.setProperty('--rail-progress', '100%');
    const packet = stages.packet ? progress(stages.packet) : 0;
    root.style.setProperty('--packet-alpha', `${.9 + .1 * smooth(packet * 1.5)}`);
    root.style.setProperty('--packet-enter', `${10 * (1 - smooth(packet))}px`);
    root.style.setProperty('--packet-scale', `${.94 + .06 * smooth(packet)}`);
    root.style.setProperty('--packet-cut', `${smooth((packet - .78) / .22)}`);
    root.style.setProperty('--packet-cut-y', `${58 * smooth((packet - .78) / .22)}%`);
    root.style.setProperty('--packet-meter', `${packet}`);
    root.style.setProperty('--packet-copy-x', `${-18 * packet}px`);
    updatePacket(packet);
    const season = stages.season ? progress(stages.season) : 0;
    root.style.setProperty('--season-y', `${-4 + season * 8}%`);
    root.style.setProperty('--season-scale', `${1.1 - season * .045}`);
    const chapter = Math.min(2, Math.floor(season * 3));
    if (chapter !== currentPhase.season) {
      currentPhase.season = chapter;
      chapters.forEach(node => node.classList.toggle('is-active', Number(node.dataset.chapter) === chapter));
    }
    document.querySelectorAll('.matrix-canvas').forEach(canvas => { if (visibleCanvases.has(canvas)) drawSoil(canvas, time); });
    document.querySelectorAll('.contour-canvas').forEach(canvas => { if (visibleCanvases.has(canvas)) drawContours(canvas, time); });
    document.querySelectorAll('[data-plate]').forEach(canvas => { if (visibleCanvases.has(canvas)) drawPlate(canvas, time); });
  }
  function requestRender(time = performance.now()) { if (!frame) frame = requestAnimationFrame(render.bind(null, time)); }

  setupReveal();
  if (simpleMode) {
    root.style.setProperty('--hero-type-y', '0px');
    root.style.setProperty('--hero-type-scale', '1');
    root.style.setProperty('--hero-type-alpha', '1');
    root.style.setProperty('--hero-meta-alpha', '1');
    root.style.setProperty('--manifesto-wipe', '100%');
    root.style.setProperty('--manifesto-scale', '1');
    root.style.setProperty('--packet-alpha', '1');
    root.style.setProperty('--packet-enter', '0px');
    root.style.setProperty('--packet-scale', '1');
    root.style.setProperty('--packet-cut', '0');
    document.querySelectorAll('[data-stage]').forEach(node => { node.style.removeProperty('--stage-length'); });
    return;
  }
  fitPoster();
  document.fonts?.ready?.then(fitPoster);
  addEventListener('scroll', () => requestRender(), { passive: true });
  addEventListener('resize', () => { fitPoster(); requestRender(); }, { passive: true });
  if (reduceMotion) render(performance.now());
  else { const animate = time => { render(time); requestAnimationFrame(animate); }; requestAnimationFrame(animate); }
})();
