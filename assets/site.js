// Dil düğmesi, canlı gün batımı sahnesi, mürekkeple yazılan Kule, kulak denemesi. Dış kütüphane yok, izleme yok.
(() => {
const kok = document.documentElement, az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, k = document) => [...k.querySelectorAll(s)];

function dil(l, yaz) {
  kok.lang = kok.dataset.l = l;
  $('.dil button').forEach(b => b.setAttribute('aria-pressed', b.value === l));
  $('[data-alt-tr]').forEach(i => { i.dataset.altEn ??= i.alt; i.alt = l === 'tr' ? i.dataset.altTr : i.dataset.altEn; });
  const t = document.querySelector('title'); t.dataset.en ??= t.textContent; if (t.dataset.tr) document.title = l === 'tr' ? t.dataset.tr : t.dataset.en;
  if (yaz) { try { localStorage.setItem('lang', l); } catch {} history.replaceState(null, '', location.pathname); }
}
dil(kok.dataset.l || 'en');
$('.dil button').forEach(b => b.onclick = () => dil(b.value, true));

const resim = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
// Yalnız görünürken çalışan döngü
function dongu(el, fps, ciz) {
  let gor = false, id = 0, son = 0;
  const tik = t => { id = 0; if (!gor || document.hidden) return; if (t - son >= 1000 / fps - 2) { son = t; ciz(t / 1000); } id = requestAnimationFrame(tik); };
  const bas = () => { if (!id && gor && !document.hidden) id = requestAnimationFrame(tik); };
  new IntersectionObserver(e => { gor = e[0].isIntersecting; bas(); }).observe(el);
  document.addEventListener('visibilitychange', bas);
}
new IntersectionObserver(e => e.forEach(x => x.target.classList.toggle('uzak', !x.isIntersecting))).observe(document.querySelector('.bant') || document.body);

async function sahne(el) {
  const c = el.querySelector('canvas'), x = c.getContext('2d'), kutu = el.parentElement.querySelector('.kutu');
  const [gok, bulut, on, ucan, kom] = await Promise.all(['gok', 'bulut', 'on', 'ucan', 'komutanlar'].map(a => resim(`/assets/${a}.png`)));
  c.width = 840; c.height = 360;
  const olc = () => {
    // telefonda manzara kutunun üstünde biter: karakterleri örtmez; sütun dar olduğundan odak onlara kayar
    const dar = innerWidth <= 820, odak = Math.max(+el.dataset.odak || 600, dar ? 545 : 0);
    el.style.bottom = dar && kutu ? kutu.offsetHeight + 8 + 'px' : '';
    const w = el.clientWidth, h = el.clientHeight, d = devicePixelRatio || 1;
    const k = Math.max(Math.ceil(w / 840 * d - .01), Math.round(Math.min(h * .85 / 360, w / 350) * d), 1) / d;   // tam katlı piksel
    const g = w / k, sol = Math.min(Math.max(odak - g / 2, 0), 840 - g);
    c.style.width = 840 * k + 'px'; c.style.height = 360 * k + 'px'; c.style.left = -Math.round(sol * k * d) / d + 'px';
  };
  olc(); const go = new ResizeObserver(olc); go.observe(el); if (kutu) go.observe(kutu);
  let hedef = 0, p = 0; el.parentElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hedef = e.clientX / innerWidth - .5; });
  const r = (a, b) => a + Math.random() * (b - a);
  const zerre = Array.from({ length: 46 }, (_, i) => ({ tur: i < 16 ? 'kure' : i < 26 ? 'kristal' : 'toz', o: Math.random() }));
  const dogur = z => {
    z.o = 0;
    if (z.tur === 'kure') Object.assign(z, { x: r(192, 238), y: r(108, 156), vx: r(-3, 7), vy: r(-13, -5), s: r(2, 5), c: Math.random() < .6 ? '#3ad6f0' : '#8a4fe0', b: Math.random() < .3 ? 2 : 1 });
    else if (z.tur === 'kristal') Object.assign(z, { x: r(532, 560), y: r(140, 190), vx: r(-3, 3), vy: r(-9, -4), s: r(1.5, 3.5), c: '#bdf3ff', b: 1 });
    else Object.assign(z, { x: r(-40, 820), y: r(222, 350), vx: r(9, 24), vy: r(-1.5, .5), s: r(4, 9), c: Math.random() < .5 ? '#e8b070' : '#fcd27c', b: 1 });
  };
  zerre.forEach(z => { const o = z.o; dogur(z); z.o = o; });
  const damla = { y: 0, t: 0 };
  // komutanların nefesi: üst gövde 1 piksel iner kalkar. [sol, sağ] = komutanlar.png içindeki sütunlar
  const KX = 433, KY = 209;   // gorsel.py çıktısındaki 'komutan' kutusunun sol üstü (ana_menu_komutanlar.png)
  const nefes = [[0, 81, 0], [81, 240, 1.1], [240, 349, 2.6]];
  let once = 0;
  const ciz = t => {
    const dt = Math.min(.1, t - once); once = t; p += (hedef - p) * (1 - Math.exp(-4 * dt));
    const kay = Math.round(p * -14);
    x.clearRect(0, 0, 840, 360); x.drawImage(gok, kay - 40, 0);
    [[0, 70, 1.6], [70, 132, 2.6], [132, 220, 4]].forEach(([a, b, v]) => { const o = Math.round((t * v + 1e3) % 840) + kay; for (const q of [o - 840, o, o + 840]) if (q < 840) x.drawImage(bulut, 0, a, 840, b - a, q, a, 840, b - a); });
    const uy = 73 + Math.round(Math.sin(t * 1.7) * 4), ux = 401 + Math.round(Math.sin(t * .6) * 7); x.drawImage(ucan, ux, uy);
    damla.t += dt; if (damla.t > 1.6) { damla.t = 0; damla.x = ux + 47; damla.y = uy + 68; } if (damla.y) { damla.y += (30 + damla.t * 160) * dt; if (damla.y < 300) { x.fillStyle = '#4a2f9a'; x.fillRect(damla.x | 0, damla.y | 0, 2, 3); } }
    x.drawImage(on, 0, 0);
    // kürenin ve Kule kristalinin ışığı: kademeli halkalar
    x.globalCompositeOperation = 'lighter';
    for (const [cx, cy, R, renk, h] of [[214, 134, 40, '58,190,230', 1.3], [549, 168, 26, '120,220,255', 2.1]]) for (let i = 3; i; i--) { x.fillStyle = `rgba(${renk},${.05 + .025 * Math.sin(t * h + i)})`; x.beginPath(); x.arc(cx, cy, Math.round(R * i / 3), 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    x.drawImage(kom, KX, KY);
    for (const [a, b, f] of nefes) if (Math.sin(t * 2.1 + f) > .2) x.drawImage(kom, a, 0, b - a, 74, KX + a, KY + 1, b - a, 74);
    for (const z of zerre) { z.o += dt / z.s; if (z.o >= 1) dogur(z); z.x += z.vx * dt; z.y += z.vy * dt; if (z.o > .75 && ((t * 12) | 0) % 2) continue; x.fillStyle = z.c; x.fillRect(z.x | 0, z.y | 0, z.b, z.b); }
  };
  ciz(1); el.classList.add('canli');
  if (!az) dongu(el, 30, ciz);
}

async function kule(el) {
  const tuval = el.querySelector('.tuval'), img = tuval.querySelector('img'), dugme = el.querySelector('button');
  const [renk, cizgi] = await Promise.all([resim('/assets/kule.png'), resim('/assets/kule_cizgi.png')]);
  const W = renk.width, H = renk.height, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true');
  const oku = i => { x.clearRect(0, 0, W, H); x.drawImage(i, 0, 0); return x.getImageData(0, 0, W, H).data; };
  const R = oku(renk), C = oku(cizgi), cik = x.createImageData(W, H), D = cik.data, var_ = new Float32Array(W * H);
  // varış zamanı: aşağıdan yukarı, kat kat; fırça kılları için sabit gürültü
  const g = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const yk = 1 - y / H, kat = Math.floor(yk * 5) / 5, ic = (yk - kat) * 5, yon = Math.round(kat * 5) % 2 ? 1 - i / W : i / W; var_[y * W + i] = kat + .2 * (.62 * yon + .3 * ic) + .05 * Math.sin(y * .35 + kat * 20) * .4 + g(y >> 1, kat) * .03 + g(i, y) * .014; }
  let p = az ? 1.2 : -.05, yon = 0, son = 0, basladi = az;
  const ciz = () => {
    for (let n = 0, k = 0; n < W * H; n++, k += 4) {
      const f = p - var_[n];
      if (f > .045) { D[k] = R[k]; D[k + 1] = R[k + 1]; D[k + 2] = R[k + 2]; D[k + 3] = R[k + 3]; }
      else if (f > 0) { D[k] = 31; D[k + 1] = 46; D[k + 2] = 76; D[k + 3] = R[k + 3]; }
      else { D[k] = 31; D[k + 1] = 46; D[k + 2] = 76; D[k + 3] = C[k + 3] * .5; }
    }
    x.putImageData(cik, 0, 0);
  };
  const tik = t => { const dt = Math.min(.05, (t - son) / 1000); son = t; p += yon * dt * (yon > 0 ? .42 : .7); if (p > 1.12 || p < -.05) { p = Math.max(-.05, Math.min(1.12, p)); yon = 0; } ciz(); if (yon) requestAnimationFrame(tik); };
  const git = y => { const dur = !yon; yon = y; el.classList.toggle('silik', y < 0); if (az) { p = y > 0 ? 1.2 : -.05; yon = 0; ciz(); } else if (dur) { son = performance.now(); requestAnimationFrame(tik); } };
  ciz(); img.style.visibility = 'hidden'; tuval.append(c);
  dugme?.addEventListener('click', () => { basladi = true; git(el.classList.contains('silik') ? 1 : -1); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !basladi) { basladi = true; o.disconnect(); git(1); } }, { threshold: .45 }).observe(tuval);
}

