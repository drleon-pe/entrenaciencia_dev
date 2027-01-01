/* con «Reducir movimiento» el recorrido es el mismo, pero sin giros ni nada que se mueva solo */
const CALMA = document.documentElement.classList.contains('calma');
/* celular acostado: usa el diseño de dos columnas */
const ACOSTADO = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)');
/* celular y tableta de pie: teléfono arriba, texto debajo y una portada por sección */
const DEPIE = () => innerWidth < 961 && !ACOSTADO.matches;

/* ====== DATOS DE LA OFERTA ======
   Grupo de fundadores: 1 mes gratis para los primeros 100 registros, a cambio de su opinión en un grupo de WhatsApp.
   El límite de 100 lo cuenta el servidor (app/api/subscribe/route.ts, CUPOS_KINESIS). */
const OFERTA = {
  cierra: '2027-01-16T00:00:00-05:00', // cierre de la inscripción: viernes 15 de enero, medianoche de Lima. Igual para todos; nunca se reinicia
  fecha: '1 de febrero de 2027',
};

document.querySelectorAll('[data-ph]').forEach(el => {
  const v = OFERTA[el.dataset.ph];
  if (v) { el.textContent = v; el.classList.remove('ph'); }
});

// celular acostado: teléfono al lado del texto, como en escritorio

/* ---------- números que corren hasta su valor ---------- */
function contar(el, ms = 700) {
  const nodo = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!nodo) return;
  const fin = el.dataset.fin || (el.dataset.fin = nodo.data), m = fin.match(/[\d,.]*\d/)[0];
  if (fin.includes(':')) return; // las horas no cuentan
  const dec = (m.split('.')[1] || '').length, hasta = +m.replace(/,/g, ''), desde = +(el.dataset.desde || 0), t0 = performance.now();
  el.style.minWidth = el.offsetWidth + 'px';
  const paso = t => {
    const p = Math.min(1, Math.max(0, (t - t0) / ms)), v = desde + (hasta - desde) * (1 - (1 - p) ** 4);
    nodo.data = p === 1 ? fin : fin.replace(m, v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
    if (p < 1) requestAnimationFrame(paso); else el.style.minWidth = '';
  };
  requestAnimationFrame(paso);
}

/* en el iPhone la ventana crece al encogerse la barra de Safari; la escena mide lo mismo siempre */
let ALTO = () => innerHeight; // alto de la ventana con las barras del navegador a la vista
{ const v = document.createElement('i'), l = document.createElement('i'), R = document.documentElement.style; v.style.cssText = 'position:absolute;visibility:hidden;width:0;height:100svh'; l.style.cssText = 'position:absolute;visibility:hidden;width:0;height:100lvh'; document.body.append(v, l);
  // lo que Safari abre al esconder su barra se reparte de antemano (--dif): nada se reubica después
  let dif, espera, dedo = false;
  const mide = () => {
    const d = innerWidth < 961 && innerHeight > 500 ? Math.max(0, l.offsetHeight - v.offsetHeight) : 0;
    if (d !== dif) R.setProperty('--dif', (dif = d) + 'px');
  };
  const luego = () => { clearTimeout(espera); espera = setTimeout(() => { if (dedo) return luego(); espera = 0; mide(); }, 160); };
  addEventListener('touchstart', () => { dedo = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach(t => addEventListener(t, e => { dedo = e.touches.length > 0; }, { passive: true }));
  addEventListener('scroll', () => { if (espera) luego(); }, { passive: true });
  ALTO = () => v.offsetHeight; mide(); let anchoA = innerWidth;
  const cambia = () => { if (innerWidth !== anchoA) { anchoA = innerWidth; mide(); } else luego(); };
  addEventListener('resize', cambia); visualViewport?.addEventListener('resize', cambia); }
const recorrido = p => p.offsetHeight - p.querySelector('.escenario').offsetHeight;
const lugar = (p, x) => p.offsetTop + (x + +p.dataset.intro) / (+p.dataset.fin + +p.dataset.intro) * recorrido(p);

/* lleva a la portada de la sección: su nombre sobre fondo oscuro; al seguir bajando entra la pantalla */
function llegar(id) {
  const p = document.getElementById(id);
  if (!document.documentElement.classList.contains('demo') || !p.dataset.fin) { p.scrollIntoView(); return true; }
  scrollTo(0, p.offsetTop + 1);
  return true;
}

/* ---------- portada: la casita presenta la app y el scroll pasa sus cinco partes de la app, una por gesto; la pantalla, el texto y la cápsula siguen al dedo ---------- */
const HERO = document.querySelector('.pista-hero'), finHero = () => HERO.offsetHeight - 2 * HERO.firstElementChild.offsetHeight; // hasta aquí pasan las pestañas; el último tramo es el fundido con Entrenamiento
// del último paso de la portada a Entrenamiento viaja un solo teléfono: los dos dibujan la misma pose y uno se disuelve en el otro
const PUENTE = {
  de: null, a: null, // centro, ancho y giros, en la ventana
  pose(k) {
    const t = Math.min(1, Math.max(0, k / .96)), e = t * t * (3 - 2 * t), m = (p, q) => p + (q - p) * e, A = this.de, B = this.a;
    return { x: m(A.x, B.x), y: m(A.y, B.y), w: m(A.w, B.w), rx: B.rx * e, ry: B.ry * e - Math.sin(Math.PI * e) * 13, rz: B.rz * e };
  },
  css(k, x, y, w) { const p = this.pose(k); return `translate3d(${(p.x - x).toFixed(1)}px,${(p.y - y).toFixed(1)}px,0) scale(${(p.w / w).toFixed(4)}) rotateY(${p.ry.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`; }
};
let PORTADA; // qué pestaña se ve y cómo pasar a otra
(() => {
  const tel = HERO.querySelector('.pt'), pant = [...HERO.querySelectorAll('.hs>div:not(.hs-f)')], sigueP = HERO.querySelector('.hs-f'), abanico = HERO.querySelector('.abanico'), tabs = [...HERO.querySelectorAll('.tabs button')], textos = [...HERO.querySelectorAll('.flexi')], capsula = HERO.querySelector('.tabs'), N = pant.length;
  const DESTINO = ['', 'entrenamiento', 'nutricion', 'coach', 'suplementos', 'aprende'], lim = x => Math.min(1, Math.max(0, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x); }, pon = (e, k, v) => { if (e[k] !== v) { e[k] = v; if (k[0] === '-') e.style.setProperty(k, v); else e.style[k] = v; } };
  // un freno por parte: es el mismo que usa el resto de la página
  for (let i = 0; i < N; i++) { const el = document.createElement('i'); el.className = 'iman'; el.style.top = `calc(var(--tramo)*${i})`; HERO.append(el); }
  let velo = null, visto = scrollY, act = -1, id = 0, x0 = null, vuela = null, fresco = false, baja = 0, alza = 0;
  const escena = HERO.firstElementChild, intro = HERO.querySelector('.intro h1'), rasgos = HERO.querySelector('.rasgos'), kl = document.querySelector('.cab .kl');
  // el logo y el teléfono no se mueven: mide dónde va el texto de cada pestaña y cuándo el logo pasa bajo la barra
  const mide = () => {
    const punto = kl.querySelector('img'), caja = intro.closest('.rasgos'), p = intro; kl.style.setProperty('--dx', (-punto.offsetLeft / parseFloat(getComputedStyle(kl).fontSize) - .02).toFixed(3) + 'em');
    intro.style.transform = 'none'; intro.transform = '';
    const r = caja.getBoundingClientRect();
    visto = scrollY; caja.style.setProperty('--ti', (p.getBoundingClientRect().top - r.top).toFixed(1) + 'px'); caja.style.setProperty('--ft', getComputedStyle(p).fontSize);
    baja = parseFloat(getComputedStyle(HERO.firstElementChild).getPropertyValue('--baja')) || 0;
    // de pie, la barra de íconos termina siempre antes de donde empieza el título: si no entra, sube
    const alto = e => { let y = 0; while (e && e !== escena) { y += e.offsetTop; e = e.offsetParent; } return y; };
    if (!abanico.style.webkitMaskImage) { const m = getComputedStyle(abanico).webkitMaskImage.match(/[\d.]+(?=%)/g); velo = m?.length > 1 ? m.map(Number) : null; }
    let ix = 0; for (let e = tel; e && e !== escena; e = e.offsetParent) ix += e.offsetLeft;
    PUENTE.de = { x: ix + tel.offsetWidth / 2, y: alto(tel) + tel.offsetHeight / 2 + baja, w: tel.offsetWidth };
    alza = innerWidth <= 700 && innerHeight > innerWidth ? Math.min(0, alto(p) - 26 - alto(capsula) - capsula.offsetHeight - baja) : 0;
    pinta();
  };
  // la página se queda donde la dejan; la pantalla pasa completa de una pestaña a otra, nunca a medias
  let va = null, vo = 0, vv = 0, antes = 0, dentro = true, salto = null, toca = false, quieto = 0;
  const sigue = n => {
    const ya = performance.now(), dt = Math.min(48, ya - antes); antes = ya;
    if (va === null || CALMA) return va = vo = n;
    for (let q = dt; q > 0; q -= 4) { const h = Math.min(q, 4) / 1000; vo += (n - vo) * (1 - Math.exp(-h / .06)); vv += (46 * (vo - va) - 13.4 * vv) * h; va += vv * h; } // arranca y frena suave, con el mismo ritmo que las secciones de abajo
    if (Math.abs(n - va) < .002 && Math.abs(vv) < .03) { va = vo = n; vv = 0; }
    if (va !== n && !id) id = requestAnimationFrame(pinta);
    return va;
  };
  const pinta = () => {
    id = 0; if (scrollY <= 0) fresco = false; else if (!fresco) { fresco = true; mide(); return; } // se mide de nuevo justo al empezar a bajar
    dentro = scrollY <= finHero() + 1;
    const t = Math.min(N - 1, Math.max(0, scrollY / (finHero() / (N - 1) || 1))), n = Math.round(t);
    if (salto && salto.a !== n) { va = vo = salto.a; vv = 0; salto = null; }
    // mientras el dedo o la página se mueven, la pantalla los acompaña; al soltar, termina de entrar completa
    const f = t - n, sigo = !salto && (toca || performance.now() < quieto), meta = salto ? salto.de + salto.s : n + (sigo ? Math.sign(f) * .5 * (2 * Math.abs(f)) ** 1.7 : 0);
    let q = sigue(meta), k6 = q;
    if (salto) { k6 = salto.de + (q - salto.de) * salto.s * (salto.a - salto.de); if (q === meta) { va = vo = q = k6 = n; salto = null; } }
    if (sigo && !toca && !id) id = requestAnimationFrame(pinta);
    // al tocar una parte lejana, su pantalla entra directo: no se ven las del medio
    const lugar = i => !salto || i === salto.de ? i : i === salto.a ? salto.de + salto.s : 99, giro = CALMA ? 0 : Math.max(-7, Math.min(7, vv * 2.6));
    pant.forEach((p, i) => {
      const d = q - lugar(i), e = lim(d + 1), s = lim(d), ve = e > 0 && s < 1; // e: entra; s: sale
      pon(p, 'visibility', ve ? 'visible' : 'hidden'); if (!ve) { p.classList.remove('toca'); return; } if (n === i) p.classList.add('toca'); // la voz y la cámara pasan una tras otra solo mientras se ven
      pon(p, 'transform', `translate3d(${((1 - e) * 101 - s * 30).toFixed(2)}%,0,0) scale(${(1 - s * .07).toFixed(4)})`); pon(p, 'opacity', (1 - s * .65).toFixed(3));
    });
    textos.forEach((x, i) => {
      const d = q - lugar(i), v = suave(1 - (Math.abs(d) - .03) * 1.9), el = i ? x : intro, sub = i && x.querySelector('small');
      pon(el, 'opacity', v.toFixed(3)); pon(el, 'visibility', v < .01 ? 'hidden' : 'visible'); if (v < .01) return;
      pon(el, 'transform', `translate3d(0,${(-d * 46).toFixed(1)}px,0)`); if (sub) { pon(sub, 'transform', `translate3d(0,${(-d * 26).toFixed(1)}px,0)`); pon(sub, 'opacity', suave(1 - Math.abs(d) * 2.7).toFixed(3)); } // el subtítulo llega un instante después
    });
    pon(capsula, '--k', k6.toFixed(3)); pon(capsula, '--es', (1 + Math.min(.38, Math.abs(vv) * .11)).toFixed(3));
    const k = lim((visto - finHero()) / escena.offsetHeight), viaja = k > 0 && !CALMA && PUENTE.a, D = PUENTE.de;
    const cae = baja ? `translate3d(0,${baja}px,0)` : '';
    pon(tel, 'transform', viaja ? 'perspective(1400px) ' + PUENTE.css(k, D.x, D.y - baja, D.w) : (giro ? 'perspective(1200px) ' : '') + cae + (giro ? ` rotateY(${giro.toFixed(2)}deg)` : ''));
    // la pantalla de Entrenamiento entra empujando a la anterior, igual que en el resto de la página, mientras el teléfono viaja; al final los dos teléfonos son idénticos y uno releva al otro
    const em = viaja ? suave((k - .08) / .62) : 0; pon(sigueP, 'visibility', em > 0 ? 'visible' : 'hidden');
    if (em > 0) { pon(sigueP, 'transform', `translate3d(${((1 - em) * 101).toFixed(2)}%,0,0)`); const u = pant[N - 1]; pon(u, 'transform', `translate3d(${(-em * 32).toFixed(2)}%,0,0)`); pon(u, 'opacity', (1 - em * .7).toFixed(3)); }
    const ida = viaja ? suave(k / .7) : 0; pon(capsula, 'transform', baja + alza || ida ? `translate3d(${(-ida * 46).toFixed(1)}px,${baja + alza}px,0)` : ''); const lee = viaja ? 1 - suave(k / (velo ? .3 : .4)) : 1; pon(rasgos, 'opacity', lee.toFixed(3)); pon(capsula, 'opacity', lee === 1 ? '' : lee.toFixed(3)); pon(rasgos, 'transform', ida ? `translate3d(0,${(-ida * 84).toFixed(1)}px,0)` : '');
    pon(escena, '--fo', (1 - suave((k - .1) / .45)).toFixed(3)); // el fondo se va antes que el teléfono
    if (velo) { const d = suave((k - .2) / .32), m = d ? `linear-gradient(#000 ${(velo[0] + (100 - velo[0]) * d).toFixed(1)}%,transparent ${(velo[1] + (135 - velo[1]) * d).toFixed(1)}%)` : ''; if (abanico.velo !== m) { abanico.velo = m; for (const k of ['-webkit-mask-image', 'mask-image']) m ? abanico.style.setProperty(k, m, 'important') : abanico.style.removeProperty(k); } }
    const luz = viaja ? 1 - suave((k - .8) / .16) : 1 - suave((k - .16) / .38);
    pon(escena, 'opacity', luz.toFixed(3)); pon(escena, 'visibility', luz < .01 ? 'hidden' : 'visible');
    pon(kl, '--p', suave((k - .22) / .4).toFixed(4)); // el logo de la barra se escribe mientras el grande se va
    if (n !== act) { act = n; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); textos.forEach((x, i) => x.classList.toggle('on', i === n)); tel.setAttribute('aria-label', tabs[n].getAttribute('aria-label')); }
  };
  // la página va de una vez al lugar de la pestaña y la pantalla hace el cambio: nada sigue rodando después
  const elegir = n => {
    n = Math.min(N - 1, Math.max(0, n)); if (n !== act && Math.abs(n - act) > 1 && !CALMA) { va = vo = act; vv = 0; salto = { de: act, a: n, s: Math.sign(n - act) }; } quieto = 0;
    antes = performance.now(); scrollTo({ top: n * finHero() / (N - 1), behavior: 'instant' }); visto = scrollY; pinta();
  };
  PORTADA = { get act() { return act; }, ir: elegir, ult: N - 1 };
  // el largo de la portada se fija en píxeles: la barra del navegador aparece y se esconde sin cambiar de pestaña
  let ancho = 0; const fijo = () => { if (innerWidth === ancho) return; ancho = innerWidth; HERO.style.setProperty('--tramo', Math.round(ALTO() * .62) + 'px'); };
  const reajusta = () => { const a = act, d = dentro; fijo(); if (d) scrollTo({ top: a * finHero() / (N - 1), behavior: 'instant' }); mide(); };
  tabs.forEach((b, i) => b.addEventListener('click', () => elegir(i)));
  const entra = () => act ? llegar(DESTINO[act]) : elegir(1); tel.addEventListener('click', entra); tel.addEventListener('keydown', e => { if (e.key === 'Enter') entra(); });
  HERO.querySelectorAll('.tiendas a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); llegar('reserva'); }));
  tel.addEventListener('touchstart', e => { x0 = e.touches[0]; }, { passive: true });
  tel.addEventListener('touchend', e => { const f = e.changedTouches[0], d = f.clientX - x0.clientX; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(f.clientY - x0.clientY) * 1.5) elegir(act + (d < 0 ? 1 : -1)); }, { passive: true });
  addEventListener('scroll', () => { visto = scrollY; quieto = performance.now() + 130; if (!id) id = requestAnimationFrame(pinta); }, { passive: true }); addEventListener('resize', reajusta);
  addEventListener('touchstart', () => { toca = true; }, { passive: true }); for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { toca = e.touches.length > 0; if (!id) id = requestAnimationFrame(pinta); }, { passive: true }); fijo(); mide(); document.fonts?.ready.then(mide);
  // las pantallas se descomprimen antes de que hagan falta: ningún tirón la primera vez
  addEventListener('load', () => pant.forEach(p => p.querySelector('img').decode?.().catch(() => {})));
})();

