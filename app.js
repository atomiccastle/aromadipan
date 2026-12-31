/* AromadiPan · cómo se mueve el sitio. El contenido (menú, horario, fotos) está en contenido.js. */

const T = {
  es: {
    dias: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    hoy: 'Hoy', abierto: 'Abierto', cerrado: 'Cerrado', pronto: 'Cierra pronto',
    cierra: h => `Cierra a las ${h}`, abreHoy: h => `Abre hoy a las ${h}`, abreManana: h => `Abre mañana a las ${h}`,
    horaChicago: 'hora de Chicago', agregar: n => `Agregar ${n} a mi lista`, vacia: 'Tu lista está vacía. Agrega algo del menú.',
    menos: 'Quitar uno', mas: 'Agregar uno', agregado: 'Agregado', manana: 'Mañana', abreEl: (d, h) => `Abre el ${d.toLowerCase()} a las ${h}`,
    cerradoHoy: 'Hoy no abre', llamar: 'Llamar', agotado: 'Agotado hoy', fotoAqui: 'Aquí va su foto', alPedido: 'Agregar al pedido',
    piezas: (n, total) => `${n} ${n === 1 ? 'pieza' : 'piezas'} · ${total} aproximado`,
    faltaNombre: 'Escribe tu nombre.', faltaTel: 'Escribe un teléfono de 10 dígitos.', faltaHora: 'Escoge una hora para recoger.', sinHoras: 'No hay horas para recoger.',
    recibido: n => `Pedido #${n} recibido`, teEsperamos: (nombre, cuando) => `${nombre}, te esperamos: ${cuando}. Pagas al recoger.`,
  },
  en: {
    dias: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    hoy: 'Today', abierto: 'Open', cerrado: 'Closed', pronto: 'Closing soon',
    cierra: h => `Closes at ${h}`, abreHoy: h => `Opens today at ${h}`, abreManana: h => `Opens tomorrow at ${h}`,
    horaChicago: 'Chicago time', agregar: n => `Add ${n} to my list`, vacia: 'Your list is empty. Add something from the menu.',
    menos: 'Remove one', mas: 'Add one', agregado: 'Added', manana: 'Tomorrow', abreEl: (d, h) => `Opens ${d} at ${h}`,
    cerradoHoy: 'Closed today', llamar: 'Call', agotado: 'Sold out today', fotoAqui: 'Their photo goes here', alPedido: 'Add to order',
    piezas: (n, total) => `${n} ${n === 1 ? 'item' : 'items'} · about ${total}`,
    faltaNombre: 'Enter your name.', faltaTel: 'Enter a 10-digit phone number.', faltaHora: 'Choose a pickup time.', sinHoras: 'No pickup times available.',
    recibido: n => `Order #${n} received`, teEsperamos: (nombre, cuando) => `${nombre}, see you: ${cuando}. You pay at pickup.`,
  },
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dinero = n => '$' + n.toFixed(2);
const horaMin = m => { const h = Math.floor(m / 60); return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const hora = h => horaMin(h * 60);
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const rutaFoto = foto => (/^(data:|https?:)/.test(foto) ? foto : `fotos/${foto}`);
const telBonito = tel => { const d = tel.replace(/\D/g, '').slice(-10); return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; };

let idioma = localStorage.getItem('adp-idioma') || ((navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es');
let categoria = 'pan';
let lista = new Map();
function leeLista() {
  try { lista = new Map(JSON.parse(localStorage.getItem('adp-lista') || '[]').filter(([id]) => MENU.some(m => m.id === id && !Datos.agotado(m)))); } catch { lista = new Map(); }
}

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
  pintaTelefono(); pintaHorario(); pintaEstado(); pintaVitrina(); pintaPestanas(); pintaMenu(); pintaLista(); pintaPan(); pintaGaleria(); pintaInsta();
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
  const hoy = NEGOCIO.horario[dia];
  const [abre, cierra] = hoy || [0, 0];
  const abierto = Boolean(hoy) && min >= abre * 60 && min < cierra * 60;
  const pronto = abierto && cierra * 60 - min <= 60;

  // La siguiente apertura: hoy más tarde, mañana o el primer día que abra.
  let sigue = '';
  if (abierto) sigue = t.cierra(hora(cierra));
  else if (hoy && min < abre * 60) sigue = t.abreHoy(hora(abre));
  else {
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7, h = NEGOCIO.horario[d];
      if (h) { sigue = i === 1 ? t.abreManana(hora(h[0])) : t.abreEl(t.dias[d], hora(h[0])); break; }
    }
  }
  const titulo = abierto ? (pronto ? t.pronto : t.abierto) : t.cerrado;

  const pastilla = $('#statusPill');
  pastilla.className = 'status-pill' + (abierto ? (pronto ? ' soon' : ' open') : '');
  $('#statusPillText').textContent = titulo;
  pastilla.title = `${sigue} (${t.horaChicago})`;

  $('#todayDay').textContent = `${t.hoy} · ${t.dias[dia]}`;
  $('#todayStatus').textContent = titulo;
  $('#todayNext').textContent = sigue;
  $('#arcOpen').textContent = hoy ? hora(abre) : '';
  $('#arcClose').textContent = hoy ? hora(cierra) : t.cerradoHoy;
  $('.today').classList.toggle('is-open', abierto);

  const f = hoy ? Math.min(1, Math.max(0, (min - abre * 60) / ((cierra - abre) * 60))) : 0;
  const ang = Math.PI * f;
  $('#arcDone').style.strokeDasharray = `${f * 100} 100`;
  $('#arcDot').setAttribute('cx', (110 - 90 * Math.cos(ang)).toFixed(1));
  $('#arcDot').setAttribute('cy', (112 - 90 * Math.sin(ang)).toFixed(1));

  $$('#hours tr').forEach(tr => tr.classList.toggle('now', Number(tr.dataset.dia) === dia));
}

function pintaTelefono() {
  const tel = NEGOCIO.telefono, bonito = telBonito(tel);
  $$('a[href^="tel:"]').forEach(a => { a.href = `tel:${tel}`; if (a.hasAttribute('data-tel')) a.textContent = bonito; });
  $('#callHeroText').textContent = `${T[idioma].llamar} · ${bonito}`;
}

function pintaHorario() {
  const t = T[idioma];
  $('#hours tbody').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const h = NEGOCIO.horario[d];
    return `<tr data-dia="${d}"><td>${t.dias[d]}</td><td>${h ? `${hora(h[0])} – ${hora(h[1])}` : t.cerrado}</td></tr>`;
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
    const n = lista.get(m.id) || 0, sin = Datos.agotado(m);
    return `<article class="item${sin ? ' agotado' : ''}" style="animation-delay:${i * 40}ms">
      ${m.foto ? `<img class="item-foto" src="${esc(rutaFoto(m.foto))}" alt="" loading="lazy">` : ''}
      <h3>${esc(m[idioma])}</h3>
      <p>${esc(idioma === 'es' ? m.des : m.den)}</p>
      <span class="price">${dinero(m.p)}</span>
      ${sin ? `<span class="sello-agotado">${t.agotado}</span>` : ''}
      <button type="button" class="add" data-id="${esc(m.id)}" aria-label="${esc(sin ? `${m[idioma]}: ${t.agotado}` : t.agregar(m[idioma]))}"${sin ? ' disabled' : ''}>${MAS}${n ? `<em>${n}</em>` : ''}</button>
    </article>`;
  }).join('');
}

