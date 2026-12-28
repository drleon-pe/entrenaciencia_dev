/* con «Reducir movimiento» el recorrido es el mismo, pero sin giros ni nada que se mueva solo */
const CALMA = document.documentElement.classList.contains('calma');
/* celular acostado: usa el diseño de dos columnas */
const ACOSTADO = matchMedia('(max-width:960px) and (max-height:500px) and (orientation:landscape)');
/* celular y tableta de pie: teléfono arriba, texto debajo y una portada por sección */
const DEPIE = () => innerWidth < 961 && !ACOSTADO.matches;

/* ====== DATOS DE LA OFERTA: completar aquí y desaparecen los avisos amarillos ======
   vacío = se ve el placeholder
   Precios normales al salir: US$ 15 al mes o US$ 80 al año (están escritos en index.html, sección #reserva).
   Preventa: un trimestre por US$ 14.99, igual para todos y sin tope, hasta el día del lanzamiento.
   Ese día hay que cerrar la oferta en Hotmart: la página promete que el precio termina ahí. */
const OFERTA = {
  lanzamiento: 'US$ 45',   // lo que costarían 3 meses al precio normal; de ahí baja el número al entrar
  precio: 'US$ 14.99',
  duracion: '3 meses',
  fecha: 'primera semana de febrero de 2027',
  garantia: 'Úsala 14 días. Si no es para ti, te devolvemos el 100%.', // cuenta desde que la persona empieza a usar la app; ver nota de Hotmart (máx. 30 días desde el pago)
  checkout: ''        // enlace de pago de Hotmart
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
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* en el iPhone la ventana crece al encogerse la barra de Safari; la escena mide lo mismo siempre */
const recorrido = p => p.offsetHeight - p.querySelector('.escenario').offsetHeight;
const lugar = (p, x) => p.offsetTop + (x + +p.dataset.intro) / (+p.dataset.fin + +p.dataset.intro) * recorrido(p);

/* lleva al primer paso ya abierto de una sección, no al tramo en que cruza su nombre */
function llegar(id) {
  const p = document.getElementById(id);
  if (!document.documentElement.classList.contains('demo') || !p.dataset.fin) { p.scrollIntoView(); return true; }
  scrollTo(0, lugar(p, p.dataset.paradas.split(',').map(Number).find(x => x > 0)));
  return true;
}

/* ---------- portada: la barra de la app trae cada teléfono al frente ---------- */
(() => {
  const caja = document.querySelector('.abanico'), tels = [...caja.children], tabs = [...document.querySelectorAll('.tabs button')], rasgos = [...document.querySelectorAll('.flexi')], N = tels.length;
  let act = 0, espera = 0, x0 = null; const barraTabs = document.querySelector('.tabs');
  const ir = n => {
    act = (n + N) % N;
    tels.forEach((t, i) => { const d = (i - act + N + 2) % N - 2; t.style.setProperty('--d', d); t.style.setProperty('--a', Math.abs(d)); });
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === act));
    rasgos.forEach((t, i) => t.classList.toggle('on', i === act));
  };
  // la barra trae cada pantalla al frente; tocar una pantalla te lleva a su sección
  const DESTINO = ['entrenamiento', 'nutricion', 'suplementos', 'progreso', 'coach'];
  const elegir = n => { espera = Date.now() + 7000; barraTabs.classList.add('quieta'); ir(n); };
  const tocar = i => { elegir(i); location.hash = DESTINO[i]; llegar(DESTINO[i]); };
  tabs.forEach((t, i) => t.addEventListener('click', () => elegir(i)));
  tels.forEach((t, i) => t.addEventListener('click', () => tocar(i)));
  caja.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  caja.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) elegir(act + (d < 0 ? 1 : -1)); }, { passive: true });
  // cada 2 segundos pasa a la siguiente parte; si eliges una, espera antes de seguir
  setInterval(() => {
    const quieto = Date.now() < espera || !!document.querySelector('.tabs:hover');
    barraTabs.classList.toggle('quieta', quieto);
    if (quieto || document.hidden || scrollY > innerHeight * .6) return;
    ir(act + 1);
  }, 2000);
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
  // el scroll elige pescado y luego carne; también se puede tocar cualquiera de los tres
  svg.paso = s => { const n = s < 2.86 ? -1 : s < 3.22 ? 1 : 0; if (n !== tramo) { tramo = n; elegir(n); } };
  filas.forEach((f, i) => f.addEventListener('click', () => elegir(i)));
  pinta(NADA);
})();