/* ---------- restaurante: al tocar un plato se llenan los círculos y baja lo que te queda ---------- */
(() => {
  const svg = document.querySelector('.vivo'); if (!svg) return;
  const META = [2100, 152, 229, 64], HOY = [1240, 64, 154, 41], PLATOS = [[800, 45, 80, 33], [500, 42, 35, 18], [550, 38, 40, 24]], NADA = [0, 0, 0, 0];
  const $ = q => [...svg.querySelectorAll(q)], total = $('.t'), antes = $('.a'), seg = $('.seg path'), gr = $('.m'), num = svg.querySelector('.k tspan'), rot = svg.querySelector('.q'), filas = $('.p');
  const COL = ['#23D3FF', '#9CE2B6', '#FFC300'], largo = (el, f) => { const L = 2 * Math.PI * el.r.baseVal.value; el.style.strokeDasharray = `${(Math.max(0, Math.min(1, f)) * L).toFixed(1)} ${L + 9}`; };
  let val = NADA, elegido = -1, tramo = -1, cuadro = 0;
  const pinta = v => {
    val = v;
    for (let i = 0; i < 3; i++) {
      largo(total[i], (HOY[i + 1] + v[i + 1]) / META[i + 1]); largo(antes[i], HOY[i + 1] / META[i + 1]);
      const x = Math.round(META[i + 1] - HOY[i + 1] - v[i + 1]);
      gr[i].textContent = x < 0 ? `+${-x} g` : `faltan ${x} g`; gr[i].style.fill = x < 0 ? COL[i] : '';
    }
    const c0 = HOY[0] / META[0] * 48, c1 = (HOY[0] + v[0]) / META[0] * 48;
    seg.forEach((p, i) => { p.style.stroke = i + .5 < c0 ? (elegido < 0 ? '#fff' : 'rgba(255,255,255,.34)') : i + .5 < c1 ? '#fff' : 'rgba(255,255,255,.12)'; });
    num.textContent = (elegido < 0 ? '' : '~') + Math.round(META[0] - HOY[0] - v[0]);
  };
  const elegir = n => {
    if (n === elegido) return; elegido = n; cancelAnimationFrame(cuadro);
    svg.classList.toggle('sel', n >= 0); filas.forEach((f, i) => f.classList.toggle('on', i === n)); rot.textContent = n < 0 ? 'Te quedan' : 'Te quedarían';
    const de = val, a = PLATOS[n] || NADA, t0 = performance.now();
    const sigue = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1000)), e = 1 - (1 - p) ** 3; pinta(de.map((x, i) => x + (a[i] - x) * e)); if (p < 1) cuadro = requestAnimationFrame(sigue); };
    cuadro = requestAnimationFrame(sigue);
  };
  // el scroll elige la carne; también se puede tocar cualquiera de los tres
  svg.paso = s => { const n = s < 1.56 ? -1 : 0; if (n !== tramo) { tramo = n; elegir(n); } };
  filas.forEach((f, i) => f.addEventListener('click', () => elegir(i)));
  pinta(NADA);
})();

const cargar = im => { if (!im.dataset.src) return; if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; delete im.dataset.srcset; };

