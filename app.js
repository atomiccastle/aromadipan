/* AromadiPan · cómo se mueve el sitio. El contenido (menú, horario, fotos) está en contenido.js. */

const T = {
  es: {
    dias: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    hoy: 'Hoy', abierto: 'Abierto', cerrado: 'Cerrado', pronto: 'Cierra pronto',
    cierra: h => `Cierra a las ${h}`, abreHoy: h => `Abre hoy a las ${h}`, abreManana: h => `Abre mañana a las ${h}`,
    horaChicago: 'hora de Chicago', agregar: n => `Agregar ${n} a mi lista`, vacia: 'Tu lista está vacía. Agrega algo del menú.',
    copiado: 'Lista copiada', menos: 'Quitar uno', mas: 'Agregar uno', listaDe: 'Mi lista de AromadiPan', agregado: 'Agregado',
  },
  en: {
    dias: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    hoy: 'Today', abierto: 'Open', cerrado: 'Closed', pronto: 'Closing soon',
    cierra: h => `Closes at ${h}`, abreHoy: h => `Opens today at ${h}`, abreManana: h => `Opens tomorrow at ${h}`,
    horaChicago: 'Chicago time', agregar: n => `Add ${n} to my list`, vacia: 'Your list is empty. Add something from the menu.',
    copiado: 'List copied', menos: 'Remove one', mas: 'Add one', listaDe: 'My AromadiPan list', agregado: 'Added',
  },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dinero = n => '$' + n.toFixed(2);
const hora = h => `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'am' : 'pm'}`;

let idioma = localStorage.getItem('adp-idioma') || ((navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es');
let categoria = 'pan';
let lista = new Map();
try { lista = new Map(JSON.parse(localStorage.getItem('adp-lista') || '[]').filter(([id]) => MENU.some(m => m.id === id))); } catch { /* lista nueva */ }

/* ---------- idioma ---------- */
function ponIdioma(l) {
  idioma = l;
  localStorage.setItem('adp-idioma', l);
  document.documentElement.lang = l;
  $$('[data-es]').forEach(el => {
    const txt = el.dataset[l];
    if (el.hasAttribute('data-html')) el.innerHTML = txt; else el.textContent = txt;
  });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  pintaHorario(); pintaEstado(); pintaPestanas(); pintaMenu(); pintaLista(); pintaPan(); pintaGaleria(); pintaInsta();
}

/* ---------- abierto o cerrado, en hora de Chicago ---------- */
function ahoraChicago() {
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: NEGOCIO.zona, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const v = t => partes.find(p => p.type === t).value;
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday')), min: Number(v('hour')) * 60 + Number(v('minute')) };
}

function pintaEstado() {
  const t = T[idioma];
  const { dia, min } = ahoraChicago();
  const [abre, cierra] = NEGOCIO.horario[dia];
  const abierto = min >= abre * 60 && min < cierra * 60;
  const pronto = abierto && cierra * 60 - min <= 60;
  const manana = NEGOCIO.horario[(dia + 1) % 7][0];

  const titulo = abierto ? (pronto ? t.pronto : t.abierto) : t.cerrado;
  const sigue = abierto ? t.cierra(hora(cierra)) : (min < abre * 60 ? t.abreHoy(hora(abre)) : t.abreManana(hora(manana)));

  const pastilla = $('#statusPill');
  pastilla.className = 'status-pill' + (abierto ? (pronto ? ' soon' : ' open') : '');
  $('#statusPillText').textContent = titulo;
  pastilla.title = `${sigue} (${t.horaChicago})`;

  $('#todayDay').textContent = `${t.hoy} · ${t.dias[dia]}`;
  $('#todayStatus').textContent = titulo;
  $('#todayNext').textContent = sigue;
  $('#arcOpen').textContent = hora(abre);
  $('#arcClose').textContent = hora(cierra);
  $('.today').classList.toggle('is-open', abierto);

  const f = Math.min(1, Math.max(0, (min - abre * 60) / ((cierra - abre) * 60)));
  const ang = Math.PI * f;
  $('#arcDone').style.strokeDasharray = `${f * 100} 100`;
  $('#arcDot').setAttribute('cx', (110 - 90 * Math.cos(ang)).toFixed(1));
  $('#arcDot').setAttribute('cy', (112 - 90 * Math.sin(ang)).toFixed(1));

  $$('#hours tr').forEach(tr => tr.classList.toggle('now', Number(tr.dataset.dia) === dia));
}

function pintaHorario() {
  const t = T[idioma];
  $('#hours tbody').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const [a, c] = NEGOCIO.horario[d];
    return `<tr data-dia="${d}"><td>${t.dias[d]}</td><td>${hora(a)} – ${hora(c)}</td></tr>`;
  }).join('');
}

/* ---------- menú ---------- */
const MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const MENOS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';

function pintaPestanas() {
  $('#tabs').innerHTML = CATEGORIAS.map(c => `<button type="button" class="tab" role="tab" data-cat="${c.id}" aria-selected="${c.id === categoria}">${c[idioma]}</button>`).join('');
}

function pintaMenu() {
  const t = T[idioma];
  $('#grid').innerHTML = MENU.filter(m => m.c === categoria).map((m, i) => {
    const n = lista.get(m.id) || 0;
    return `<article class="item" style="animation-delay:${i * 40}ms">
      <h3>${m[idioma]}</h3>
      <p>${idioma === 'es' ? m.des : m.den}</p>
      <span class="price">${dinero(m.p)}</span>
      <button type="button" class="add" data-id="${m.id}" aria-label="${t.agregar(m[idioma])}">${MAS}${n ? `<em>${n}</em>` : ''}</button>
    </article>`;
  }).join('');
}

/* ---------- lista ---------- */
function cambia(id, d) {
  const n = (lista.get(id) || 0) + d;
  if (n <= 0) lista.delete(id); else lista.set(id, n);
  localStorage.setItem('adp-lista', JSON.stringify([...lista]));
  pintaLista();
}

function pintaLista() {
  const t = T[idioma];
  let piezas = 0, total = 0;
  const filas = [...lista].map(([id, n]) => {
    const m = MENU.find(x => x.id === id);
    piezas += n; total += n * m.p;
    return `<li><span class="nm">${m[idioma]}</span>
      <span class="qty"><button type="button" data-id="${id}" data-d="-1" aria-label="${t.menos}">${MENOS}</button><span>${n}</span><button type="button" data-id="${id}" data-d="1" aria-label="${t.mas}">${MAS}</button></span>
      <span class="pr">${dinero(n * m.p)}</span></li>`;
  });
  $('#sheetItems').innerHTML = filas.join('') || `<li class="sheet-empty">${t.vacia}</li>`;
  $('#sheetTotal').textContent = dinero(total);
  $('#trayTotal').textContent = dinero(total);
  $('#trayCount').textContent = piezas;
  $('#tray').hidden = piezas === 0;
  $$('#grid .add').forEach(b => {
    const n = lista.get(b.dataset.id) || 0;
    const em = $('em', b);
    if (n && em) em.textContent = n;
    else if (n) b.insertAdjacentHTML('beforeend', `<em>${n}</em>`);
    else if (em) em.remove();
  });
}

function textoLista() {
  const lineas = [...lista].map(([id, n]) => `${n} × ${MENU.find(x => x.id === id)[idioma]}`);
  return `${T[idioma].listaDe}:\n${lineas.join('\n')}`;
}

/* ---------- la regla del pan de jamón ---------- */
const escena = $('#stage'), rango = $('#loafRange');
let medida = 15;

function pintaRegla() {
  $('#ruler').innerHTML = Array.from({ length: 40 }, (_, i) => {
    const cls = i % 5 === 0 ? 'big' : '';
    const marca = i === 15 || i === 35 ? ' mark' : '';
    return `<span class="${cls}${marca}">${i % 5 === 0 ? `<b>${i}</b>` : ''}</span>`;
  }).join('');
}

function pintaPan() {
  const m = MENU.find(x => x.id === (medida === 15 ? 'jamon15' : 'jamon35'));
  $('#loafPrice').textContent = dinero(m.p);
  $('#loafCm').textContent = `${medida} cm`;
  $$('.size').forEach(b => b.classList.toggle('on', Number(b.dataset.size) === medida));
}

function escogeMedida(cm) {
  medida = cm;
  rango.value = cm;
  escena.classList.remove('dragging');
  escena.style.setProperty('--cm', cm);
  pintaPan();
}

// Mientras se arrastra, el pan sigue al dedo; el precio ya enseña el tamaño en el que va a caer.
function arrastra(cm) {
  cm = Math.min(35, Math.max(15, cm));
  medida = cm < 25 ? 15 : 35;
  escena.style.setProperty('--cm', cm.toFixed(2));
  pintaPan();
  $('#loafCm').textContent = `${Math.round(cm)} cm`;
}

const cmDelDedo = e => { const r = escena.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 40; };
let agarrado = false;
escena.addEventListener('pointerdown', e => {
  agarrado = true;
  escena.setPointerCapture(e.pointerId);
  escena.classList.add('dragging');
  arrastra(cmDelDedo(e));
});
escena.addEventListener('pointermove', e => { if (agarrado) arrastra(cmDelDedo(e)); });
const suelta = () => { if (agarrado) { agarrado = false; escogeMedida(medida); } };
escena.addEventListener('pointerup', suelta);
escena.addEventListener('pointercancel', suelta);

rango.addEventListener('input', () => escogeMedida(Number(rango.value) < 25 ? 15 : 35));
$$('.size').forEach(b => b.addEventListener('click', () => escogeMedida(Number(b.dataset.size))));
$('#loafAdd').addEventListener('click', e => {
  cambia(medida === 15 ? 'jamon15' : 'jamon35', 1);
  const b = e.currentTarget, antes = b.dataset[idioma];
  b.textContent = T[idioma].agregado;
  setTimeout(() => { b.textContent = b.dataset[idioma] || antes; }, 1200);
});

/* ---------- eventos ---------- */
$$('.lang button').forEach(b => b.addEventListener('click', () => ponIdioma(b.dataset.lang)));

$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('.tab');
  if (!b) return;
  categoria = b.dataset.cat;
  pintaPestanas(); pintaMenu();
});