/* ---------- lista ---------- */
function cambia(id, d) {
  if (d > 0 && Datos.agotado(MENU.find(x => x.id === id))) return;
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
    return `<li><span class="nm">${esc(m[idioma])}</span>
      <span class="qty"><button type="button" data-id="${id}" data-d="-1" aria-label="${t.menos}">${MENOS}</button><span>${n}</span><button type="button" data-id="${id}" data-d="1" aria-label="${t.mas}">${MAS}</button></span>
      <span class="pr">${dinero(n * m.p)}</span></li>`;
  });
  $('#sheetItems').innerHTML = filas.join('') || `<li class="sheet-empty">${t.vacia}</li>`;
  $('#sheetTotal').textContent = dinero(total);
  $('#trayTotal').textContent = dinero(total);
  $('#trayCount').textContent = piezas;
  $('#tray').hidden = piezas === 0;
  $('#irDatos').hidden = !NEGOCIO.pedidos;
  $('#irDatos').disabled = piezas === 0;
  $$('#grid .add').forEach(b => {
    const n = lista.get(b.dataset.id) || 0;
    const em = $('em', b);
    if (n && em) em.textContent = n;
    else if (n) b.insertAdjacentHTML('beforeend', `<em>${n}</em>`);
    else if (em) em.remove();
  });
}