/* ---------- demo guiada por el scroll: cada .demo-pista es un teléfono independiente ---------- */
if (document.documentElement.classList.contains('demo')) document.querySelectorAll('.demo-pista').forEach(pista => {
  const $ = (s, r = pista) => [...r.querySelectorAll(s)];
  const rig = pista.querySelector('.rig'), tel = pista.querySelector('.tel'), campo = pista.querySelector('.campo'), barraRiel = pista.querySelector('.riel');
  // solo se escribe lo que cambió: Safari recalcula estilos por cada escritura
  const pon = (el, p, v) => { const e = el._e || (el._e = {}); if (e[p] === v) return; e[p] = v; if (p[0] === '-') el.style.setProperty(p, v); else el.style[p] = v; };
  let cima = 0, izq = 0, movil = false, anchoV = 0, altoV = 0;
  const lado = pista.classList.contains('espejo') ? -1 : 1;
  const FIN = +pista.dataset.fin;
  const pantallas = $('.pant>img'), riel = $('.riel i'), pant = pista.querySelector('.pant');
  const tramo = el => el.dataset.v.split(',').map(Number);
  const escenas = $('.escena').map(el => { const [a, b] = tramo(el); return { el, a, b }; });
  const piezas = $('.pz').map(el => {
    const [x, y] = el.dataset.de.split(',').map(Number), [a, b] = tramo(el);
    return { el, x, y, a, b, giro: +el.dataset.giro || 0, z: +el.dataset.z || 0,
      tilt: CALMA ? null : el.dataset.tilt?.split(',').map(Number) };
  });
  // cada caja lleva un marco dentro del teléfono, sobre el dato que repite
  const cajas = $('.caja').map(el => {
    // x, y, ancho, alto (en % de la pantalla) y curva (en puntos; 99 = píldora) de cada botón; varios botones se separan con ;
    const marcos = el.dataset.r.split(';').map(m => m.split(',').map(Number)), [a, b] = tramo(el);
    const y = Math.min(...marcos.map(m => m[1])), h = Math.max(...marcos.map(m => m[1] + m[3])) - y;
    const foco = document.createElement('div');
    foco.className = 'foco';
    foco.hidden = 'sinMarco' in el.dataset; // la pantalla ya lo resalta: sin doble borde
    foco.innerHTML = marcos.map(([x, y, w, h, r = 14]) => {
      const an = w * 3.93, al = h * 8.52, c = Math.min(r, an / 2, al / 2);
      return `<i style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;border-radius:${(c / an * 100).toFixed(2)}% / ${(c / al * 100).toFixed(2)}%"></i>`;
    }).join('');
    pant.append(foco);
    el.style.top = (y + h / 2) + '%';
    // última pantalla que ya empezó cuando la caja entra
    const n = pantallas.reduce((m, im, i) => +im.dataset.s <= Math.max(a, 0) ? i : m, 0);
    return { el, foco, a, b, n, y: y + h / 2 };
  });
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  // de pie, las mismas notas y piezas del escritorio van en una columna junto al teléfono: cada una busca su hueco
  const acomodar = () => {
    const H = rig.offsetHeight, puestos = [];
    piezas.forEach(p => { p.el.style.top = ''; p.fuera = false; }); cajas.forEach(k => { k.el.style.top = k.y + '%'; k.fuera = false; k.el.classList.remove('suelta'); });
    if (!pie) return;
    const lista = [...cajas.filter(k => k.el.offsetHeight).map(k => ({ k, h: k.el.offsetHeight, y: k.y / 100 * H - k.el.offsetHeight / 2 })),
      ...piezas.filter(p => p.el.offsetHeight).map(k => ({ k, h: k.el.offsetHeight, y: k.el.offsetTop, pz: 1 }))];
    const ubicar = o => {
      const vecinos = puestos.filter(q => Math.min(q.k.b, o.k.b) - Math.max(q.k.a, o.k.a) > .06), aire = 16;
      const cabe = y => y >= 0 && y + o.h <= H && vecinos.every(q => y + o.h + aire <= q.t || y >= q.t + q.h + aire);
      const t = [lim(o.y, 0, H - o.h), 0, H - o.h, ...vecinos.flatMap(q => [q.t - o.h - aire, q.t + q.h + aire])].filter(cabe).sort((m, n) => Math.abs(m - o.y) - Math.abs(n - o.y))[0];
      if (t === undefined) {
        o.k.fuera = true; return;
      }
      o.t = t; puestos.push(o); o.k.el.style.top = (o.pz ? t : t + o.h / 2).toFixed(1) + 'px';
      if (!o.pz) o.k.el.classList.toggle('suelta', Math.abs(t - o.y) > o.h * .5);
    };
    const dice = o => o.pz && o.k.el.classList.contains('p-dicho') ? 0 : 1; // lo que dice la persona va primero; la respuesta, debajo
    lista.sort((m, n) => dice(m) - dice(n)).forEach(ubicar);
  };
  let antes = 0; // texto, pantalla y notas se mueven con el mismo reloj: el del scroll
  const escenario = pista.querySelector('.escenario'), textos = pista.querySelector('.textos'); let zPortada = 1, bajaPortada = 0, centro = null;
  let INTRO = .35, pie = false; // tramo inicial en que cruza el nombre; de pie dura más porque es una portada completa
  const nombre = pista.querySelector('.nombre'), ju = pista.querySelector('.nombre .ju'), marcas = $('.marcas').map(el => ({ el, v: tramo(el) })), toques = $('.toque').map(el => ({ el, t: +el.dataset.t }));
  let paso = 1, entra = 1, sale = 0, px = 0, py = 0;
  const vivo = pista.querySelector('.vivo'), base = vivo && pantallas.findIndex(im => im.compareDocumentPosition(vivo) & 4 && im.nextElementSibling === vivo);
  // rollo: una captura larga que baja dentro del teléfono con el scroll
  const rollos = $('.rollo').map(el => { const [a, b] = tramo(el); return { el, a, b, n: pantallas.indexOf(el.previousElementSibling) }; });
  let yAntes = scrollY, crudo = 0, sc = 0; const plato = pista.querySelector('.p-detec');
  let salida = 0; // dónde queda la última pantalla de la sección
  let meta = 0, s = null, act = -1, corriendo = false, alto = 1, ancho = 1;

  const todas = pista.dataset.paradas.split(',').map(Number);
  // un punto de imán por pantalla (y uno para la portada): cada deslizada avanza una y se detiene
  const imanes = [null, ...todas.filter(p => p > 0)].map(x => { const el = document.createElement('i'); el.className = 'iman'; pista.append(el); return { el, x }; });
  const lejana = () => { const y = scrollY - cima; return y < -innerHeight * 1.7 || y > alto + innerHeight * 1.7; };
  const medir = () => {
    pista.classList.remove('dormida'); anchoV = innerWidth; altoV = innerHeight; movil = anchoV < 961;
    pie = DEPIE(); INTRO = pie ? .8 : .35; pista.dataset.intro = INTRO;
    alto = recorrido(pista); paso = escenario.offsetHeight; // no depende de la barra de Safari
    ancho = rig.offsetWidth; cima = pista.offsetTop; izq = rig.offsetLeft; acomodar();
    if (pie && nombre) { // portada: el teléfono entero cabe entre el nombre y la flecha
      const h = tel.offsetHeight, desde = nombre.offsetTop + nombre.offsetHeight + 18, hasta = ALTO() - 86; // deja aire para la flecha
      zPortada = Math.min(1.3, (hasta - desde) / h / 1.05); bajaPortada = desde - rig.offsetTop - h / 2 * (1 - zPortada);
    }
    salida = lugar(pista, todas.at(-1));
    if (primera) {
      const r = rig.getBoundingClientRect(), c = centro = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
      PUENTE.a = pie ? { x: c.x + anchoV / 2 - izq, y: c.y + bajaPortada, w: c.w * zPortada, rx: 7, ry: 9 * lado, rz: -2 * lado } : { x: c.x, y: c.y, w: c.w, rx: 0, ry: 0, rz: 0 };
    }
    imanes.forEach(({ el, x }) => { el.style.top = Math.round(x === null ? 0 : lugar(pista, x) - cima) + 'px'; });
    pista.classList.toggle('dormida', lejana()); leer();
  };
  // la escena está clavada a la ventana: entre una sección y otra se funde, no se arrastra con la página
  const primera = !pista.previousElementSibling?.classList.contains('demo-pista'), ultima = !pista.nextElementSibling?.classList.contains('demo-pista');
  const leer = () => {
    const y = scrollY - cima;
    if (Math.abs(scrollY - yAntes) > innerHeight * 1.2) s = null; // salto del menú o de la portada: se muestra el destino, sin recorrer lo que hay en medio
    yAntes = scrollY;
    crudo = lim(y / alto) * (FIN + INTRO) - INTRO; meta = crudo;
    entra = lim(1 + y / paso); sale = lim((y - alto) / paso);
    const luz = Math.min(primera && !CALMA ? (entra > .005 ? 1 : 0) : suave(.28, .7, entra), ultima ? (sale < 1 ? 1 : 0) : 1 - suave(.06, .72, (scrollY - salida) / (cima + alto + paso - salida))); // se funde a lo largo de todo el paso a la sección siguiente
    // la última escena sube y se apaga con el mismo scroll que trae la tarjeta: un solo movimiento, sin tramo muerto
    const tras = ultima ? Math.max(0, scrollY - lugar(pista, todas.at(-1)) - 4) : 0, baja = 1 - .75 * lim(tras / (paso * 1.1));
    if (ultima) pon(escenario, 'transform', tras ? `translate3d(0,${(-tras * .4).toFixed(1)}px,0)` : 'none');
    pon(escenario, 'opacity', +(luz * baja).toFixed(3)); pon(escenario, 'visibility', luz < .01 ? 'hidden' : 'visible');
    if (s !== null && (entra === 0 || sale === 1) && meta === s) return; // lejos de la vista: nada que pintar
    if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
  };
  function cuadro(t) {
    const dt = Math.min(100, t - (antes || t - 16)); antes = t;
    if (s === null) { s = meta; sc = crudo; }
    // sigue al scroll con velocidad pareja: aunque el gesto sea brusco, cada cambio se ve completo
    const seguir = (v, f) => { const d = f - v, tope = Math.max(.95, Math.abs(d) * 2.4) * dt / 1000; return Math.abs(d) < .0006 ? f : v + lim(d * (1 - Math.exp(-dt / 125)), -tope, tope); };
    sc = seguir(sc, crudo); s = seguir(s, meta);
    pintar();
    if (s !== meta || sc !== crudo) requestAnimationFrame(cuadro); else { corriendo = false; antes = 0; }
  }
  function pintar() {
    escenas.forEach(({ el, a, b }) => {
      const e = a <= 0 ? suave(-.17, .1, s) : suave(a - .03, a + .2, s), f = b >= FIN ? 0 : suave(b - .2, b + .01, s);
      const v = Math.min(e, 1 - f);
      pon(el, 'opacity', +v.toFixed(3)); pon(el, 'visibility', v < .02 ? 'hidden' : 'visible');
      pon(el, 'transform', `translate3d(0,${(((1 - e) - f) * (movil ? 16 : 40)).toFixed(1)}px,0)`);
    });
    let n = 0; pantallas.forEach((im, i) => { if (s >= +im.dataset.s) n = i; });
    if (n !== act) {
      act = n;
      rig.style.setProperty('--sube', pantallas[n].dataset.sube);
      if (vivo) vivo.setAttribute('class', 'vivo ' + (vivo.classList.contains('sel') ? 'sel ' : '') + (base < n ? 'antes' : base > n ? 'luego' : ''));
      pantallas.forEach((im, i) => {
        if (Math.abs(i - n) < 3 && !pista.classList.contains('dormida')) { cargar(im); if (i === n + 1) im.decode?.().catch(() => {}); } // la siguiente se descomprime antes de aparecer
        im.className = i < n ? 'antes' : i > n ? 'luego' : '';
      });
    }
    // cada pantalla empuja a la anterior según el scroll, sin animación aparte
    const llega = pantallas.map((im, i) => i ? suave(+im.dataset.s - .2, +im.dataset.s + .2, s) : 1);
    const mover = (el, i) => {
      const p = llega[i], q = llega[i + 1] ?? 0, oculta = p <= 0 || q >= 1;
      pon(el, 'visibility', oculta ? 'hidden' : 'visible'); if (oculta) return;
      pon(el, 'transform', p === 1 && !q ? 'none' : `translate3d(${((1 - p) * 101 - q * 32).toFixed(2)}%,0,0)`); pon(el, 'opacity', +(1 - q * .7).toFixed(3));
    };
    pantallas.forEach(mover); if (vivo) mover(vivo, base);
    vivo?.paso?.(s);
    rollos.forEach(({ el, a, b, n: i }) => { mover(el, i); pon(el, '--y', lim((sc - a) / (b - a)).toFixed(4)); });
    const vis = (a, b) => Math.min(a < 0 ? 1 : suave(a, a + .15, s), 1 - suave(b - .18, b - .03, s));
    const ver = (el, v) => { pon(el, 'visibility', v < .01 ? 'hidden' : 'visible'); pon(el, 'opacity', +v.toFixed(3)); };
    piezas.forEach(p => {
      const v = p.fuera ? 0 : vis(p.a, p.b) * (pie ? suave(-.04, .16, s) : 1), u = ancho / 100, f = 1 - v, sale = s > (p.a + p.b) / 2;
      ver(p.el, v); if (p.on !== v > .01) p.el.classList.toggle('on', p.on = v > .01);
      if (v < .01) return;
      // profundidad: lo cercano se mueve más que lo lejano, con el scroll y con el puntero
      const fin = Math.min(p.b, FIN), q = lim((s - p.a) / (fin - p.a)), d = p.z * u * (pie ? .3 : 1), k = pie ? p.tilt?.map(n => n * .35) : p.tilt;
      const x = p.x * u * f - px * d * 9, y = (sale ? -40 : p.y) * u * f + (.5 - q) * d * 16 - py * d * 6;
      const g = k ? ` perspective(${(ancho * 3).toFixed(0)}px) rotateX(${(k[0] + (k[2] - k[0]) * q).toFixed(2)}deg) rotateY(${(k[1] + (k[3] - k[1]) * q).toFixed(2)}deg)` : '';
      pon(p.el, 'transform', `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${g} rotate(${(p.giro * (s - p.a) * .5).toFixed(2)}deg) scale(${(1 - .3 * f).toFixed(3)})`);
    });
    if (plato) { // sale de atrás del teléfono con un giro suave; cuando se detiene, se nombran los ingredientes
      const e = suave(1.48, 1.72, sc), sale = suave(1.07, 1.34, sc), tras = ancho / 2 - plato.offsetLeft - plato.offsetWidth / 2;
      pon(plato, '--g', `${(-60 * (1 - suave(1.07, 1.6, sc))).toFixed(1)}deg`); pon(plato, '--e', e.toFixed(3));
      pon(plato, 'translate', `${(tras * (1 - sale)).toFixed(1)}px 0`); pon(plato, 'scale', (.8 + .2 * sale).toFixed(3));
      if (sc < 1.5 && +plato.style.opacity) pon(plato, 'opacity', 1); // nace escondido, no se desvanece
    }
    toques.forEach(({ el, t }) => { const o = lim((s - t + .13) / .13); ver(el, o > 0 && s < t ? Math.min(1, o * 4) : 0); pon(el, '--o', o.toFixed(3)); });
    cajas.forEach(c => {
      const v = vis(c.a, c.b);
      ver(c.el, c.fuera ? 0 : v); ver(c.foco, v);
      pon(c.el, '--v', v.toFixed(3));
    });
    marcas.forEach(({ el, v: [a, b] }) => { const v = vis(a, b); ver(el, v); if (el._ya !== v > .01) el.classList.toggle('ya', el._ya = v > .01); });
    // el teléfono solo se mueve al presentar la sección; después queda fijo y de frente
    const q = 1 - (pie ? suave(-.5, -.04, s) : suave(0, 1, entra)), z = 1 - (pie ? 1 - zPortada : .1) * q, alCentro = pie ? q * (anchoV / 2 - izq) : 0;
    // de pie el teléfono asoma abajo durante la portada y sube a su lugar cuando el nombre se va
    const baja = pie ? `${(q * bajaPortada + (1 - entra) * 24).toFixed(1)}px` : `${(q * 4).toFixed(2)}%`;
    if (primera) pon(tel, 'opacity', entra < .79 && centro && PUENTE.de && !CALMA ? 0 : 1); // hasta el relevo solo se ve el teléfono de la portada
    pon(tel, 'transform', primera && entra < 1 && centro && PUENTE.de && !CALMA ? PUENTE.css(entra, centro.x, centro.y, centro.w) : `translate3d(${alCentro.toFixed(1)}px,${baja},0) scale(${z.toFixed(3)}) rotateY(${(q * (pie ? 9 : 18) * lado).toFixed(2)}deg) rotateX(${(q * (pie ? 7 : 10)).toFixed(2)}deg) rotateZ(${(-q * 2 * lado).toFixed(2)}deg)`);
    if (nombre && pie) { // portada: primero el ícono, luego el nombre; se van hacia arriba antes de que suba el teléfono
      const va = suave(-.52, -.3, s), v = 1 - va;
      pon(nombre, 'opacity', +v.toFixed(3)); pon(nombre, 'visibility', v < .01 ? 'hidden' : 'visible');
      pon(nombre, 'transform', `translate3d(0,${(-va * 18).toFixed(2)}vh,0) scale(${(1 - va * .18).toFixed(3)})`);
      const u = suave(.34, .86, entra); pon(ju, 'opacity', +u.toFixed(3)); pon(ju, 'translate', `0 ${((1 - u) * 30).toFixed(1)}px`); // sube con el scroll
    } else if (nombre) {
      pon(ju, 'opacity', 1); pon(ju, 'translate', 'none');
      const v = suave(.35, .8, entra) * (1 - suave(-.3, -.07, s));
      pon(nombre, 'opacity', +v.toFixed(3)); pon(nombre, 'visibility', v < .01 ? 'hidden' : 'visible');
      const viaje = (1 - entra) * .5 - (entra === 1 ? (s + INTRO) / INTRO * .5 : 0);
      pon(nombre, 'transform', `translate3d(0,calc(${movil ? 0 : -50}% + ${(viaje * (movil ? 50 : 150)).toFixed(1)}px),0)`);
    }
    riel.forEach((r, i) => { const e = escenas[i], a = Math.max(e.a, 0); pon(r, '--l', lim((s - a) / (e.b - a)).toFixed(3)); });
    pon(barraRiel, 'opacity', +suave(-.1, .04, s).toFixed(3));
  }
  // las escenas se ocultan al pasar: el texto completo queda aparte para lectores de pantalla y buscadores
  const texto = document.createElement('div'); texto.className = 'oculto'; texto.innerHTML = escenas.map(e => e.el.innerHTML).join(''); texto.querySelectorAll('.cinta').forEach(e => e.remove()); texto.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  escenario.setAttribute('aria-hidden', 'true'); pista.prepend(texto);
  // cada recorrido despierta cuando se acerca y se apaga al quedar lejos: así Safari no carga con todas las pantallas a la vez
  const traer = () => [...pantallas, ...$('.rollo img')].forEach(im => { cargar(im); });
  new IntersectionObserver((es, o) => { if (es.some(v => v.isIntersecting)) { o.disconnect(); pista.querySelectorAll('img[loading]').forEach(i => { i.loading = 'eager'; }); traer(); } }, { rootMargin: '150% 0px' }).observe(pista);
  new IntersectionObserver(es => { const v = es.at(-1); if (v.isIntersecting && pista.classList.contains('dormida')) { pista.classList.remove('dormida'); acomodar(); leer(); } else if (!v.isIntersecting) pista.classList.add('dormida'); }, { rootMargin: '70% 0px' }).observe(pista);
  new ResizeObserver(() => { cima = pista.offsetTop; }).observe(document.body);
  addEventListener('scroll', leer, { passive: true });
  document.fonts?.ready.then(medir); addEventListener('load', medir); addEventListener('remedir', medir); // letras e imágenes cambian los altos de la columna
  // en el iPhone la barra de Safari cambia el alto en pleno scroll: eso no obliga a medir todo otra vez
  addEventListener('resize', () => { if (pie && innerWidth === anchoV && Math.abs(innerHeight - altoV) < 170) leer(); else medir(); });
  if (matchMedia('(hover:hover) and (min-width:961px)').matches) pista.addEventListener('pointermove', e => {
    px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5;
    if (!corriendo && s !== null) { corriendo = true; requestAnimationFrame(cuadro); }
  }, { passive: true });
  medir();
});