$('#grid').addEventListener('click', e => {
  const b = e.target.closest('.add');
  if (!b) return;
  cambia(b.dataset.id, 1);
  b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
});

const hoja = $('#sheet');
$('#tray').addEventListener('click', () => hoja.showModal());
$('#sheetClose').addEventListener('click', () => hoja.close());
hoja.addEventListener('click', e => { if (e.target === hoja) hoja.close(); });
$('#sheetItems').addEventListener('click', e => {
  const b = e.target.closest('button[data-id]');
  if (b) cambia(b.dataset.id, Number(b.dataset.d));
});
$('#clearList').addEventListener('click', () => { lista.clear(); localStorage.removeItem('adp-lista'); pintaLista(); hoja.close(); });
$('#copyList').addEventListener('click', async e => {
  if (!lista.size) return;
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(textoLista());
    b.textContent = T[idioma].copiado;
    setTimeout(() => { b.textContent = b.dataset[idioma]; }, 1400);
  } catch { /* sin permiso para copiar: no pasa nada */ }
});

/* ---------- galería ---------- */
const MARCO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/></svg>';
const luz = $('#lightbox');
let fotoAbierta = 0;

function cuadro(g) {
  const nombre = g[idioma];
  return g.foto
    ? `<img src="fotos/${g.foto}" alt="${nombre}" loading="lazy">`
    : `<span class="slot">${MARCO}<b>${nombre}</b><small>${idioma === 'es' ? 'Aquí va la foto' : 'Photo goes here'}</small></span>`;
}

