// DOM HUD for on-foot exploration: Knowledge bar, interact prompt, dialogue, quiz, minimap, journal.
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

export function mountHud({ ui, countryName, subtitle, gate, polygon, onGlobe, onSound }) {
  const root = el(`<div class="gq-explore"></div>`);
  const panel = el(`<div class="gq-panel gq-kpanel"><div class="gq-cname"></div><div class="gq-sub"></div>
    <div class="gq-krow"><span>Knowledge</span><b class="gq-kval">0</b></div>
    <div class="gq-bar"><i></i></div><div class="gq-gate"></div><div class="gq-disc"></div></div>`);
  panel.querySelector('.gq-cname').textContent = countryName; panel.querySelector('.gq-sub').textContent = subtitle;
  const map = el(`<div class="gq-panel gq-mapbox"><canvas width="176" height="132"></canvas><div class="gq-maphint">M — map</div></div>`);
  const prompt = el(`<div class="gq-prompt" hidden></div>`);
  const controls = el(`<div class="gq-controls"><b>WASD</b> move · <b>Shift</b> sprint · <b>Mouse</b> look (Esc frees cursor) · <b>E</b> / right-click interact · <b>H</b> hint · <b>J</b> journal · <b>F</b> sound</div>`);
  const sail = el(`<button class="gq-btn gq-sail" hidden></button>`);
  const topbar = el(`<div class="gq-topbtns"></div>`);
  const globeBtn = el(`<button class="gq-btn ghost">\u{1F30D} Globe (G)</button>`); globeBtn.onclick = onGlobe;
  const jBtn = el(`<button class="gq-btn ghost">Journal (J)</button>`);
  const sBtn = el(`<button class="gq-btn ghost">Sound</button>`); sBtn.onclick = () => onSound?.();
  topbar.append(globeBtn, jBtn, sBtn);
  const journal = el(`<div class="gq-panel gq-journal" hidden><h3>Journal</h3><div class="gq-jlist"></div><p class="gq-jempty">Nothing yet. Explore, find knowledge points, and your discoveries will be recorded here.</p></div>`);
  jBtn.onclick = () => toggleJournal();
  const cross = el(`<div class="gq-cross"></div>`), lockHint = el(`<div class="gq-lockhint">Move the mouse to look around. Esc frees the cursor; click the game to take it back.</div>`);
  document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; cross.classList.toggle('on', on); lockHint.hidden = on; });
  const item = el(`<div class="gq-item" hidden></div>`), bt = el(`<div class="gq-battle" hidden><div class="gq-bt-title"></div><div class="gq-bt-msg"></div><div class="gq-bt-meter" hidden><i></i></div><div class="gq-bt-key"></div></div>`);
  root.append(item, bt, cross, lockHint, panel, map, prompt, controls, sail, topbar, journal);
  ui.appendChild(root);
  setTimeout(() => controls.classList.add('fade'), 14000);

  const kval = panel.querySelector('.gq-kval'), barI = panel.querySelector('.gq-bar i'), gateEl = panel.querySelector('.gq-gate'), disc = panel.querySelector('.gq-disc');
  const jlist = journal.querySelector('.gq-jlist'), jempty = journal.querySelector('.gq-jempty');
  const toggleJournal = (v) => { journal.hidden = v === undefined ? !journal.hidden : !v; };

  // ---- minimap with fog of war ----
  const cv = map.querySelector('canvas'), cx = cv.getContext('2d');
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity; polygon.forEach(([x, z]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); });
  const pad = 8, sc = Math.min((cv.width - pad * 2) / (maxX - minX), (cv.height - pad * 2) / (maxZ - minZ));
  const mx = (x) => pad + (x - minX) * sc + ((cv.width - pad * 2) - (maxX - minX) * sc) / 2, mz = (z) => pad + (z - minZ) * sc + ((cv.height - pad * 2) - (maxZ - minZ) * sc) / 2;
  const fog = document.createElement('canvas'); fog.width = cv.width; fog.height = cv.height; const fx = fog.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; const tx = tmp.getContext('2d');
  const poly = (c) => { c.beginPath(); polygon.forEach(([x, z], i) => (i ? c.lineTo(mx(x), mz(z)) : c.moveTo(mx(x), mz(z)))); c.closePath(); };
  let lastReveal = [1e9, 1e9], pois = [], big = false;
  function reveal(x, z) { if (Math.hypot(x - lastReveal[0], z - lastReveal[1]) < 1.2) return; lastReveal = [x, z]; fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(mx(x), mz(z), 16 * sc + 4, 0, 7); fx.fill(); }
  function drawMap(player, yaw) {
    cx.clearRect(0, 0, cv.width, cv.height);
    poly(cx); cx.fillStyle = '#1b2a33'; cx.fill();
    tx.clearRect(0, 0, cv.width, cv.height); poly(tx); tx.fillStyle = '#6f9266'; tx.fill(); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(fog, 0, 0); tx.globalCompositeOperation = 'source-over';
    cx.drawImage(tmp, 0, 0); poly(cx); cx.strokeStyle = '#0c0c0c'; cx.lineWidth = 1.5; cx.stroke();
    pois.forEach((p) => { if (!p.shown()) return; cx.fillStyle = p.done() ? '#8f8f8f' : '#f2c45a'; cx.beginPath(); cx.arc(mx(p.x), mz(p.z), 3.2, 0, 7); cx.fill(); });
    cx.save(); cx.translate(mx(player.x), mz(player.z)); cx.rotate(-yaw + Math.PI); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(0, -6); cx.lineTo(4.5, 5); cx.lineTo(-4.5, 5); cx.closePath(); cx.fill(); cx.restore();
  }

  // ---- modal helpers ----
  let modal = null;
  const closeModal = () => { modal?.remove(); modal = null; api.onModal?.(false); };
  function openModal(node) { closeModal(); modal = node; root.appendChild(node); api.onModal?.(true); }

  const api = {
    root, toggleJournal, drawMap, reveal, closeModal,
    setPois(p) { pois = p; },
    setKnowledge(k, fraction, gateText, discovered, total, extra = '') { kval.textContent = k; barI.style.width = Math.round(fraction * 100) + '%'; barI.parentElement.classList.toggle('full', fraction >= 1); gateEl.textContent = gateText; disc.textContent = `Discoveries ${discovered}/${total}${extra}`; },
    pulseKnowledge() { panel.classList.remove('pulse'); void panel.offsetWidth; panel.classList.add('pulse'); },
    setPrompt(text) { if (text) { prompt.hidden = false; prompt.innerHTML = `<b>E</b> ${text}`; } else prompt.hidden = true; },
    setSail(label, onClick) { if (!label) { sail.hidden = true; return; } sail.hidden = false; sail.textContent = label; sail.onclick = onClick; },
    toast(msg, ms = 4200) { const t = el(`<div class="gq-toast gq-toast2"></div>`); t.textContent = msg; root.appendChild(t); setTimeout(() => t.remove(), ms); },
    addJournal(title, text) { jempty.hidden = true; const e = el(`<div class="gq-jentry"><b></b><p></p></div>`); e.querySelector('b').textContent = title; e.querySelector('p').textContent = text; jlist.prepend(e); },
    isModalOpen: () => !!modal,
    setItem(text) { item.hidden = !text; item.textContent = text ? `Carrying: ${text}` : ''; },
    battle: {
      show() { bt.hidden = false; }, hide() { bt.hidden = true; },
      set({ title, msg, meter, key, tone }) {
        if (title !== undefined) bt.querySelector('.gq-bt-title').textContent = title; if (msg !== undefined) bt.querySelector('.gq-bt-msg').textContent = msg; if (key !== undefined) bt.querySelector('.gq-bt-key').textContent = key;
        const m = bt.querySelector('.gq-bt-meter'); m.hidden = meter == null; if (meter != null) m.firstChild.style.width = Math.round(Math.max(0, Math.min(1, meter)) * 100) + '%';
        if (tone !== undefined) bt.dataset.tone = tone;
      },
    },
    // dialogue: lines shown one by one, then onDone
    openDialog({ speaker, lines, onDone }) {
      let i = 0; const n = el(`<div class="gq-modal"><div class="gq-card"><div class="gq-speaker"></div><p class="gq-line"></p><div class="gq-actions"><button class="gq-btn">Continue</button></div></div></div>`);
      n.querySelector('.gq-speaker').textContent = speaker || ''; const p = n.querySelector('.gq-line'), b = n.querySelector('button');
      const show = () => { p.textContent = lines[i]; b.textContent = i === lines.length - 1 ? 'Continue' : 'Next'; };
      b.onclick = () => { if (++i >= lines.length) { closeModal(); onDone?.(); } else show(); }; show(); openModal(n);
    },
    // quiz: wrong answers cost nothing; pick again. Right answer shows the story behind it.
    openQuiz({ title, question, options, correct, explain, reward, onCorrect, onClose }) {
      const n = el(`<div class="gq-modal"><div class="gq-card"><div class="gq-speaker"></div><p class="gq-q"></p><div class="gq-opts"></div><div class="gq-fb"></div><div class="gq-actions"><button class="gq-btn ghost gq-leave">Leave for now</button></div></div></div>`);
      n.querySelector('.gq-speaker').textContent = title; n.querySelector('.gq-q').textContent = question;
      const opts = n.querySelector('.gq-opts'), fb = n.querySelector('.gq-fb'), acts = n.querySelector('.gq-actions');
      n.querySelector('.gq-leave').onclick = () => { closeModal(); onClose?.(); };
      let done = false;
      options.forEach((o) => {
        const b = el(`<button class="gq-opt"></button>`); b.textContent = o; opts.appendChild(b);
        b.onclick = () => {
          if (done) return;
          if (o === correct) {
            done = true; b.classList.add('ok'); opts.querySelectorAll('.gq-opt').forEach((x) => { if (x !== b) x.disabled = true; });
            fb.innerHTML = ''; const h = el(`<p class="gq-good"></p>`); h.textContent = reward ? `That's right  +${reward} Knowledge` : `That's right.`; const ex = el(`<p class="gq-explain"></p>`); ex.textContent = explain; fb.append(h, ex);
            acts.innerHTML = ''; const c = el(`<button class="gq-btn">Continue</button>`); c.onclick = () => { closeModal(); onClose?.(); }; acts.appendChild(c); onCorrect?.();
          } else { b.classList.add('bad'); b.disabled = true; fb.innerHTML = ''; const h = el(`<p class="gq-try"></p>`); h.textContent = 'Not quite. No penalty, have another go.'; fb.appendChild(h); }
        };
      });
      openModal(n);
    },
    dispose() { root.remove(); },
  };
  return api;
}