/* ---------- el descanso corre mientras se ve ---------- */
(() => {
  const c = document.querySelector('.p-cuenta'); if (!c) return;
  const b = c.querySelector('b'), aro = c.querySelector('.corre'); let q = 82;
  setInterval(() => { if (!c.classList.contains('on')) { if (q === 82) return; q = 82; } else if (q > 0) q--; b.textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; aro.style.strokeDashoffset = 100 - q / 82 * 100; }, 1000);
})();

/* ---------- barra fija del celular: aparece después de la oferta ---------- */
(() => {
  const barra = document.getElementById('barra'), oferta = document.getElementById('reserva'), resto = document.querySelector('.faq'), pie = document.querySelector('.pie'), demo = document.documentElement.classList.contains('demo');
  const ver = () => {
    const r = oferta.getBoundingClientRect();
    barra.classList.toggle('ver', (demo ? resto.getBoundingClientRect().top < innerHeight * .3 : scrollY > innerHeight * .6) && (r.top > innerHeight * .75 || r.bottom < 0) && pie.getBoundingClientRect().top > innerHeight);
  };
  addEventListener('scroll', ver, { passive: true }); ver();
})();

/* ---------- miembro fundador: la luz recorre el titanio al llegar y sigue al puntero ---------- */
(() => {
  const sec = document.getElementById('reserva'), t = sec.querySelector('.ficha'); if (CALMA) return;
  let ve = false, id = 0, l = 130, px = 0;
  const paso = () => {
    const u = Math.max(-1, Math.min(1, sec.getBoundingClientRect().top / innerHeight)), m = 44 + u * 80 + px * 16; // 1: entra; 0: encuadrada; -1: se va
    l += (m - l) * .08; t.style.setProperty('--l', l.toFixed(1) + '%');
    id = ve && Math.abs(m - l) > .1 ? requestAnimationFrame(paso) : 0;
  };
  const anda = () => { if (ve && !id) id = requestAnimationFrame(paso); };
  new IntersectionObserver(v => { ve = v.at(-1).isIntersecting; anda(); }, { rootMargin: '10%' }).observe(sec);
  addEventListener('scroll', anda, { passive: true });
  if (matchMedia('(hover:hover)').matches) sec.addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; anda(); });
})();