const cuentaLista = () => [...lista].reduce((s, [id, n]) => { const m = MENU.find(x => x.id === id); return { piezas: s.piezas + n, total: s.total + n * m.p }; }, { piezas: 0, total: 0 });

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
  $('#loafPrice').textContent = m ? dinero(m.p) : '';
  const sin = Datos.agotado(m);
  $('#loafAdd').disabled = !m || sin;
  $('#loafAdd').textContent = sin ? T[idioma].agotado : $('#loafAdd').dataset[idioma];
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
const vista = cual => ['Lista', 'Datos', 'Listo'].forEach(v => { $(`#vista${v}`).hidden = v !== cual; });
$('#tray').addEventListener('click', () => { vista('Lista'); hoja.showModal(); });
$$('[data-cierra]').forEach(b => b.addEventListener('click', () => hoja.close()));
hoja.addEventListener('click', e => { if (e.target === hoja) hoja.close(); });
$('#sheetItems').addEventListener('click', e => {
  const b = e.target.closest('button[data-id]');
  if (b) cambia(b.dataset.id, Number(b.dataset.d));
});
$('#clearList').addEventListener('click', () => { lista.clear(); localStorage.removeItem('adp-lista'); pintaLista(); hoja.close(); });
/* ---------- pedido para recoger ---------- */
// Horas cada 15 minutos: hoy desde 20 minutos después de ahora; si hoy ya no alcanza, el siguiente día que abra.
function horasParaRecoger() {
  const { dia, min } = ahoraChicago();
  for (let i = 0; i <= 7; i++) {
    const d = (dia + i) % 7, h = NEGOCIO.horario[d];
    if (!h) continue;
    const desde = i === 0 ? Math.max(h[0] * 60 + 15, Math.ceil((min + 20) / 15) * 15) : h[0] * 60 + 15;
    const horas = [];
    for (let m = desde; m <= h[1] * 60 - 15; m += 15) horas.push({ en: i, dia: d, min: m });
    if (horas.length) return horas;
  }
  return [];
}

const cuando = (h, l = idioma) => {
  const t = T[l];
  return `${h.en === 0 ? t.hoy : h.en === 1 ? t.manana : t.dias[h.dia]} · ${horaMin(h.min)}`;
};

let horasOfrecidas = [];
$('#irDatos').addEventListener('click', () => {
  const { piezas, total } = cuentaLista();
  if (!piezas) return;
  horasOfrecidas = horasParaRecoger();
  $('#resumen').textContent = T[idioma].piezas(piezas, dinero(total));
  $('#pHora').innerHTML = horasOfrecidas.map((h, i) => `<option value="${i}">${cuando(h)}</option>`).join('');
  $('#pError').hidden = true;
  vista('Datos');
  $('#pNombre').focus();
});
$('#volverLista').addEventListener('click', () => vista('Lista'));
$('#vistaDatos').addEventListener('input', () => { $('#pError').hidden = true; });

$('#vistaDatos').addEventListener('submit', async e => {
  e.preventDefault();
  const t = T[idioma];
  const nombre = $('#pNombre').value.trim();
  const tel = $('#pTel').value.trim();
  const recoge = horasOfrecidas[Number($('#pHora').value)];
  const falta = nombre.length < 2 ? [t.faltaNombre, '#pNombre']
    : tel.replace(/\D/g, '').length < 10 ? [t.faltaTel, '#pTel']
    : !recoge ? [horasOfrecidas.length ? t.faltaHora : t.sinHoras, '#pHora'] : null;
  if (falta) {
    $('#pError').textContent = falta[0];
    $('#pError').hidden = false;
    $(falta[1]).focus();
    return;
  }
  const lineas = [...lista].map(([id, n]) => { const m = MENU.find(x => x.id === id); return { id, nombre: m.es, n, p: m.p }; });
  const pedido = await Datos.creaPedido({
    nombre, tel, nota: $('#pNota').value.trim(), idioma,
    recoge: { dia: recoge.dia, min: recoge.min },
    lineas, total: cuentaLista().total,
  });
  lista.clear();
  localStorage.removeItem('adp-lista');
  pintaLista();
  $('#listoTitulo').textContent = t.recibido(pedido.num);
  $('#listoTexto').textContent = t.teEsperamos(nombre, cuando(recoge));
  $('.aviso-muestra').hidden = !Datos.muestra;
  $('#vistaDatos').reset();
  vista('Listo');
});

/* ---------- vitrina: los platillos giran al bajar la página ---------- */
const vit = $('#vitrina'), pin = $('.vitrina-pin'), chips = $('#vitrinaChips');
const PASO = 50; // grados entre un plato y el siguiente
let enVitrina = [], activo = -1;

function pintaVitrina() {
  const t = T[idioma];
  // Primero los platillos que ya tienen foto.
  enVitrina = MENU.filter(m => m.vitrina).sort((a, b) => Boolean(b.foto) - Boolean(a.foto));
  vit.hidden = !enVitrina.length;
  vit.style.setProperty('--n', Math.max(0, enVitrina.length - 1));
  $('#rueda').innerHTML = enVitrina.map((m, i) => `<button type="button" class="plato p${i % 4}" data-i="${i}" aria-label="${esc(m[idioma])}"><span class="plato-in${Datos.agotado(m) ? ' agotado' : ''}">${
    m.foto ? `<img src="${esc(rutaFoto(m.foto))}" alt="">` : `<b>${esc(m[idioma])}</b><small>${t.fotoAqui}</small>`}</span></button>`).join('');
  chips.innerHTML = enVitrina.map((m, i) => `<button type="button" class="chip" data-i="${i}">${esc(m[idioma])}</button>`).join('');
  activo = -1;
  giraRueda();
}