function pintaGaleria() {
  $('#mosaic').innerHTML = GALERIA.map((g, i) => `<button type="button" class="tile t${i % 6}" data-i="${i}" aria-label="${g[idioma]}">${cuadro(g)}</button>`).join('');
  if (luz.open) abreFoto(fotoAbierta);
}

function abreFoto(i) {
  fotoAbierta = (i + GALERIA.length) % GALERIA.length;
  const g = GALERIA[fotoAbierta];
  const marco = $('#lightboxFrame');
  marco.className = `lightbox-frame t${fotoAbierta % 6}`;
  marco.innerHTML = cuadro(g);
  $('#lightboxCap').textContent = `${g[idioma]} · ${fotoAbierta + 1} / ${GALERIA.length}`;
  if (!luz.open) luz.showModal();
}

$('#mosaic').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) abreFoto(Number(b.dataset.i)); });
$('#lbPrev').addEventListener('click', () => abreFoto(fotoAbierta - 1));
$('#lbNext').addEventListener('click', () => abreFoto(fotoAbierta + 1));
$('#lbClose').addEventListener('click', () => luz.close());
luz.addEventListener('click', e => { if (e.target === luz) luz.close(); });
luz.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') abreFoto(fotoAbierta - 1); if (e.key === 'ArrowRight') abreFoto(fotoAbierta + 1); });