/* ---------- un día con la app: línea de tiempo con horas; avanza sola, y se toca una hora o se desliza ---------- */
(() => {
  const sec = document.querySelector('.dia'), reloj = sec.querySelector('.reloj'), arco = sec.querySelector('.cierre-dia'), hora = sec.querySelector('.hora'), ampm = sec.querySelector('.reloj em');
  const li = [...sec.querySelectorAll('li')], capas = ['.gente img', '.mano:not(.dos) img'].map(q => [...sec.querySelectorAll(q)]), linea = sec.querySelector('.horas'), bot = [...linea.querySelectorAll('[role=tab]')], flechas = [...sec.querySelectorAll('.paso')];
  const H = li.map(l => +l.dataset.h), ULT = li.length - 1, CADA = 5200;
  const texto = v => { const m = Math.round((v % 1) * 60); return [`${(Math.floor(v) + 11) % 12 + 1}:${String(m).padStart(2, '0')}`, v % 24 < 12 ? 'a. m.' : 'p. m.']; };
  let act = -1, u = 0, viaje = false, cuadro = 0, turno = 0, viva = false, x0 = null;
  // u: 0 = primer momento, 6 = último; entre dos momentos la hora avanza de corrido
  const pinta = v => {
    u = v; const i = Math.min(ULT - 1, Math.floor(v)), h = Math.round((H[i] + (H[i + 1] - H[i]) * (v - i)) * 12) / 12, n = Math.round(v), [a, b] = texto(h);
    arco.style.strokeDasharray = `${h / .24} 100`; hora.textContent = a; ampm.textContent = b; linea.style.setProperty('--f', (v / ULT).toFixed(4));
    if (!viaje) cambia(n);
  };
  // la escena cambia apenas se elige la hora y el reloj la acompaña; la pantalla anterior queda debajo mientras aparece la nueva
  const cambia = n => {
    if (n === act) return;
    const era = act; act = n; reloj.classList.toggle('doble', n === 1);
    [li, ...capas].forEach(c => c.forEach((e, k) => { e.classList.toggle('on', k === n); e.classList.toggle('era', k === era); }));
    bot.forEach((e, k) => { e.setAttribute('aria-selected', k === n); e.tabIndex = k === n ? 0 : -1; });
  };
  const ir = n => {
    n = Math.min(ULT, Math.max(0, n)); cancelAnimationFrame(cuadro); if (CALMA) return pinta(n);
    const de = u, t0 = performance.now(); viaje = true; cambia(n);
    const paso = t => { const p = Math.min(1, Math.max(0, (t - t0) / 900)); pinta(de + (n - de) * p * p * (3 - 2 * p)); if (p < 1) cuadro = requestAnimationFrame(paso); else viaje = false; };
    cuadro = requestAnimationFrame(paso);
  };
  // avanza sola y vuelve a empezar; al elegir una hora, la espera es más larga para que se lea
  let mio = false; // desde el primer toque manda la persona
  const marcha = ms => { clearTimeout(turno); if (viva && !mio) turno = setTimeout(() => { if (!document.hidden) ir(act === ULT ? 0 : act + 1); marcha(CADA); }, ms); };
  const suelta = () => { mio = true; clearTimeout(turno); };
  ['pointerdown', 'focusin', 'keydown'].forEach(e => sec.addEventListener(e, suelta, { passive: true }));
  const elige = n => { suelta(); ir(n); };
  bot.forEach((b, n) => b.addEventListener('click', () => elige(n)));
  flechas.forEach(b => b.addEventListener('click', () => { sec.classList.add('tocado'); elige((act + +b.dataset.d + li.length) % li.length); }));
  // la línea también se arrastra: la hora sigue al dedo y al soltar queda en la más cercana
  let agarre = null, arrastra = false;
  const lugarEn = x => { const r = linea.getBoundingClientRect(), a = r.width / 14; return Math.min(ULT, Math.max(0, (x - r.left - a) / (r.width - 2 * a) * ULT)); };
  // solo de lado: si el dedo empieza aquí y va hacia arriba o abajo, la página avanza como en cualquier otro lugar
  let alto0 = 0; linea.addEventListener('pointerdown', e => { if (e.button) return; agarre = e.clientX; alto0 = e.clientY; arrastra = false; });
  linea.addEventListener('pointermove', e => {
    if (agarre === null) return;
    if (!arrastra) { if (Math.abs(e.clientX - agarre) < 6 || Math.abs(e.clientX - agarre) < Math.abs(e.clientY - alto0) * 1.3) return; arrastra = true; viaje = false; linea.setPointerCapture(e.pointerId); cancelAnimationFrame(cuadro); clearTimeout(turno); sec.classList.add('tocado'); }
    pinta(lugarEn(e.clientX));
  });
  ['pointerup', 'pointercancel'].forEach(n => linea.addEventListener(n, () => { if (arrastra) elige(Math.round(u)); agarre = null; }));
  linea.addEventListener('click', e => { if (arrastra) { e.stopImmediatePropagation(); arrastra = false; } else sec.classList.add('tocado'); }, true);
  linea.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = Math.min(ULT, Math.max(0, act + d)); elige(n); bot[n].focus(); } });
  sec.addEventListener('touchstart', e => { x0 = linea.contains(e.target) ? null : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  sec.addEventListener('touchend', e => { if (!x0) return; const c = e.changedTouches[0], dx = c.clientX - x0[0]; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(c.clientY - x0[1]) * 1.4) elige(act + (dx < 0 ? 1 : -1)); }, { passive: true });
  pinta(0);
  // las fotos de Aprende y del día se bajan y se preparan antes de llegar: ningún cambio espera una imagen
  const trae = L => L.forEach(e => { e.loading = 'eager'; e.decode?.().catch(() => {}); });
  const cerca = (el, m, L) => { const o = new IntersectionObserver(v => { if (v.at(-1).isIntersecting) { o.disconnect(); trae(L); } }, { rootMargin: m }); o.observe(el); };
  cerca(document.querySelector('.aula'), '300% 0px', document.querySelectorAll('.aula-v img')); cerca(sec, '200% 0px', sec.querySelectorAll('.reloj img'));
  new IntersectionObserver(v => { viva = v[0].isIntersecting; marcha(CADA); }, { threshold: .5 }).observe(reloj);
})();

/* ---------- sobre la reserva blanca, la barra de arriba termina en un borde limpio ---------- */
(() => {
  const o = document.getElementById('reserva'), cab = document.querySelector('.cab');
  const ver = () => { const r = o.getBoundingClientRect(), pie = cab.getBoundingClientRect().bottom; cab.classList.toggle('corta', r.top < pie + 44 && r.bottom > pie + 40); };
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver); ver();
})();
/* ---------- lista de espera: nombre y correo; el país lo pone el servidor según la conexión. Se guarda en Supabase (tabla leads) por /api/subscribe, igual que la del curso ---------- */
(() => {
  const D = document.getElementById('lista'), form = D.querySelector('form'), fin = D.querySelector('.li-fin'), err = D.querySelector('.li-e'), b = form.querySelector('.btn'), dice = b.querySelector('span');
  const abre = () => { if (D.open) return; form.hidden = false; fin.hidden = true; err.hidden = true; D.showModal(); document.documentElement.classList.add('con-lista'); window.kinesisEvento?.('lista_abre'); };
  document.querySelectorAll('[data-lista]').forEach(x => x.addEventListener('click', abre));
  D.addEventListener('close', () => { document.documentElement.classList.remove('con-lista'); acomoda(); });
  // con el teclado abierto, el formulario sube y se compacta para caber en lo que queda a la vista.
  // (en iPhone, ese alto ya descuenta la barra con la dirección que flota sobre el teclado)
  const V = window.visualViewport; let alto = 0, ancho = 0;
  function acomoda() {
    if (!V || V.scale > 1.05) return;
    if (ancho !== innerWidth) { ancho = innerWidth; alto = 0; }
    alto = Math.max(alto, V.height);
    const escribe = D.open && !form.hidden && matchMedia('(pointer:coarse)').matches && V.height < alto * .8;
    D.classList.toggle('escribe', escribe);
    if (!escribe) { D.style.removeProperty('--arriba'); D.style.removeProperty('--libre'); return; }
    D.style.setProperty('--arriba', Math.round(V.offsetTop + 8) + 'px'); D.style.setProperty('--libre', Math.round(V.height - 14) + 'px');
    const c = document.activeElement; if (c?.matches?.('#lista .li-c input')) c.closest('.li-c').scrollIntoView({ block: 'nearest' });
  }
  acomoda(); V?.addEventListener('resize', acomoda); V?.addEventListener('scroll', acomoda); D.addEventListener('focusin', acomoda);
  D.addEventListener('click', e => { if (e.target === D || e.target.closest('.li-x,.li-cierra')) D.close(); });
  const marca = (el, mal) => { el.setAttribute('aria-invalid', mal); el.closest('label').classList.toggle('mal', mal); };
  form.addEventListener('input', e => marca(e.target, false));
  const guardado = (k, s = localStorage) => { try { return JSON.parse(s.getItem(k) || '{}') || {}; } catch { return {}; } }, id = k => { try { return localStorage.getItem(k); } catch { return null; } };
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const f = form.elements, nombre = f.nombre.value.trim(), correo = f.correo.value.trim().toLowerCase(), falta = [];
    for (const [el, bien, que] of [[f.nombre, nombre, 'tu nombre'], [f.correo, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo), 'un correo válido'], [f.acepto, f.acepto.checked, 'aceptar la política de privacidad']]) { marca(el, !bien); if (!bien) falta.push(que); }
    const avisa = t => { err.textContent = t; err.hidden = false; };
    if (falta.length) { avisa(falta.length === 1 && /^[^\s@]+@[^\s@.]+$/.test(correo) ? 'Al correo le falta el punto. Ejemplo: nombre@gmail.com' : 'Falta ' + falta.join(', ').replace(/, ([^,]*)$/, ' y $1') + '.'); form.querySelector('[aria-invalid=true]').focus(); return; }
    b.disabled = true; dice.textContent = 'Enviando…';
    const q = new URLSearchParams(location.search), u = guardado('_utm', sessionStorage), p = guardado('_utm_first'), datos = {
      name: nombre, email: correo, empresa: f.empresa.value, source: 'Lista de espera Kinesis', survey: { producto: 'kinesis', consentimiento: true, pagina: location.pathname, fecha: new Date().toISOString() },
      anonymous_id: id('_aid'), session_id: id('_sid')
    };
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) { datos[k] = q.get(k) || u[k] || null; datos['first_touch_' + k] = p[k] || datos[k]; }
    try {
      // en la computadora de prueba no se guarda nada
      const r = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? { ok: true, status: 200 } : await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
      if (r.status === 409) { avisa('Ese correo ya está en la lista. No necesitas inscribirte otra vez.'); marca(f.correo, true); f.correo.focus(); }
      else if (r.status === 429) avisa('Recibimos varios intentos seguidos. Espera unos minutos y prueba otra vez.');
      else if (!r.ok) throw 0;
      else {
        // con la confirmación encendida (pendiente), el cupo se asigna al abrir el enlace del correo; si no, por orden de inscripción
        const { pendiente, enviado, cupo } = r.json ? await r.json().catch(() => ({})) : { cupo: !/[?&]lleno/.test(location.search), pendiente: /[?&]confirma/.test(location.search), enviado: !/[?&]sincorreo/.test(location.search) }, cerrada = document.documentElement.classList.contains('cerrada');
        window.kinesisEvento?.('lista_espera', pendiente ? (enviado ? 'falta confirmar' : 'correo no enviado') : cupo === true ? 'cupo' : cupo === false ? 'espera' : 'sin confirmar');
        const [t, a, z] = pendiente && enviado ? ['Recibimos tus datos.\nFalta un paso', 'Revisa tu correo: te enviamos un enlace a', (cerrada ? 'para confirmar tu registro.' : 'para reservar tu cupo.') + ' Si no lo ves, busca en spam o promociones.']
          : pendiente ? ['Todavía falta confirmar', 'Guardamos tu registro, pero no pudimos enviar el enlace a', 'en este momento. Inscríbete otra vez en unos minutos para recibirlo.']
          : cerrada ? ['Estás en lista de espera', 'Te escribiremos a', 'cuando salga la app.']
          : cupo === true ? ['Tu cupo está reservado', 'El 1 de febrero te escribiremos a', 'para que empieces tu mes gratis y entres al grupo de WhatsApp.']
          : cupo === false ? ['Estás en lista de espera', 'Los 100 cupos ya se llenaron. Te escribiremos a', 'si se libera uno y cuando salga la app.']
          : ['Ya estás en la lista', 'Te escribiremos a', 'para confirmarte si alcanzaste uno de los 100 cupos.'];
        fin.querySelector('h2').textContent = t; D.querySelector('.li-a').textContent = a; D.querySelector('.li-d').textContent = z;
        D.querySelector('.li-mail').textContent = correo; form.hidden = true; fin.hidden = false; fin.querySelector('h2').focus(); }
    } catch { avisa('No pudimos guardar tus datos. Revisa tu conexión e inténtalo otra vez.'); }
    b.disabled = false; dice.textContent = document.documentElement.classList.contains('cerrada') ? 'Unirme a la lista' : 'Reservar mi cupo';
  });
})();
/* ---------- cuenta regresiva: fecha fija, igual para todos ---------- */
(() => {
  const fin = Date.parse(OFERTA.cierra), raiz = document.documentElement, partes = ['d', 'h', 'm', 's'].map(k => document.querySelectorAll(`.cuenta [data-t="${k}"]`));
  let reloj;
  const marca = () => {
    const q = Math.ceil((fin - Date.now()) / 1000);
    if (q <= 0) { // al terminar no queda ninguna promesa vencida en pantalla
      clearInterval(reloj); raiz.classList.remove('preventa'); raiz.classList.add('cerrada'); document.getElementById('t-of').textContent = 'Kinesis sale el 1 de febrero';
      // la lista sigue abierta, pero ya no ofrece cupo
      const pon = (q, t) => { const e = document.querySelector(q); if (e) e.innerHTML = t; };
      pon('.ficha .pr-m', '<b>Lista</b><span>de espera</span>'); pon('.ficha ol', ''); pon('#comprar span', 'Avísenme'); pon('.ficha .fi-a', 'Los cupos de fundador ya cerraron. Te escribimos cuando salga la app.');
      pon('#t-lista', 'Únete a la lista de espera'); pon('#lista form .li-p', 'Los cupos de fundador ya cerraron. Te escribimos cuando salga la app.'); pon('#lista form .btn span', 'Unirme a la lista');
      dispatchEvent(new Event('remedir')); dispatchEvent(new Event('resize')); return;
    }
    [q / 86400, q / 3600 % 24, q / 60 % 60, q % 60].forEach((v, i) => { const t = String(Math.floor(v)).padStart(2, '0'); partes[i].forEach(e => { if (e.textContent !== t) e.textContent = t; }); });
  };
  reloj = setInterval(marca, 1000); marca();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) marca(); });
})();
/* ---------- flecha fija: siempre invita a la siguiente pieza ---------- */
(() => {
  const f = document.getElementById('sigue'), barra = document.getElementById('barra'), resto = document.querySelector('.resto'), fondo = document.querySelector('.base');
  const pistas = [...document.querySelectorAll('.demo-pista')], bloques = [...document.querySelectorAll('.aula,.dia,.oferta,.faq')];
  const arriba = el => el.getBoundingClientRect().top + scrollY;
  const paradas = () => {
    return [...[1, 2, 3, 4, 5].map(i => finHero() / 5 * i), ...pistas.flatMap(p => [arriba(p), ...p.dataset.paradas.split(',').map(Number).filter(x => x > 0).map(x => lugar(p, x))]),
      ...bloques.map(b => arriba(b) - (parseFloat(getComputedStyle(b).scrollMarginTop) || 0))].sort((a, b) => a - b);
  };
  f.addEventListener('click', e => {
    e.preventDefault();
    const y = paradas().find(p => p > scrollY + 30);
    scrollTo({ top: y ?? document.documentElement.scrollHeight, behavior: document.documentElement.classList.contains('calma') ? 'auto' : 'smooth' });
  });
  // en las secciones de lectura solo aparece al detenerse y si hay lugar: nunca encima de un texto o una caja
  const cosas = [...resto.querySelectorAll('h2,h3,p,ul,.cinta,dl,button,a,summary,.pasev,.reloj,.ficha')], oferta = document.querySelector('.oferta');
  const libre = () => { const s = f.getBoundingClientRect(); return !cosas.some(e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > s.top - 6 && r.top < s.bottom + 6 && r.right > s.left && r.left < s.right; }); };
  const ver = quieta => {
    const lee = resto.getBoundingClientRect().top < innerHeight * .5, o = oferta.getBoundingClientRect(), y = innerHeight - 24;
    f.classList.toggle('sobre', barra.classList.contains('ver')); 
    f.classList.toggle('fuera', fondo.getBoundingClientRect().top < innerHeight - 70 || (lee && (quieta !== true || !libre())));
  };
  let fin; addEventListener('scroll', () => { ver(); clearTimeout(fin); fin = setTimeout(ver, 180, true); }, { passive: true }); addEventListener('resize', () => ver(true)); ver(true);
})();