// Cuánto se ha bajado dentro de la vitrina, medido en platillos: 0 es el primero, 1 el segundo…
function avance() {
  const n = enVitrina.length;
  if (n < 2) return 0;
  const r = vit.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - pin.offsetHeight))) * (n - 1);
  // Cada plato se queda al frente un rato y el giro pasa a media bajada, para que no descanse entre dos.
  const entero = Math.floor(p), x = p - entero;
  return entero + (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
}

function giraRueda() {
  if (!enVitrina.length) return;
  const p = avance();
  $$('.plato', vit).forEach((el, i) => {
    const d = i - p, lejos = Math.abs(d);
    el.style.setProperty('--a', `${(d * PASO).toFixed(2)}deg`);
    el.style.setProperty('--k', (1 - Math.min(lejos, 1) * .38).toFixed(3));
    el.style.opacity = Math.max(0, Math.min(1, 1.9 - lejos * 1.1)).toFixed(2);
    el.style.zIndex = String(10 - Math.round(lejos));
    el.style.visibility = lejos > 1.7 ? 'hidden' : 'visible';
  });
  const i = Math.round(p);
  if (i !== activo) { activo = i; pintaPlatillo(); }
}

function pintaPlatillo() {
  const m = enVitrina[activo];
  if (!m) return;
  const sin = Datos.agotado(m);
  $('#vitrinaInfo').innerHTML = `<h3>${esc(m[idioma])}</h3><p>${esc(idioma === 'es' ? m.des : m.den)}</p>
    <div class="vitrina-compra"><span class="price">${dinero(m.p)}</span><button type="button" class="btn btn-solid" data-id="${esc(m.id)}"${sin ? ' disabled' : ''}>${sin ? T[idioma].agotado : T[idioma].alPedido}</button></div>`;
  $$('.chip', chips).forEach((c, i) => {
    c.setAttribute('aria-current', String(i === activo));
    if (i === activo) chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
  });
}

function irAPlatillo(i) {
  const n = enVitrina.length;
  if (n < 2) return;
  const r = vit.getBoundingClientRect();
  scrollTo({ top: scrollY + r.top + (r.height - pin.offsetHeight) * i / (n - 1), behavior: 'smooth' });
}

let giroPedido = false;
const pideGiro = () => { if (!giroPedido) { giroPedido = true; requestAnimationFrame(() => { giroPedido = false; giraRueda(); }); } };
addEventListener('scroll', pideGiro, { passive: true });
addEventListener('resize', pideGiro);
vit.addEventListener('click', e => {
  const salto = e.target.closest('.plato, .chip');
  if (salto) return irAPlatillo(Number(salto.dataset.i));
  const b = e.target.closest('.vitrina-compra [data-id]');
  if (!b) return;
  cambia(b.dataset.id, 1);
  b.textContent = T[idioma].agregado;
  setTimeout(() => { b.textContent = T[idioma].alPedido; }, 1200);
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

/* ---------- Instagram: cada tarjeta abre la publicación en Instagram ---------- */
const CAMARA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/></svg>';

function pintaInsta() {
  const es = idioma === 'es';
  if (INSTAGRAM.length) {
    $('#instaRow').innerHTML = INSTAGRAM.map(p => `<a class="insta-card insta-post" href="${esc(p.url)}" target="_blank" rel="noopener">
      <img src="${esc(rutaFoto(p.foto))}" alt="" loading="lazy">
      <span class="insta-pie">${CAMARA}<span><b>${esc(p[idioma])}</b><small>${esc(es ? p.fecha : p.date)}</small></span></span></a>`).join('');
    return;
  }
  const texto = es ? ['La publicación más reciente', 'La anterior', 'Y la anterior a esa'] : ['The latest post', 'The one before', 'And the one before that'];
  const pie = es ? 'Aparece aquí al conectar la cuenta' : 'Shows up here once the account is connected';
  $('#instaRow').innerHTML = texto.map((t, i) => `<a class="insta-card insta-slot t${[1, 2, 0][i]}" href="https://www.instagram.com/aromadipan_chicago/" target="_blank" rel="noopener">${CAMARA}<b>${t}</b><small>${pie}</small></a>`).join('');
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
async function arranca() {
  await Datos.carga();
  leeLista();
  pintaRegla();
  ponIdioma(idioma);
  setInterval(pintaEstado, 30000);
  // Si el panel cambia un precio, un platillo o el horario en otra pestaña, el sitio se pone al día solo.
  Datos.alCambiar(async () => { await Datos.carga(); leeLista(); ponIdioma(idioma); });
}
arranca();