/* ---------- Instagram: las publicaciones se cargan cuando la sección está por verse ---------- */
const CAMARA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/></svg>';

function pintaInsta() {
  if (INSTAGRAM.length) return; // las publicaciones reales no dependen del idioma
  const texto = idioma === 'es' ? ['La publicación más reciente', 'La anterior', 'Y la anterior a esa'] : ['The latest post', 'The one before', 'And the one before that'];
  const pie = idioma === 'es' ? 'Aparece aquí al conectar la cuenta' : 'Shows up here once the account is connected';
  $('#instaRow').innerHTML = texto.map((t, i) => `<a class="insta-card insta-slot t${[1, 2, 0][i]}" href="https://www.instagram.com/aromadipan_chicago/" target="_blank" rel="noopener">${CAMARA}<b>${t}</b><small>${pie}</small></a>`).join('');
}

if (INSTAGRAM.length) {
  $('#instaRow').innerHTML = INSTAGRAM.map(u => `<div class="insta-card"><blockquote class="instagram-media" data-instgrm-permalink="${u}" data-instgrm-version="14"><a href="${u}" target="_blank" rel="noopener">Instagram</a></blockquote></div>`).join('');
  const ojoInsta = new IntersectionObserver(v => {
    if (!v.some(x => x.isIntersecting)) return;
    ojoInsta.disconnect();
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(s);
  }, { rootMargin: '600px' });
  ojoInsta.observe($('#instaRow'));
}

/* ---------- cinta y apariciones ---------- */
$('#band').innerHTML = [...CINTA, ...CINTA].map(x => `<span>${x}</span>`).join('');

// El contenido nunca depende de la animación: si el navegador no avisa a tiempo, se muestra todo.
let ojoVivo = false;
const ojo = new IntersectionObserver(vistos => {
  ojoVivo = true;
  vistos.forEach(v => { if (v.isIntersecting) { v.target.classList.add('in'); ojo.unobserve(v.target); } });
}, { threshold: .12 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; ojo.observe(el); });
setTimeout(() => { if (!ojoVivo) $$('.reveal').forEach(el => el.classList.add('in')); }, 1500);

/* ---------- arranque ---------- */
pintaRegla();
ponIdioma(idioma);
setInterval(pintaEstado, 30000);