/* ---------- lo que se repite sin fin se detiene fuera de pantalla: menos batería y menos calor en el teléfono ---------- */
if ('IntersectionObserver' in window) {
  const ojo = new IntersectionObserver(v => v.forEach(e => e.target.classList.toggle('quieto', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('.marcas').forEach(e => ojo.observe(e));
  // el hero se queda quieto apenas empieza el scroll: así todo el esfuerzo va al cambio de sección
  const hero = document.querySelectorAll('.portada .flexi, .abanico'); let q = null;
  const calla = () => { const n = scrollY > finHero() + 8; if (n !== q) { q = n; hero.forEach(e => e.classList.toggle('quieto', n)); } };
  addEventListener('scroll', calla, { passive: true }); calla();
}
/* ---------- frenos: cada gesto avanza una pantalla y se detiene encuadrada, de la portada al pie.
   Con el dedo, la rueda, el trackpad o el teclado frena siempre este paso: el freno del navegador (scroll-snap) se saltaba pantallas en Safari ---------- */
(() => {
  // con el celular acostado las secciones de abajo no caben en una pantalla: ahí se desliza libre
  const raiz = document.documentElement, baja = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)'), dia = document.querySelector('.aula'), of = document.querySelector('.faq'), rec = document.getElementById('entrenamiento');
  const cabeza = () => (parseFloat(getComputedStyle(of).scrollMarginTop) || 0) + 2;
  const ver = () => raiz.classList.toggle('imantada', scrollY >= rec.offsetTop - 2 && (destino === null || (!porDedo && destino >= rec.offsetTop - 2)) && (!baja.matches || dia.getBoundingClientRect().top > 60) && of.getBoundingClientRect().top > cabeza());
  let rigor = 54, freno = 14.7, destino = null, meta = null, pos = 0, vel = 0, reloj = 0, porDedo = false, iba = null;
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver); ver();
  // de pie: si caben, las condiciones van bajo el botón; en pantallas bajas cierran la segunda pantalla
  // lo que mide más que la ventana lleva otra parada al final, para que nada quede sin ver
  const bloques = [...document.querySelectorAll('.aula,.dia,.oferta,.of-2,.faq,.base')];
  const puntos = () => {
    // el alto que las secciones reservan para las barras del navegador no es contenido: no lleva otra parada
    const barras = Math.min(84, parseFloat(getComputedStyle(raiz).getPropertyValue('--dif')) || 0);
    const total = document.documentElement.scrollHeight, P = [0, ...[...document.querySelectorAll('.medicos')].map(e => e.offsetTop), ...[...document.querySelectorAll('.iman')].map(e => e.parentElement.offsetTop + e.offsetTop)];
    const B = bloques.filter(b => getComputedStyle(b).scrollSnapAlign !== 'none').map(b => ({ b, y: b.getBoundingClientRect().top + scrollY, m: parseFloat(getComputedStyle(b).scrollMarginTop) || 0 }));
    B.forEach(({ b, y, m }, i) => {
      const ve = innerHeight - m, sobra = (B[i + 1]?.y ?? total) - y - ve, a = y - m; P.push(a);
      if (b.matches('.oferta')) { const f = b.querySelector('.ficha'), falta = (() => { let t = f.offsetHeight + 8 - ve; for (let e = f; e && e !== b; e = e.offsetParent) t += e.offsetTop; return t; })(); if (falta > 8 && falta < ve) P.push(a + falta); return; } // la caja de fundadores: solo si no entra completa
      if (sobra > 40 + barras) for (let k = 1, n = Math.ceil(sobra / (ve * .8)); k <= n; k++) P.push(a + sobra * k / n);
    });
    return P.map(p => Math.round(Math.min(p, total - innerHeight))).sort((a, b) => a - b);
  };
  // el avance es un resorte: arranca y frena suave, y si llega otro gesto sigue desde donde va
  const parar = () => { iba = destino; destino = null; meta = null; };
  const rodar = t => {
    if (destino === null) return;
    let dt = Math.min(.05, (t - reloj) / 1000 || .016); reloj = t;
    for (; dt > 0; dt -= .004) { const h = Math.min(dt, .004); vel += (rigor * (destino - pos) - freno * vel) * h; pos += vel * h; }
    if (Math.abs(destino - pos) < .5 && Math.abs(vel) < 12) { scrollTo({ top: destino, behavior: 'instant' }); destino = null; porDedo = false; ver(); return; }
    scrollTo({ top: pos, behavior: 'instant' }); requestAnimationFrame(rodar);
  };
  // de la portada a la primera pantalla de Entrenamiento, y entre Aprende, Un día y fundadores, el cambio es más grande: va más despacio
  const largo = v0 => { const m = Math.max(scrollY, destino), uno = document.querySelectorAll('#entrenamiento .iman')[1], s = !v0 && (m <= rec.offsetTop + (uno?.offsetTop || 0) + 4 || m >= dia.offsetTop - 140); rigor = s ? 32 : 54; freno = s ? 11.1 : 14.7; };
  // con «reducir movimiento» nada viaja, pero una pantalla se funde con la otra en vez de cortar
  const funde = y => {
    const salta = () => { scrollTo({ top: y, behavior: 'instant' }); if (destino === y) destino = null; ver(); };
    const de = q => [...document.querySelectorAll('.demo-pista')].findIndex(s => { const r = s.getBoundingClientRect(), a = r.top + scrollY; return q >= a - 4 && q < a + r.height - innerHeight + 4; }), s = de(y);
    if (Math.abs(y - scrollY) < 2 || (s >= 0 && s === de(scrollY) && y > finHero() + 1)) return salta(); destino = y; // dentro de una sección las pantallas ya se relevan solas
    document.documentElement.classList.toggle('de-pestana', y <= finHero() + 1 && scrollY <= finHero() + 1);
    if (document.startViewTransition) { const t = document.startViewTransition(salta); t.ready.catch(() => {}); t.finished.catch(() => {}); return; }
    salta(); document.querySelector('main').animate({ opacity: [0, 1] }, { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' });
  };
  const ir = (y, v0 = 0) => { meta = null; if (CALMA) { funde(y); return; } const quieto = destino === null; destino = y; largo(v0); ver(); if (quieto) { pos = scrollY; vel = v0; reloj = performance.now(); requestAnimationFrame(rodar); } };
  ['touchstart', 'mousedown', 'click'].forEach(e => addEventListener(e, parar, { passive: true, capture: true }));
  // portada: un gesto, una pestaña; después de Aprende sigue Entrenamiento
  // si la página todavía se acomoda, el gesto cuenta desde donde iba a quedar: ninguno se pierde
  const avanza = d => {
    const F = finHero(), y = (dedo ? iba : null) ?? destino ?? scrollY; iba = null; porDedo = !!dedo;
    if (y > F + 1) { const T = techo(), fondo = document.documentElement.scrollHeight - innerHeight; if (d > 0 && y >= T - 4) { ir(Math.min(fondo, Math.max(y, scrollY) + innerHeight * .6)); return; } /* pasadas las preguntas ya no hay otra pantalla: sigue hacia el pie, nunca regresa */ ir(d > 0 ? Math.min(T, puntos().find(p => p > y + 4) ?? T) : puntos().filter(p => p < y - 4 && p >= F - 1).pop() ?? F); return; }
    const n = Math.max(0, Math.round(y / F * PORTADA.ult) + d);
    if (n > PORTADA.ult) ir(rec.offsetTop); else if (scrollY <= F + 1 && destino === null && !CALMA) PORTADA.ir(n); else ir(n * F / PORTADA.ult);
  };
  // hasta dónde manda el paso con el dedo: miembro fundador; con el celular acostado, Aprende
  const techo = () => { const e = baja.matches ? dia : of; return Math.min(document.documentElement.scrollHeight - innerHeight, Math.round(e.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0))); };
  let dedo = null;
  addEventListener('touchstart', e => { dedo = e.touches.length > 1 || (visualViewport?.scale || 1) > 1.02 || e.target.closest?.('#menu,#lista') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, mio: null, hecho: false, de: scrollY }; }, { passive: true });
  const mueve = e => {
    if (!dedo || dedo.mio === false) return; if (e.touches.length > 1) { dedo = null; return; }
    const dy = dedo.y - e.touches[0].clientY, dx = dedo.x - e.touches[0].clientX, d = dy > 0 ? 1 : -1, y = scrollY;
    if (dedo.mio === null) {
      if (!dy && !dx) return;
      // el pulgar casi nunca sale derecho: aunque empiece de lado, el gesto es de la página. Si se suelta, el navegador la desliza libre y se corre
      dedo.mio = Math.abs(dx) > Math.abs(dy) * 1.3 ? y <= techo() + 4 : y <= finHero() + 1 ? !(d < 0 && y <= 1) : d < 0 ? y <= techo() + 4 : y < techo() - 4;
      if (!dedo.mio) return;
    }
    if (e.cancelable) e.preventDefault();
    if (!dedo.hecho && y <= finHero() + 1 && Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.3) dedo.hecho = true; // de lado en la portada: lo atiende el teléfono
    if (!dedo.hecho && Math.abs(dy) >= 14 && Math.abs(dy) > Math.abs(dx) * .7) { dedo.hecho = true; avanza(d); }
  };
  // de miembro fundador hacia abajo el scroll es el del navegador
  let puesto = false; const escucha = () => { const z = scrollY <= techo() + 200; if (z !== puesto) { puesto = z; document[z ? 'addEventListener' : 'removeEventListener']('touchmove', mueve, { passive: false }); } };
  addEventListener('scroll', escucha, { passive: true }); escucha();
  // nunca se queda a medias: si el dedo se levanta sin avanzar, o la página se detiene entre dos pantallas, se encuadra
  const encuadra = () => {
    if (dedo || destino !== null) return; const y = scrollY, T = techo(); if (y <= finHero() + 1 || y >= T - 1) return;
    const n = iba ?? [finHero(), ...puntos()].reduce((a, p) => Math.abs(p - y) < Math.abs(a - y) ? p : a); iba = null; if (Math.abs(n - y) > 1) { porDedo = true; ir(n); }
  };
  // al subir desde las preguntas la página frena antes de llegar a la caja: toma la velocidad que trae y se detiene sin pasarse ni retroceder
  let antes = scrollY, cuando = performance.now(), rapidez = 0, para; const tactil = matchMedia('(any-pointer:coarse)');
  ['touchend', 'touchcancel'].forEach(t => addEventListener(t, () => {
    const h = dedo?.hecho, afuera = dedo?.mio === false, de = dedo?.de; dedo = null; const y = scrollY, T = techo();
    if (afuera && destino === null && y < T - 1 && y > finHero() + 1) { porDedo = true; iba = null; ir(y < T - 40 && de < T + 60 ? puntos().filter(p => p < T - 4 && p <= y + 4).pop() ?? T : T, Math.min(0, rapidez)); return; }
    if (!h) encuadra();
  }, { passive: true }));
  addEventListener('scroll', () => {
    const y = scrollY, ya = performance.now(), dt = ya - cuando; if (dt > 0) { const v = (y - antes) / dt * 1000; rapidez = dt > 120 ? 0 : rapidez * .4 + v * .6; } antes = y; cuando = ya;
    if (!tactil.matches) return;
    if (!dedo && destino === null && meta === null && rapidez < -60) { const T = techo(), falta = y - T; if (falta > -innerHeight * .5 && falta <= -rapidez / 7.35 + 2 && falta > -60) { porDedo = true; ir(T, falta > 0 ? Math.max(rapidez, -falta * 7.35) : 0); return; } }
    clearTimeout(para); para = setTimeout(encuadra, 200);
  }, { passive: true });
  let calma; addEventListener('scroll', () => { clearTimeout(calma); calma = setTimeout(() => { if (dedo || destino !== null || scrollY <= 0 || scrollY > finHero() + 1) return; const y = PORTADA.act * finHero() / PORTADA.ult; if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); }, 220); }, { passive: true });
  let hasta = 0, ultimo = 0, suma = 0, dir = 0, hecho = false, hist = [], crece = 0, piso = 1e9, pide = false, empuje = 0, pisoV = 1e9, rastro = [];
  const paso = d => {
    if ((destino ?? scrollY) <= finHero() + 1) { if (d > 0 || PORTADA.act) { hasta = performance.now() + 640; avanza(d); } return; }
    const y = destino ?? scrollY, P = puntos(), n = d > 0 ? P.find(p => p > y + 4) : P.filter(p => p < y - 4).pop();
    if (n === undefined) return; hasta = performance.now() + 640; ir(n);
  };
  // de miembro fundador hacia abajo se lee corrido. También lo mueve la página, para que al subir se detenga justo en la caja
  const borde = () => Math.min(document.documentElement.scrollHeight - innerHeight, Math.round(of.getBoundingClientRect().top + scrollY - cabeza() + 2));
  const libre = d => { const y = destino ?? meta ?? scrollY, o = borde(); return d > 0 ? y >= o - 2 : y > o + 4; };
  let lugarL = 0, relojL = 0, modo = null;
  const correr = t => {
    if (meta === null) return; const dt = Math.min(.05, (t - relojL) / 1000 || .016); relojL = t; lugarL += (meta - lugarL) * (1 - Math.exp(-dt * 20));
    if (Math.abs(meta - lugarL) < .5) { scrollTo({ top: meta, behavior: 'instant' }); meta = null; return; }
    scrollTo({ top: lugarL, behavior: 'instant' }); requestAnimationFrame(correr);
  };
  const leer = delta => {
    const o = borde(), y = destino ?? meta ?? scrollY, n = Math.max(o, Math.min(document.documentElement.scrollHeight - innerHeight, y + delta));
    destino = null; ver(); if (CALMA) { scrollTo({ top: n, behavior: 'instant' }); return; }
    const quieto = meta === null; meta = n; if (quieto) { lugarL = scrollY; relojL = performance.now(); requestAnimationFrame(correr); }
  };
  addEventListener('wheel', e => {
    if (e.ctrlKey || document.getElementById('lista').open || e.target.closest?.('#menu')) return; if (!e.deltaY && !e.deltaX) { e.preventDefault(); return; } // Safari decide con el primer aviso del gesto, aunque venga en cero
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const t = e.timeStamp || performance.now(), v = Math.abs(e.deltaY) * (e.deltaMode ? 30 : 1), d = Math.sign(e.deltaY), pausa = t - ultimo, nuevo = pausa > 420 || (pausa > 160 && v >= 50 && v === hist.at(-1)) || (d !== dir && v > 4); ultimo = t; // un tirón de la computadora no parte la inercia en dos gestos; la rueda de un mouse sí cuenta cada giro
    if (d !== dir && !nuevo) return;
    if (nuevo) { hecho = pide = false; rastro = []; suma = crece = 0; hist = []; dir = d; piso = pisoV = 1e9; modo = null; }
    const media = hist.reduce((a, b) => a + b, 0) / (hist.length || 1), igual = v >= 50 && hist.length > 2 && hist.slice(-3).every(x => x === v); hist.push(v); if (hist.length > 6) hist.shift();
    modo ??= libre(d) ? 'lee' : 'paso';
    if (modo === 'lee') { if (libre(d)) { leer(d * v); return; } if (!hecho) { hecho = true; hasta = t + 200; } } // llegó a la caja: aquí se detiene
    if (hecho) { // la inercia del trackpad no cuenta como otro gesto: hace falta un impulso claro, o la rueda de un mouse que sigue girando
      // los avisos llegan a ráfagas: cuenta como impulso solo si suben a la vez la velocidad (en los últimos 110 ms) y el tamaño de cada aviso
      rastro.push([t, v]); while (rastro.length > 2 && t - rastro[0][0] > 110) rastro.shift();
      const largoR = t - rastro[0][0]; if (largoR < 30) return; const ritmo = rastro.slice(1).reduce((a, x) => a + x[1], 0) / (largoR / 17); if (t < empuje) { piso = ritmo; pisoV = v; crece = 0; return; } // todavía es el arranque del mismo gesto
      piso = Math.min(piso, ritmo); pisoV = Math.min(pisoV, v); crece = ritmo > Math.min(media * 2.2 + 18, piso * 1.7 + 3) && v > pisoV * 1.7 + 3 ? crece + 1 : 0; // por tiempo: varios avisos juntos no parecen un impulso
      if (crece > (media > 14 ? 3 : 1)) pide = true; // un gesto suave también cuenta, aunque llegue mientras la página se acomoda: avanza apenas termina
      if (t < hasta || !(pide || igual)) return;
      pide = false; hecho = false; rastro = []; suma = crece = 0; piso = pisoV = 1e9; modo = libre(d) ? 'lee' : 'paso'; if (modo === 'lee') { leer(d * v); return; }
    }
    suma += v; if (suma > 24) { hecho = true; empuje = t + 240; paso(d); }
  }, { passive: false });
  addEventListener('keydown', e => {
    if (document.getElementById('lista').open) return;
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input,textarea,select,[role=tablist]') || (e.key === ' ' && e.target.closest('a,button,summary'))) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!d) return;
    if (libre(d)) { parar(); return; }
    e.preventDefault(); paso(d);
  });
})();