/* ---------- demo guiada por el scroll: cada .demo-pista es un teléfono independiente ---------- */
if (document.documentElement.classList.contains('demo')) document.querySelectorAll('.demo-pista').forEach(pista => {
  const $ = (s, r = pista) => [...r.querySelectorAll(s)];
  const rig = pista.querySelector('.rig'), tel = pista.querySelector('.tel'), campo = pista.querySelector('.campo'), barraRiel = pista.querySelector('.riel');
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
    const [x, y, w, h] = el.dataset.r.split(',').map(Number), [a, b] = tramo(el);
    const foco = document.createElement('i');
    foco.className = 'foco';
    foco.hidden = 'sinMarco' in el.dataset; // la pantalla ya lo resalta: sin doble borde
    foco.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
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
        const sobra = o.pz && vecinos.find(q => !q.pz && q.k.foco.hidden);
        if (sobra) { sobra.k.fuera = true; puestos.splice(puestos.indexOf(sobra), 1); return ubicar(o); }
        o.k.fuera = true; return;
      }
      o.t = t; puestos.push(o); o.k.el.style.top = (o.pz ? t : t + o.h / 2).toFixed(1) + 'px';
      if (!o.pz) o.k.el.classList.toggle('suelta', Math.abs(t - o.y) > o.h * .5);
    };
    lista.forEach(ubicar);
  };
  let antes = 0, listo = true, espera; // las cajas esperan a que la pantalla termine de entrar
  const escenario = pista.querySelector('.escenario'), textos = pista.querySelector('.textos'); let zPortada = 1, bajaPortada = 0;
  let INTRO = .35, pie = false; // tramo inicial en que cruza el nombre; de pie dura más porque es una portada completa
  const nombre = pista.querySelector('.nombre'), marcas = $('.marcas').map(el => ({ el, v: tramo(el) })), toques = $('.toque').map(el => ({ el, t: +el.dataset.t }));
  let entra = 1, sale = 0, px = 0, py = 0;
  const vivo = pista.querySelector('.vivo'), base = vivo && pantallas.findIndex(im => im.compareDocumentPosition(vivo) & 4 && im.nextElementSibling === vivo);
  // rollo: una captura larga que baja dentro del teléfono con el scroll
  const rollos = $('.rollo').map(el => { const [a, b] = tramo(el); return { el, a, b, n: pantallas.indexOf(el.previousElementSibling) }; });
  let crudo = 0, sc = 0; const plato = pista.querySelector('.p-detec');
  let meta = 0, s = null, act = -1, corriendo = false, alto = 1, ancho = 1;

  // el scroll es el del navegador; cada pantalla solo se queda quieta un tramo antes de pasar a la siguiente
  const todas = pista.dataset.paradas.split(',').map(Number); let paradas = todas;
  const reposar = r => {
    let i = paradas.length - 1; while (i >= 0 && paradas[i] > r) i--; if (i < 0 || i === paradas.length - 1) return r;
    const a = paradas[i], b = paradas[i + 1]; return a + (b - a) * suave(.24, .76, (r - a) / (b - a));
  };
  const medir = () => {
    pie = DEPIE(); INTRO = pie ? .8 : .35; pista.dataset.intro = INTRO; paradas = pie ? todas.filter(p => p > 0) : todas;
    alto = recorrido(pista); ancho = rig.offsetWidth; acomodar();
    if (pie && nombre) { // portada: el teléfono entero cabe entre el nombre y la flecha
      const h = tel.offsetHeight, desde = nombre.offsetTop + nombre.offsetHeight + 18, hasta = textos.offsetTop - 38 + parseFloat(getComputedStyle(escenario).getPropertyValue('--pie')) - 60;
      zPortada = Math.min(1.3, (hasta - desde) / h / 1.05); bajaPortada = desde - rig.offsetTop - h / 2 * (1 - zPortada);
    }
    leer();
  };
  const leer = () => {
    const y = scrollY - pista.offsetTop;
    crudo = lim(y / alto) * (FIN + INTRO) - INTRO; meta = reposar(crudo);
    entra = lim(1 + y / innerHeight); sale = lim((y - alto) / innerHeight);
    if (s !== null && (entra === 0 || sale === 1) && meta === s) return; // lejos de la vista: nada que pintar
    if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
  };
  function cuadro(t) {
    const dt = Math.min(100, t - (antes || t - 16)); antes = t;
    if (s === null) { s = meta; sc = crudo; }
    sc += (crudo - sc) * (1 - Math.exp(-dt / 95)); if (Math.abs(crudo - sc) < .0006) sc = crudo;
    s += (meta - s) * (1 - Math.exp(-dt / 95));
    if (Math.abs(meta - s) < .0006) s = meta;
    pintar();
    if (s !== meta || sc !== crudo) requestAnimationFrame(cuadro); else { corriendo = false; antes = 0; }
  }
  function pintar() {
    escenas.forEach(({ el, a, b }) => {
      const e = a < 0 ? suave(-.1, .04, s) : suave(a - .02, a + .13, s), f = b >= FIN ? 0 : suave(b - .13, b - .02, s);
      const v = Math.min(e, 1 - f);
      el.style.opacity = v;
      el.style.transform = `translate3d(0,${(((1 - e) - f) * (innerWidth < 961 ? 16 : 40)).toFixed(1)}px,0)`;
      el.style.visibility = v < .02 ? 'hidden' : 'visible';
    });
    let n = 0; pantallas.forEach((im, i) => { if (s >= +im.dataset.s) n = i; });
    if (n !== act) {
      if (act >= 0) { listo = false; clearTimeout(espera); espera = setTimeout(() => { listo = true; pintar(); }, 430); }
      act = n;
      rig.style.setProperty('--sube', pantallas[n].dataset.sube);
      if (vivo) vivo.setAttribute('class', 'vivo ' + (vivo.classList.contains('sel') ? 'sel ' : '') + (base < n ? 'antes' : base > n ? 'luego' : ''));
      pantallas.forEach((im, i) => {
        if (Math.abs(i - n) < 3 && im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
        im.className = i < n ? 'antes' : i > n ? 'luego' : '';
      });
    }
    vivo?.paso?.(s);
    rollos.forEach(({ el, a, b, n: i }) => { el.className = 'rollo' + (i < n ? ' antes' : i > n ? ' luego' : ''); el.style.setProperty('--y', lim((sc - a) / (b - a)).toFixed(4)); });
    const vis = (a, b) => Math.min(a < 0 ? 1 : suave(a, a + .1, s), 1 - suave(b - .08, b, s));
    const ver = (el, v) => { el.style.visibility = v < .01 ? 'hidden' : 'visible'; el.style.opacity = v; };
    piezas.forEach(p => {
      const v = p.fuera ? 0 : vis(p.a, p.b) * (pie ? suave(-.04, .16, s) : 1), u = ancho / 100, f = 1 - v, sale = s > (p.a + p.b) / 2;
      ver(p.el, v); p.el.classList.toggle('on', v > .01);
      if (v < .01) return;
      // profundidad: lo cercano se mueve más que lo lejano, con el scroll y con el puntero
      const fin = Math.min(p.b, FIN), q = lim((s - p.a) / (fin - p.a)), d = p.z * u * (pie ? .3 : 1), k = pie ? p.tilt?.map(n => n * .35) : p.tilt;
      const x = p.x * u * f - px * d * 9, y = (sale ? -40 : p.y) * u * f + (.5 - q) * d * 16 - py * d * 6;
      const g = k ? ` perspective(${(ancho * 3).toFixed(0)}px) rotateX(${(k[0] + (k[2] - k[0]) * q).toFixed(2)}deg) rotateY(${(k[1] + (k[3] - k[1]) * q).toFixed(2)}deg)` : '';
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${g} rotate(${(p.giro * (s - p.a) * .5).toFixed(2)}deg) scale(${(1 - .3 * f).toFixed(3)})`;
    });
    if (plato) { // gira mientras tomas la foto, se corre al costado y ahí se nombran los ingredientes
      const e = suave(1.48, 1.72, sc), corre = innerWidth < 961 ? 0 : (1 - suave(1.4, 1.6, sc)) * ancho * .42;
      plato.style.setProperty('--g', `${(-45 * (1 - suave(1.04, 1.6, sc))).toFixed(1)}deg`); plato.style.setProperty('--e', e.toFixed(3));
      plato.style.translate = `${corre.toFixed(1)}px 0`;
    }
    toques.forEach(({ el, t }) => { const o = lim((s - t + .13) / .13); ver(el, o > 0 && s < t ? Math.min(1, o * 4) : 0); el.style.setProperty('--o', o.toFixed(3)); });
    cajas.forEach(c => {
      const v = listo && c.n === act ? vis(c.a, c.b) : 0;
      ver(c.el, c.fuera ? 0 : v); ver(c.foco, v);
      c.el.style.setProperty('--v', v.toFixed(3));
    });
    marcas.forEach(({ el, v: [a, b] }) => { const v = listo ? vis(a, b) : 0; ver(el, v); el.classList.toggle('ya', v > .01); });
    // el teléfono gira apenas entre escenas y queda de frente cuando hay que leerlo
    const gira = Math.sin(s * 2 * Math.PI) * -5 * lado;
    // entra girando desde abajo y se va inclinándose; quieto, sigue apenas al puntero
    const q = 1 - (pie ? suave(-.5, -.04, s) : suave(0, 1, entra)), z = 1 - (pie ? 1 - zPortada : .22) * q - .12 * sale, alCentro = pie ? q * (innerWidth / 2 - rig.offsetLeft) : 0;
    // de pie el teléfono asoma abajo durante la portada y sube a su lugar cuando el nombre se va
    const baja = pie ? `${(q * bajaPortada + (1 - entra) * 60).toFixed(1)}px` : `${(q * 7 - sale * 6).toFixed(2)}%`;
    tel.style.transform = `translate3d(${alCentro.toFixed(1)}px,${baja},0) scale(${z.toFixed(3)}) rotateY(${(gira + q * (pie ? 9 : 42) * lado + px * 5).toFixed(2)}deg) rotateX(${(q * (pie ? 7 : 24) - sale * 20 - py * 4).toFixed(2)}deg) rotateZ(${(-q * (pie ? 2 : 7) * lado).toFixed(2)}deg)`;
    if (nombre && pie) { // portada: primero el ícono, luego el nombre; se van hacia arriba antes de que suba el teléfono
      const va = suave(-.52, -.3, s), v = 1 - va;
      nombre.style.opacity = v; nombre.style.visibility = v < .01 ? 'hidden' : 'visible';
      nombre.style.transform = `translate3d(0,${(-va * 18).toFixed(2)}vh,0) scale(${(1 - va * .18).toFixed(3)})`;
      nombre.classList.toggle('ya', entra > .52);
    } else if (nombre) {
      const v = suave(.35, .8, entra) * (1 - suave(-.2, -.04, s)), movil = innerWidth < 961;
      nombre.style.opacity = v; nombre.style.visibility = v < .01 ? 'hidden' : 'visible';
      const viaje = (1 - entra) * .5 - (entra === 1 ? (s + INTRO) / INTRO * .5 : 0);
      nombre.style.transform = `translate3d(0,calc(${movil ? 0 : -50}% + ${(viaje * (movil ? 50 : 150)).toFixed(1)}px),0)`;
    }
    riel.forEach((r, i) => { const e = escenas[i], a = Math.max(e.a, 0); r.style.setProperty('--l', lim((s - a) / (e.b - a)).toFixed(3)); });
    barraRiel.style.opacity = suave(-.1, .04, s);
  }
  // las pantallas se precargan apenas termina de cargar la página
  addEventListener('load', () => [...pantallas, ...$('.rollo img')].forEach(im => { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } }));
  addEventListener('scroll', leer, { passive: true });
  document.fonts?.ready.then(medir); addEventListener('load', medir); // letras e imágenes cambian los altos de la columna
  addEventListener('resize', medir);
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
  setInterval(() => { if (!c.classList.contains('on')) { q = 82; } else if (q > 0) q--; b.textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; aro.style.strokeDashoffset = 100 - q / 82 * 100; }, 1000);
})();

/* ---------- barra fija del celular: aparece al terminar el recorrido y se esconde en la oferta ---------- */
(() => {
  const barra = document.getElementById('barra'), oferta = document.getElementById('reserva'), resto = document.querySelector('.resto'), pie = document.querySelector('.pie'), demo = document.documentElement.classList.contains('demo');
  const ver = () => {
    const r = oferta.getBoundingClientRect();
    barra.classList.toggle('ver', (demo ? resto.getBoundingClientRect().top < innerHeight * .3 : scrollY > innerHeight * .6) && (r.top > innerHeight * .75 || r.bottom < 0) && pie.getBoundingClientRect().top > innerHeight);
  };
  addEventListener('scroll', ver, { passive: true }); ver();
})();

/* ---------- el párrafo se enciende palabra por palabra al bajar ---------- */
(() => {
  const p = document.querySelector('.leer');
  if (!document.documentElement.classList.contains('demo')) return;
  p.innerHTML = p.textContent.trim().split(/\s+/).map(t => `<span>${t}</span>`).join(' ');
  const luces = [...p.children];
  const ver = () => {
    const r = p.getBoundingClientRect(), n = (innerHeight * .82 - r.top) / (r.height + innerHeight * .28) * luces.length;
    luces.forEach((s, i) => s.classList.toggle('luz', i < n));
  };
  addEventListener('scroll', ver, { passive: true }); ver();
})();

/* ---------- oferta: el teléfono sube a su lugar y el precio baja de tres mensualidades al de preventa ---------- */
(() => {
  if (!document.documentElement.classList.contains('demo')) return;
  const oferta = document.getElementById('reserva'), ofTel = oferta.querySelector('.duo');
  const precio = document.querySelector('.precio span'); let visto = false, pend = false;
  precio.dataset.desde = OFERTA.lanzamiento.replace(/[^\d.]/g, '');
  const ver = () => {
    pend = false; const H = innerHeight;
    const o = oferta.getBoundingClientRect().top, e = Math.min(1, Math.max(0, (H - o) / (H * .8))), t = 1 - (1 - e) ** 3;
    ofTel.style.transform = `translate3d(0,${((1 - t) * 150).toFixed(1)}px,0) rotate(${((1 - t) * 9).toFixed(2)}deg)`;
    if (!visto && e > .75) { visto = true; if (OFERTA.precio) contar(precio, 1300); }
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(ver); } }, { passive: true }); ver();
})();

/* ---------- un día con la app: el anillo de 24 horas se cierra y muestra a la persona y la pantalla de cada momento ---------- */
(() => {
  const sec = document.querySelector('.dia'); if (!sec || !document.documentElement.classList.contains('demo')) return;
  const reloj = sec.querySelector('.reloj'), arco = sec.querySelector('.cierre-dia'), hora = sec.querySelector('.hora'), ampm = sec.querySelector('em');
  const li = [...sec.querySelectorAll('li')], capas = ['.gente img', '.mano:not(.dos) img'].map(q => [...sec.querySelectorAll(q)]), H = li.map(l => +l.dataset.h), ULT = li.length - 1, COLOR = { Hoy: '#23D3FF', Entrenar: '#23D3FF', 'Nutrición': '#9CE2B6', Coach: '#8FB0FF', Progreso: '#FFC300' };
  let pide = false, act = -1;
  const pinta = () => {
    pide = false;
    const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    // punto de lectura: el centro en escritorio; debajo del reloj en celular
    const movil = innerWidth < 961 && !ACOSTADO.matches, y = movil ? reloj.getBoundingClientRect().bottom + innerHeight * .07 : innerHeight / 2;
    const P = li.map(l => { const b = l.getBoundingClientRect(); return movil ? b.top + 36 : b.top + b.height / 2; });
    let i = 0; while (i < ULT && P[i + 1] <= y) i++;
    let f = i < ULT ? Math.min(1, Math.max(0, (y - P[i]) / (P[i + 1] - P[i]))) : 0;
    const cerca = f > .5 ? i + 1 : i; f = Math.min(1, Math.max(0, (f - .25) / .5)); f = f * f * (3 - 2 * f);   // la hora descansa en cada momento
    // el día empieza a medianoche, antes del primer momento, y se cierra a medianoche después del último
    const lim = v => Math.min(1, Math.max(0, v)), abre = lim(1 - (P[0] - y) / (innerHeight * .4)), cierra = lim((y - P[ULT] - innerHeight * .05) / (innerHeight * .17));
    let t = i < ULT ? H[i] + (H[i + 1] - H[i]) * f : H[ULT] + (24 - H[ULT]) * cierra;
    if (y < P[0]) t = H[0] * abre;
    t = Math.round(t * 12) / 12; const m = Math.round((t % 1) * 60);
    arco.style.strokeDasharray = `${Math.max(.01, t / .24)} 100`;
    hora.textContent = `${(Math.floor(t) + 11) % 12 + 1}:${String(m).padStart(2, '0')}`; ampm.textContent = t % 24 < 12 ? 'a. m.' : 'p. m.';
    // en celular cada texto se apaga antes de llegar a la foto
    li.forEach((l, k) => { l.style.opacity = !movil ? '' : P[k] <= y + 2 ? 1 - lim((y - P[k] - 12) / (innerHeight * .07)) : lim(1.5 - (P[k] - y) / (innerHeight * .2)); });
    if (cerca !== act) { act = cerca; reloj.classList.toggle('doble', act === 1); reloj.style.color = COLOR[li[act].dataset.p]; li.forEach((l, k) => l.classList.toggle('on', k === act)); capas.forEach(c => c.forEach((l, k) => l.classList.toggle('on', k === act))); }
  };
  const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(pinta); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pinta();
})();

/* ---------- reserva pagada ---------- */
if (OFERTA.checkout) {
  const b = document.getElementById('comprar');
  b.href = OFERTA.checkout; b.removeAttribute('aria-disabled'); b.removeAttribute('role');
  document.getElementById('aviso').textContent = 'Pagas en la página segura de Hotmart.';
} else document.getElementById('comprar').addEventListener('click', () => { document.getElementById('aviso').textContent = 'Vista previa: falta conectar el pago de Hotmart.'; });
if (OFERTA.garantia) document.querySelector('.garantia').hidden = false;
{ // los tres meses se llenan una vez, al verlos
  const t = document.querySelector('.tramo');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { t.classList.add('lleno'); o.disconnect(); } }, { threshold: 1, rootMargin: '0px 0px -12% 0px' }).observe(t);
}

/* ---------- flecha fija: siempre invita a la siguiente pieza ---------- */
(() => {
  const f = document.getElementById('sigue'), barra = document.getElementById('barra'), pie = document.querySelector('.pie'), compra = document.querySelector('#reserva .btn');
  const pistas = [...document.querySelectorAll('.demo-pista')], bloques = [...document.querySelectorAll('.unir,.equipo,.oferta,.faq')], horas = [...document.querySelectorAll('.dia li')], reloj = document.querySelector('.reloj');
  const arriba = el => el.getBoundingClientRect().top + scrollY;
  const paradas = () => {
    const H = innerHeight, movil = DEPIE();
    return [...pistas.flatMap(p => [arriba(p), ...p.dataset.paradas.split(',').map(Number).filter(x => x > 0).map(x => lugar(p, x))]),
      ...horas.map(l => movil ? arriba(l) + 38 - (96 + reloj.offsetHeight + H * .07) : arriba(l) + l.offsetHeight / 2 - H / 2),
      ...bloques.map(b => arriba(b) - 24)].sort((a, b) => a - b);
  };
  f.addEventListener('click', e => {
    e.preventDefault();
    if (scrollY < innerHeight * .5) return llegar('entrenamiento');
    const y = paradas().find(p => p > scrollY + 30);
    scrollTo({ top: y ?? document.documentElement.scrollHeight, behavior: document.documentElement.classList.contains('calma') ? 'auto' : 'smooth' });
  });
  const ver = () => {
    const H = innerHeight, b = compra.getBoundingClientRect();
    f.classList.toggle('fuera', scrollY + H > document.documentElement.scrollHeight - 60 || (b.top < H - 4 && b.bottom > H - 48));
    f.classList.toggle('sobre', barra.classList.contains('ver'));
  };
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver); ver();
})();