function kulak(el) {
  const [cal, sol, sag] = el.querySelectorAll('button'), cik = el.querySelector('output'); let ac, yan = 0;
  const adim = () => {
    ac ??= new (window.AudioContext || webkitAudioContext)(); ac.resume();
    for (let i = 0; i < 4; i++) {
      const t = ac.currentTime + .08 + i * .42, b = ac.createBuffer(1, ac.sampleRate * .16, ac.sampleRate), d = b.getChannelData(0);
      for (let n = 0; n < d.length; n++) d[n] = (Math.random() * 2 - 1) * Math.exp(-n / d.length * 7);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner();
      s.buffer = b; f.type = 'lowpass'; f.frequency.value = i % 2 ? 620 : 780; g.gain.value = .5 + i * .14; p.pan.value = yan * .95; s.connect(f).connect(g).connect(p).connect(ac.destination); s.start(t);
    }
  };
  const de = k => { cik.className = ''; cik.innerHTML = $('template', el).find(t => t.dataset.k === k).innerHTML; };
  cal.onclick = () => { if (!yan) yan = Math.random() < .5 ? -1 : 1; adim(); de('sor'); };
  const sec = y => { if (!yan) return de('once'); if (y === yan) { de('dogru'); yan = 0; } else { de('yanlis'); } };
  sol.onclick = () => sec(-1); sag.onclick = () => sec(1);
}
$('.manzara').forEach(e => sahne(e).catch(() => {}));
$('.kule').forEach(e => kule(e).catch(() => {}));
$('.kulak').forEach(kulak);
})();
