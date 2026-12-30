/* Medición de Kinesis: visitas y eventos en Supabase (mismas rutas e identidad que la landing del curso), y los píxeles de
   Google Analytics 4, Meta y TikTok. Nunca se envía el nombre ni el correo. No mide en local ni en el demo. */
(() => {
  'use strict';
  const IDS = { ga4: 'G-886ZK53GJD', meta: '2069598364433552', tiktok: 'D7VLMO3C77U44OJJ0RN0' }, RECURSO = 'Landing Kinesis', PRODUCTO = 'Kinesis';
  const ACTIVA = /(^|\.)entrenaciencia\.com$/.test(location.hostname);
  const uuid = () => { try { return crypto.randomUUID(); } catch { return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : r & 3 | 8).toString(16); }); } };
  const aid = () => { try { let i = localStorage.getItem('_aid'); if (!i) localStorage.setItem('_aid', i = uuid()); return i; } catch { return ''; } };
  const sid = () => { try { const ya = Date.now(), ult = +localStorage.getItem('_sla') || 0; let s = localStorage.getItem('_sid'); if (!s || ya - ult > 18e5) localStorage.setItem('_sid', s = uuid()); localStorage.setItem('_sla', ya); return s; } catch { return ''; } };
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'], leer = (s, k) => { try { return JSON.parse(s.getItem(k) || '{}') || {}; } catch { return {}; } };
  const origen = () => { let l = {}, f = {}; try { l = leer(sessionStorage, '_utm'); f = leer(localStorage, '_utm_first'); } catch {} const o = {}; KEYS.forEach(k => { o[k] = l[k] || null; o['first_touch_' + k] = f[k] || null; }); return o; };
  let bio = '';
  { // un "#" en el nombre del anuncio corta el enlace: se vuelve a unir
    let q = location.search;
    // enlaces del bio: /kinesis/ig y /kinesis/tt llevan su origen por dentro, y la barra del navegador queda en /app
    const red = { ig: 'instagram', tt: 'tiktok' }[location.pathname.match(/^\/app\/(ig|tt)\/?$/)?.[1]];
    if (red) { const c = new URLSearchParams(q); c.set('utm_source', red); c.set('utm_medium', 'bio'); q = '?' + c; const aqui = location.pathname.slice(0, 4); bio = location.origin + aqui + q; history.replaceState(history.state, '', aqui + location.search + location.hash); }
    if (/utm_/.test(location.hash)) q += (q ? '%23' : '?') + location.hash.slice(1);
    const p = new URLSearchParams(q), u = {}; KEYS.forEach(k => { const v = p.get(k); if (v) u[k] = v.slice(0, 200); });
    if (Object.keys(u).length) try { sessionStorage.setItem('_utm', JSON.stringify(u)); if (!localStorage.getItem('_utm_first')) localStorage.setItem('_utm_first', JSON.stringify(u)); } catch {}
  }
  if (!ACTIVA) { window.kinesisEvento = () => {}; return; }
  const enviar = (ruta, d, sale) => {
    const body = JSON.stringify(d), beacon = () => { try { return navigator.sendBeacon(ruta, new Blob([body], { type: 'application/json' })); } catch { return false; } };
    if (sale && beacon()) return;
    fetch(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(beacon);
  };
  // los píxeles se cargan cuando la página ya terminó: no retrasan lo que se ve
  const cola = []; let listos = false;
  const pixel = f => listos ? f() : cola.push(f);
  const cargar = () => {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    const pon = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
    pon('/_vercel/insights/script.js');
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', IDS.ga4, bio ? { page_location: bio } : {}); pon('https://www.googletagmanager.com/gtag/js?id=' + IDS.ga4);
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', IDS.meta); window.fbq('track', 'PageView'); window.fbq('track', 'ViewContent', { content_name: PRODUCTO });
    !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } }; for (var i = 0; i < ttq.methods.length; i++)ttq.setAndDefer(ttq, ttq.methods[i]); ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++)ttq.setAndDefer(e, ttq.methods[n]); return e }; ttq.load = function (e, n) { var i = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}, ttq._i[e] = [], ttq._i[e]._u = i, ttq._t = ttq._t || {}, ttq._t[e] = +new Date, ttq._o = ttq._o || {}, ttq._o[e] = n || {}; var o = d.createElement('script'); o.type = 'text/javascript', o.async = !0, o.src = i + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a) }; ttq.load(IDS.tiktok); ttq.page() }(window, document, 'ttq');
    window.ttq.track('ViewContent', { content_name: PRODUCTO });
    listos = true; cola.splice(0).forEach(f => f());
  };
  const luego = () => (window.requestIdleCallback || (f => setTimeout(f, 600)))(cargar, { timeout: 2500 });
  document.readyState === 'complete' ? luego() : addEventListener('load', luego);
  const evento = (tipo, detalle = '') => {
    enviar('/api/resource-events', { event_type: tipo, resource_title: RECURSO, resource_kind: detalle || null, anonymous_id: aid(), session_id: sid(), ...origen() }, tipo === 'salida');
    if (!/^(cta_click|lista_abre|lista_espera|lista_confirma|faq_abrir)$/.test(tipo)) return;
    pixel(() => {
      window.va('event', { name: tipo, data: { detalle: detalle.slice(0, 100), producto: PRODUCTO } });
      window.gtag('event', tipo === 'lista_espera' ? 'generate_lead' : tipo, { detalle, producto: PRODUCTO });
      if (tipo === 'lista_confirma') { window.fbq('trackCustom', 'ConfirmaCorreo', { content_name: PRODUCTO, status: detalle }); window.ttq.track('ConfirmaCorreo', { content_name: PRODUCTO }); } // para excluir de los anuncios a quien ya confirmó
      if (tipo === 'lista_abre') window.fbq('trackCustom', 'AbreLista', { content_name: PRODUCTO });
      if (tipo === 'lista_espera') { window.fbq('track', 'Lead', { content_name: PRODUCTO, status: 'lista_espera' }); window.ttq.track('SubmitForm', { content_name: PRODUCTO }); } // no CompleteRegistration: es el evento por el que optimizan las campañas del curso
    });
  };
  window.kinesisEvento = evento;
  enviar('/api/page-view', { anonymous_id: aid(), session_id: sid(), path: location.pathname, referrer: document.referrer || null, user_agent: navigator.userAgent, ...origen() });
  const una = {}, sola = (t, d) => { const k = t + d; if (!una[k]) { una[k] = 1; evento(t, d); } };
  const ojo = new IntersectionObserver(v => v.forEach(e => { if (e.isIntersecting) sola('seccion_ver', e.target.id); }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('main [id]:is(section,footer),section[id]').forEach(s => ojo.observe(s));
  document.addEventListener('click', e => {
    const c = e.target.closest?.('[data-lista],a[href="#reserva"]'); if (c) { evento('cta_click', (c.closest('section[id]')?.id || (c.closest('.barra') ? 'barra inferior' : 'cabecera')) + ' · ' + c.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)); return; }
    const s = e.target.closest?.('details > summary'); if (s && !s.parentNode.open) sola('faq_abrir', s.textContent.trim().slice(0, 80));
  }, true);
  const t0 = Date.now(); let salio = false; const sale = () => { if (salio) return; salio = true; evento('salida', Math.round((Date.now() - t0) / 1000) + 's'); };
  addEventListener('pagehide', sale); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sale(); });
})();