/* ---------- al recargar se empieza arriba; al volver con el botón de atrás se regresa a donde se estaba ---------- */
(() => {
  const K = 'kinesis-y', tipo = performance.getEntriesByType?.('navigation')[0]?.type; let y = 0;
  try { y = +sessionStorage.getItem(K) || 0; sessionStorage.removeItem(K); addEventListener('pagehide', () => sessionStorage.setItem(K, Math.round(scrollY))); } catch {}
  if (tipo === 'reload') { if (location.hash) history.replaceState(null, '', location.pathname + location.search); scrollTo({ top: 0, behavior: 'instant' }); }
  else if (tipo === 'back_forward' && y) scrollTo({ top: y, behavior: 'instant' });
})();

/* ---------- kinesis en la barra de arriba: menú de secciones ---------- */
(() => {
  const b = document.getElementById('abre-menu'), m = document.getElementById('menu'), L = [...m.querySelectorAll('a')], blanco = a => document.getElementById(a.hash.slice(1));
  const cerrar = foco => { if (m.hidden) return; m.hidden = true; b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); };
  const abrir = () => {
    // la sección en pantalla; en el resto de la página no se marca ninguna
    const y = innerHeight * .5, hoy = L.filter(a => { const r = blanco(a).getBoundingClientRect(); return r.top < y && r.bottom > y; }).pop();
    L.forEach(a => a === hoy ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    m.hidden = false; b.setAttribute('aria-expanded', 'true');
    m.scrollLeft = hoy ? hoy.offsetLeft - (m.clientWidth - hoy.offsetWidth) / 2 : 0;
  };
  b.addEventListener('click', () => m.hidden ? abrir() : cerrar());
  // salta directo a la sección, sin recorrer todo lo que hay en medio
  L.forEach(a => a.addEventListener('click', e => { e.preventDefault(); a.hash === '#inicio' ? subir() : (cerrar(), llegar(a.hash.slice(1))); }));
  // en Safari de iPhone el freno de secciones y la inercia del dedo pueden devolver la página: se sueltan y se insiste hasta quedar arriba
  const logo = document.querySelector('.a-inicio'); let tope = 0;
  const subir = () => {
    cerrar(); history.replaceState(null, '', location.pathname + location.search); const raiz = document.documentElement, hasta = performance.now() + 450, yo = ++tope;
    raiz.classList.add('al-inicio');
    const fija = () => { if (yo !== tope) return; if (scrollY) scrollTo({ top: 0, behavior: 'instant' }); if (performance.now() < hasta) requestAnimationFrame(fija); else raiz.classList.remove('al-inicio'); };
    fija();
  };
  logo.addEventListener('click', e => { e.preventDefault(); subir(); });
  // si la persona vuelve a deslizar, manda su dedo
  ['touchstart', 'wheel'].forEach(t => addEventListener(t, e => { if (!logo.contains(e.target)) { tope++; document.documentElement.classList.remove('al-inicio'); } }, { passive: true, capture: true }));
  document.addEventListener('pointerdown', e => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', e => {
    if (m.hidden) return;
    if (e.key === 'Escape') cerrar(true);
    const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopImmediatePropagation(); L[(L.indexOf(document.activeElement) + d + L.length) % L.length].focus(); }
  }, true);
  let y0 = 0; addEventListener('scroll', () => { if (m.hidden) y0 = scrollY; else if (Math.abs(scrollY - y0) > 60) cerrar(); }, { passive: true });
})();

