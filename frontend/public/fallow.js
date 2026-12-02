(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stages = Object.fromEntries([...document.querySelectorAll('[data-stage]')].map(node => [node.dataset.stage, node]));
  const rail = document.querySelector('.seed-rail');
  const railMeter = document.querySelector('.rail-meter i');
  const packetCues = [...document.querySelectorAll('[data-cue]')];
  const packetLot = document.querySelector('[data-packet-lot]');
  const packetGerm = document.querySelector('[data-packet-germ]');
  const packetSow = document.querySelector('[data-packet-sow]');
  const packetStatus = document.querySelector('.packet-status');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const currentPhase = { packet: -1, season: -1 };
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const progress = node => {
    const rect = node.getBoundingClientRect();
    return clamp(-rect.top / Math.max(1, rect.height - innerHeight));
  };
  let frame = 0;

  function setupReveal() {
    const selectors = 'h1,h2,h3,.micro-label,.manifesto-foot,.hero-meta span,.hero-scroll,.seed-card,.seed-card-copy>div,.packet-cues li,.packet-row,.packet-status,.season-chapters article,.season-note,tbody tr,summary,.footer-top>*,.footer-bottom span,button,.fr-header nav a';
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
    if (reduceMotion || !('IntersectionObserver' in window)) {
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
      const characters = Math.max(1, node.textContent.trim().length);
      const cap = Math.min(21, 92 / (characters * .44));
      node.style.fontSize = `min(${cap}vw, 310px)`;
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
    const bg = type.includes('tomato') ? '#ddd3c5' : type.includes('flower') ? '#dfd6ca' : type.includes('bean') ? '#d4d5c4' : type.includes('carrot') ? '#ddd1c3' : type.includes('lettuce') ? '#cfd5c5' : '#d6d2c5';
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-.14); ctx.strokeStyle = 'rgba(23,23,23,.2)'; ctx.lineWidth = .8;
    for (let y = -h; y < h; y += 15) { ctx.beginPath(); ctx.moveTo(-w, y); ctx.bezierCurveTo(-w * .25, y + 7, w * .2, y - 6, w, y + 2); ctx.stroke(); }
    ctx.restore();
    const colors = type.includes('tomato') ? ['#b92725','#ef493c','#66804b'] : type.includes('flower') ? ['#ef8e74','#d97958','#6c794b'] : type.includes('bean') ? ['#5f7654','#87975e','#b1a16c'] : type.includes('carrot') ? ['#d87942','#efad68','#68784a'] : type.includes('lettuce') ? ['#687c55','#93a275','#b9ad78'] : ['#6c7950','#97a16b','#bd945d'];
    ctx.save(); ctx.translate(w / 2, h * .55); ctx.rotate(-.12);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * Math.min(w * .095, 32); const y = Math.sin(i * 1.7) * h * .09;
      if (type.includes('flower')) {
        ctx.fillStyle = colors[i % 2];
        for (let p = 0; p < 9; p++) { const a = p * Math.PI * 2 / 9; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 6, 10, a, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#aa7840'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      } else if (type.includes('carrot')) {
        ctx.fillStyle = colors[i % colors.length]; ctx.beginPath(); ctx.moveTo(x, y - 25); ctx.quadraticCurveTo(x + 12, y, x + 1, y + 39 + i % 3 * 5); ctx.quadraticCurveTo(x - 12, y, x, y - 25); ctx.fill();
        ctx.strokeStyle = '#657b4d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x - 9, y - 38); ctx.moveTo(x, y - 22); ctx.lineTo(x + 10, y - 36); ctx.stroke();
      } else {
        ctx.fillStyle = colors[i % colors.length]; ctx.beginPath(); ctx.ellipse(x, y, 17, 25, .25 * i, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(23,23,23,.26)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.quadraticCurveTo(x - 3, y, x, y + 22); ctx.stroke();
      }
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(23,23,23,.55)'; ctx.font = '9px "Martian Mono",monospace'; ctx.fillText('FALLOW ROW  /  FIELD STUDY  014', 15, h - 13);
    if (time && type === 'tomato-packet') { ctx.globalAlpha = .035; ctx.fillStyle = '#ef493c'; ctx.fillRect(Math.sin(time / 1800) * 8, 0, w, h); }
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
      packetLot.textContent = '— — —'; packetGerm.textContent = 'Pending'; packetSow.textContent = '— — —'; packetStatus.textContent = 'SELECTION IN PROGRESS';
    } else if (phase === 1) {
      packetLot.textContent = 'FR-26-014'; packetGerm.textContent = '94%'; packetSow.textContent = 'MAR — MAY'; packetStatus.textContent = 'LOT TESTED / 94% GERMINATION';
    } else if (phase === 2) {
      packetLot.textContent = 'FR-26-014'; packetGerm.textContent = '94%'; packetSow.textContent = 'MAR — MAY'; packetStatus.textContent = 'PACKET FILLED / READY TO SEND';
    } else {
      packetLot.textContent = 'FR-26-014'; packetGerm.textContent = '94%'; packetSow.textContent = 'MAR — MAY'; packetStatus.textContent = 'READY FOR YOUR GARDEN';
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
      document.querySelector('.rail-count').textContent = `${String(Math.min(6, Math.floor(railProgress * 6) + 1)).padStart(2, '0')} — 06`;
    } else if (railMeter) root.style.setProperty('--rail-progress', '100%');
    const packet = stages.packet ? progress(stages.packet) : 0;
    root.style.setProperty('--packet-alpha', `${smooth(packet * 1.5)}`);
    root.style.setProperty('--packet-enter', `${38 * (1 - smooth(packet))}px`);
    root.style.setProperty('--packet-scale', `${.78 + .22 * smooth(packet)}`);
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
    document.querySelectorAll('.soil-canvas').forEach(canvas => drawSoil(canvas, time));
    document.querySelectorAll('.contour-canvas').forEach(canvas => drawContours(canvas, time));
    document.querySelectorAll('[data-plate]').forEach(canvas => drawPlate(canvas, time));
  }
  function requestRender(time = performance.now()) { if (!frame) frame = requestAnimationFrame(render.bind(null, time)); }

  setupReveal(); fitPoster();
  addEventListener('scroll', () => requestRender(), { passive: true });
  addEventListener('resize', () => { fitPoster(); requestRender(); }, { passive: true });
  if (reduceMotion) render(performance.now());
  else { const animate = time => { render(time); requestAnimationFrame(animate); }; requestAnimationFrame(animate); }
})();