/* ---------- revistas: la banda corre cuadro a cuadro; en Safari la animación de CSS se quedaba quieta ---------- */
(() => {
  const c = document.querySelector('.aula .cinta'); if (!c) return;
  const PASO = CALMA ? .03 : .05; // con «reducir movimiento» corre más despacio, pero corre
  const [a, b] = c.children; let x = 0, antes = 0, viva = false;
  const corre = t => {
    if (!viva) return;
    x = (x + Math.min(50, t - (antes || t)) * PASO) % (a.offsetWidth || 1); antes = t;
    a.style.transform = b.style.transform = `translate3d(${-x}px,0,0)`; requestAnimationFrame(corre);
  };
  new IntersectionObserver(v => { const ve = v.at(-1).isIntersecting; if (ve && !viva) { viva = true; antes = 0; requestAnimationFrame(corre); } else if (!ve) viva = false; }, { rootMargin: '80px' }).observe(c);
})();

/* ---------- Aprende, Un día y fundadores: la que sale se queda atrás y se apaga; la que entra sube y se enciende, con el mismo scroll ---------- */
if (!CALMA) (() => {
  const S = ['.aula', '.dia', '.oferta'].map((q, i) => { const el = document.querySelector(q); return { el, hijos: i < 2 ? [...el.children].filter(e => !e.matches('.solo-lector')) : [el.firstElementChild], sale: i < 2, ya: '' }; });
  const lim = x => Math.min(1, Math.max(0, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x); }; let id = 0;
  const pinta = () => {
    id = 0; const L = S.map(s => s.el.getBoundingClientRect());
    S.forEach((s, i) => {
      const m = parseFloat(getComputedStyle(s.el).scrollMarginTop) || 0, V = innerHeight - m, y = L[i].top - m, sobra = Math.max(0, L[i].height - V);
      const e = lim(1 - y / V), q = s.sale ? lim((-y - sobra - 2) / V) : 0, ty = (1 - e) * 90 + q * V * .34, op = suave((e - .12) / .7) * (1 - suave(q / .72)), k = Math.abs(y) < 2 ? '0|1' : ty.toFixed(1) + '|' + op.toFixed(3);
      if (k === s.ya) return; s.ya = k; const [t, o] = k.split('|');
      s.hijos.forEach(h => { h.style.translate = +t ? `0 ${t}px` : ''; h.style.opacity = +o === 1 ? '' : o; });
    });
  };
  const pide = () => { if (!id) id = requestAnimationFrame(pinta); };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); pinta();
})();

/* ---------- un solo botón de reservar a la vez: el de la barra se esconde cuando la página muestra el suyo ---------- */
if ('IntersectionObserver' in window) {
  const cab = document.querySelector('.cab'), a = new Set(), ojo = new IntersectionObserver(v => { v.forEach(e => e.isIntersecting ? a.add(e.target) : a.delete(e.target)); cab.classList.toggle('sin-btn', a.size > 0); }, { rootMargin: '-70px 0px 0px' });
  document.querySelectorAll('#comprar').forEach(b => ojo.observe(b));
}

/* ---------- la barra de arriba no tapa la portada: su fondo aparece al bajar ---------- */
{ const cab = document.querySelector('.cab'), ver = () => cab.classList.toggle('arriba', scrollY < finHero() - 4); ver(); addEventListener('scroll', ver, { passive: true }); }

/* ---------- equipo médico: cambia de persona al tocar un área; si nadie toca, avanza solo ---------- */
(() => {
  const T = [...document.querySelectorAll('.areas button')], F = document.querySelectorAll('.fotos img'), Q = document.querySelectorAll('.quien > div'); if (!T.length) return;
  let act = 0, tocado = document.documentElement.classList.contains('calma'), reloj = 0;
  const ver = n => { act = n; T.forEach((t, i) => { const s = i === n; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; F[i].classList.toggle('on', s); Q[i].classList.toggle('on', s); }); };
  const elige = n => { tocado = true; clearInterval(reloj); ver((n + T.length) % T.length); };
  T.forEach((t, i) => { t.addEventListener('click', () => elige(i)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); elige(act + d); T[act].focus(); } }); });
  ver(0);
  new IntersectionObserver(v => { clearInterval(reloj); if (v.at(-1).isIntersecting && !tocado) reloj = setInterval(() => { if (!document.hidden) ver((act + 1) % T.length); }, 6000); }, { threshold: .5 }).observe(document.querySelector('.persona'));
})();

// al abrir el menú se adelantan las pantallas, por si se salta a una sección lejana
document.getElementById('abre-menu')?.addEventListener('pointerdown', () => document.querySelectorAll('.demo-pista .pant>img[data-src]').forEach(cargar), { once: true });

/* ---------- «Analizando»: la foto y sus cuatro círculos se pintan juntos en un solo lienzo.
   Como piezas aparte, el iPhone las movía por su cuenta y quedaban flotando ---------- */
(() => {
  const dos = document.querySelector('.dos'), ana = dos?.querySelector('.ana'), foto = ana?.querySelector('img'), lienzo = ana?.querySelector('canvas'), x = lienzo?.getContext('2d'); if (!x) return;
  const chico = matchMedia('(max-width:960px)'), sitio = () => chico.matches ? [357, [215.5, 258.5, 301.5, 344.5]] : [342.5, [592, 641, 694, 747]];
  const entre = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a))), suave = t => t * t * (3 - 2 * t); let cuadro = 0, visto = -1, de = '';
  const pinta = p => { // p: por dónde va el ciclo, de 0 a 100
    if (!foto.complete || !foto.naturalWidth) return; const [cx, filas] = sitio(), T = Math.PI * 2;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(foto, 0, 0, 786, 1704); x.scale(2, 2); x.lineCap = x.lineJoin = 'round';
    filas.forEach((y, i) => {
      const a = 45 + i * 9.5, b = a + 8, cierra = suave(entre(p, a, b)), lleno = entre(p, b, b + 1.5), trazo = entre(p, b + .5, b + 3);
      x.save(); x.translate(cx, y); x.globalAlpha = .62 * (1 - entre(p, a, a + 1.5)); x.fillStyle = '#05070b'; x.fillRect(-338, -19, 318, 38); x.globalAlpha = 1;
      x.lineWidth = 2.4; x.strokeStyle = 'rgba(35,211,255,.22)'; x.beginPath(); x.arc(0, 0, 10, 0, T); x.stroke();
      const g = entre(p, 40, b) * T * (i + 1) - T / 4; x.strokeStyle = '#23d3ff'; x.beginPath(); x.arc(0, 0, 10, g, g + T * (.25 + .75 * cierra)); x.stroke();
      if (lleno) { x.globalAlpha = lleno; x.fillStyle = '#23d3ff'; x.beginPath(); x.arc(0, 0, 11.2, 0, T); x.fill(); x.globalAlpha = 1; }
      if (trazo) { x.lineWidth = 2.6; x.strokeStyle = '#000'; x.setLineDash([11 * trazo, 40]); x.beginPath(); x.moveTo(-4.6, .4); x.lineTo(-1.6, 3.4); x.lineTo(4.8, -3); x.stroke(); }
      x.restore();
    });
  };
  const sigue = () => {
    const m = ana.getAnimations?.()[0], t = m?.currentTime, p = t == null ? 100 : Math.max(0, t - 250) % 6400 / 64, q = p < 38 ? 38 : Math.min(p, 90);
    if (q !== visto || de !== foto.currentSrc) { pinta(q); if (foto.complete && foto.naturalWidth) { visto = q; de = foto.currentSrc; } }
    cuadro = dos.classList.contains('toca') ? requestAnimationFrame(sigue) : 0;
  };
  new MutationObserver(() => { if (!cuadro && dos.classList.contains('toca')) sigue(); }).observe(dos, { attributes: true, attributeFilter: ['class'] });
  foto.addEventListener('load', () => { visto = -1; if (!cuadro) sigue(); }); sigue();
})();
