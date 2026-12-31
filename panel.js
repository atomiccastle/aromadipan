/* AromadiPan · panel de la panadería: pedidos, menú y ajustes.
   Todo lo que guarda pasa por datos.js, así que funciona igual en la muestra y con la base de datos. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dinero = n => '$' + Number(n).toFixed(2);
const horaMin = m => { const h = Math.floor(m / 60); return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const rutaFoto = foto => (/^(data:|https?:)/.test(foto) ? foto : `fotos/${foto}`);
const telBonito = tel => { const d = String(tel).replace(/\D/g, '').slice(-10); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : tel; };
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MARCO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/></svg>';

let avisoReloj;
function avisa(texto) {
  const a = $('#aviso');
  a.textContent = texto;
  a.hidden = false;
  clearTimeout(avisoReloj);
  avisoReloj = setTimeout(() => { a.hidden = true; }, 2200);
}

/* ---------- secciones ---------- */
$$('.ptab[data-vista]').forEach(b => b.addEventListener('click', () => {
  $$('.ptab[data-vista]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
  $$('.pvista').forEach(v => { v.hidden = v.id !== `v-${b.dataset.vista}`; });
}));

/* ---------- pedidos ---------- */
// Cada estado dice cómo se llama y cuál es el paso que sigue.
const ESTADOS = {
  nuevo: { nombre: 'Nuevo', sigue: 'aceptado', boton: 'Aceptar' },
  aceptado: { nombre: 'Aceptado', sigue: 'preparando', boton: 'Empezar a preparar' },
  preparando: { nombre: 'En preparación', sigue: 'listo', boton: 'Marcar como listo' },
  listo: { nombre: 'Listo para recoger', sigue: 'entregado', boton: 'Entregado' },
  entregado: { nombre: 'Entregado' },
  cancelado: { nombre: 'Cancelado' },
};
const activo = p => Boolean(ESTADOS[p.estado]?.sigue);
let filtro = 'activos';

function hace(ms) {
  const min = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  return h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} d`;
}

async function pintaPedidos() {
  const todos = await Datos.pedidos();
  const nuevos = todos.filter(p => p.estado === 'nuevo').length;
  $('#cuentaNuevos').textContent = nuevos;
  $('#cuentaNuevos').hidden = nuevos === 0;

  const ver = todos.filter(p => (filtro === 'activos' ? activo(p) : !activo(p)));
  $('#pedidos').innerHTML = ver.map(p => {
    const e = ESTADOS[p.estado] || ESTADOS.nuevo;
    return `<article class="pedido e-${esc(p.estado)}">
      <header><b>#${p.num}</b><span class="estado">${e.nombre}</span><time>${hace(p.creado)}</time></header>
      <p class="quien">${esc(p.nombre)} · <a href="tel:${esc(p.tel)}">${esc(telBonito(p.tel))}</a></p>
      <p class="recoge">Recoge: ${DIAS[p.recoge.dia]} · ${horaMin(p.recoge.min)}</p>
      <ul>${p.lineas.map(l => `<li><span>${l.n} × ${esc(l.nombre)}</span><span>${dinero(l.n * l.p)}</span></li>`).join('')}</ul>
      ${p.nota ? `<p class="nota">Nota: ${esc(p.nota)}</p>` : ''}
      <footer><span class="total">${dinero(p.total)}</span>
        ${e.sigue ? `<button type="button" class="btn btn-solid" data-num="${p.num}" data-a="${e.sigue}">${e.boton}</button>
        <button type="button" class="btn btn-ghost" data-num="${p.num}" data-a="cancelado">Cancelar</button>` : ''}
      </footer>
    </article>`;
  }).join('') || `<p class="vacio">${filtro === 'activos'
    ? 'No hay pedidos por atender. Haz uno desde <a href="index.html" target="_blank" rel="noopener">el sitio</a> en este mismo navegador y aparece aquí.'
    : 'Todavía no hay pedidos entregados ni cancelados.'}</p>`;
}

$('#pedidos').addEventListener('click', async e => {
  const b = e.target.closest('button[data-num]');
  if (!b) return;
  if (b.dataset.a === 'cancelado' && !confirm(`¿Cancelar el pedido #${b.dataset.num}?`)) return;
  await Datos.cambiaEstado(Number(b.dataset.num), b.dataset.a);
  avisa(`Pedido #${b.dataset.num}: ${ESTADOS[b.dataset.a].nombre.toLowerCase()}`);
  pintaPedidos();
});

$$('.filtro').forEach(b => b.addEventListener('click', () => {
  filtro = b.dataset.filtro;
  $$('.filtro').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  pintaPedidos();
}));

/* ---------- menú ---------- */
let categoria = CATEGORIAS[0].id;

function pintaCategorias() {
  $('#catTabs').innerHTML = CATEGORIAS.map(c => `<button type="button" class="ptab" data-cat="${c.id}" aria-selected="${c.id === categoria}">${c.es} <em>${MENU.filter(m => m.c === c.id).length}</em></button>`).join('');
}

function pintaPlatillos() {
  $('#platillos').innerHTML = MENU.filter(m => m.c === categoria).map(m => `<li class="platillo${Datos.agotado(m) ? ' sin' : ''}" data-id="${esc(m.id)}">
    <span class="mini">${m.foto ? `<img src="${esc(rutaFoto(m.foto))}" alt="">` : MARCO}</span>
    <span class="nombre"><b>${esc(m.es)}</b><small>${esc(m.des)}</small></span>
    <label class="precio"><span>$</span><input type="number" min="0" step="0.01" inputmode="decimal" value="${Number(m.p).toFixed(2)}" aria-label="Precio de ${esc(m.es)}"></label>
    <span class="casillas"><label class="casilla chica"><input type="checkbox" ${m.vitrina ? 'checked' : ''} data-vitrina><span>Vitrina</span></label>
      <label class="casilla chica"><input type="checkbox" ${Datos.agotado(m) ? 'checked' : ''} data-agotado><span>Agotado hoy</span></label></span>
    <button type="button" class="btn btn-ghost" data-edita>Editar</button>
  </li>`).join('') || '<li class="vacio">No hay platillos en esta categoría.</li>';
}

async function guardaMenu(texto) {
  try {
    await Datos.guardaMenu(MENU);
    avisa(texto);
    return true;
  } catch {
    avisa('No se pudo guardar: la muestra ya no tiene espacio para otra foto.');
    await Datos.carga();
    return false;
  }
}

$('#catTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  categoria = b.dataset.cat;
  pintaCategorias(); pintaPlatillos();
});

$('#platillos').addEventListener('change', async e => {
  const m = MENU.find(x => x.id === e.target.closest('.platillo')?.dataset.id);
  if (!m) return;
  if (e.target.matches('[data-vitrina]')) {
    m.vitrina = e.target.checked;
    await guardaMenu(m.vitrina ? `${m.es}: en la vitrina` : `${m.es}: fuera de la vitrina`);
  } else if (e.target.matches('[data-agotado]')) {
    if (e.target.checked) m.agotado = Datos.hoy(); else delete m.agotado;
    e.target.closest('.platillo').classList.toggle('sin', e.target.checked);
    await guardaMenu(e.target.checked ? `${m.es}: agotado hoy` : `${m.es}: disponible otra vez`);
  } else if (e.target.matches('.precio input')) {
    const p = Number(e.target.value);
    if (!(p >= 0) || e.target.value === '') { e.target.value = Number(m.p).toFixed(2); return; }
    m.p = Math.round(p * 100) / 100;
    e.target.value = m.p.toFixed(2);
    await guardaMenu(`${m.es}: ${dinero(m.p)}`);
  }
});

/* editor de un platillo */
const editor = $('#editor');
let editando = null, fotoNueva = '';

function pintaFoto() {
  $('#eFotoMarco').innerHTML = fotoNueva ? `<img src="${esc(rutaFoto(fotoNueva))}" alt="">` : `${MARCO}<small>Sin foto</small>`;
  $('#eFotoQuita').hidden = !fotoNueva;
}

function abreEditor(m) {
  editando = m;
  fotoNueva = m?.foto || '';
  $('#editorTitulo').textContent = m ? 'Editar platillo' : 'Platillo nuevo';
  $('#eC').innerHTML = CATEGORIAS.map(c => `<option value="${c.id}">${c.es}</option>`).join('');
  $('#eEs').value = m?.es || '';
  $('#eEn').value = m?.en || '';
  $('#eDes').value = m?.des || '';
  $('#eDen').value = m?.den || '';
  $('#eP').value = m ? Number(m.p).toFixed(2) : '';
  $('#eC').value = m?.c || categoria;
  $('#eVitrina').checked = Boolean(m?.vitrina);
  $('#eBorra').hidden = !m;
  $('#eError').hidden = true;
  $('#eFoto').value = '';
  pintaFoto();
  editor.showModal();
}

$('#platillos').addEventListener('click', e => {
  if (!e.target.closest('[data-edita]')) return;
  abreEditor(MENU.find(x => x.id === e.target.closest('.platillo').dataset.id));
});
$('#nuevoPlatillo').addEventListener('click', () => abreEditor(null));
$('#editorCierra').addEventListener('click', () => editor.close());
$('#editorForm').addEventListener('input', () => { $('#eError').hidden = true; });
$('#ajustes').addEventListener('input', () => { $('#aError').hidden = true; });
editor.addEventListener('click', e => { if (e.target === editor) editor.close(); });

// La foto se achica antes de guardarla, para que el sitio cargue rápido.
function achica(archivo) {
  return new Promise((bien, mal) => {
    const img = new Image();
    const url = URL.createObjectURL(archivo);
    img.onload = () => {
      const k = Math.min(1, 720 / Math.max(img.width, img.height));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(img.width * k);
      lienzo.height = Math.round(img.height * k);
      lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
      URL.revokeObjectURL(url);
      bien(lienzo.toDataURL('image/jpeg', .78));
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('foto')); };
    img.src = url;
  });
}

$('#eFoto').addEventListener('change', async e => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  try { fotoNueva = await achica(archivo); pintaFoto(); } catch { avisa('Ese archivo no es una foto que se pueda abrir.'); }
});
$('#eFotoQuita').addEventListener('click', () => { fotoNueva = ''; $('#eFoto').value = ''; pintaFoto(); });

$('#editorForm').addEventListener('submit', async e => {
  e.preventDefault();
  const es = $('#eEs').value.trim(), precio = $('#eP').value;
  const falta = es.length < 2 ? ['Escribe el nombre del platillo.', '#eEs'] : (precio === '' || !(Number(precio) >= 0)) ? ['Escribe el precio.', '#eP'] : null;
  if (falta) {
    $('#eError').textContent = falta[0];
    $('#eError').hidden = false;
    $(falta[1]).focus();
    return;
  }
  const datos = {
    c: $('#eC').value, p: Math.round(Number(precio) * 100) / 100, es,
    en: $('#eEn').value.trim() || es, des: $('#eDes').value.trim(), den: $('#eDen').value.trim() || $('#eDes').value.trim(),
    vitrina: $('#eVitrina').checked, foto: fotoNueva,
  };
  if (editando) Object.assign(editando, datos); else MENU.push({ id: `n${Date.now().toString(36)}`, ...datos });
  categoria = datos.c;
  if (await guardaMenu(`${es}: guardado`)) editor.close();
  pintaCategorias(); pintaPlatillos();
});

$('#eBorra').addEventListener('click', async () => {
  if (!editando || !confirm(`¿Borrar «${editando.es}» del menú?`)) return;
  const nombre = editando.es;
  MENU = MENU.filter(x => x !== editando);
  await guardaMenu(`${nombre}: borrado`);
  editor.close();
  pintaCategorias(); pintaPlatillos();
});

/* ---------- ajustes ---------- */
const opcionesHora = (desde, hasta, elegida) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i)
  .map(h => `<option value="${h}" ${h === elegida ? 'selected' : ''}>${horaMin(h * 60)}</option>`).join('');

function pintaAjustes() {
  $('#aTel').value = telBonito(NEGOCIO.telefono);
  $('#aPedidos').checked = Boolean(NEGOCIO.pedidos);
  $('#aHorario').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const h = NEGOCIO.horario[d];
    return `<div class="dia" data-dia="${d}">
      <label class="casilla chica"><input type="checkbox" data-abre ${h ? 'checked' : ''}><span>${DIAS[d]}</span></label>
      <select data-desde aria-label="${DIAS[d]}: abre" ${h ? '' : 'disabled'}>${opcionesHora(5, 12, h ? h[0] : 8)}</select>
      <span class="a">a</span>
      <select data-hasta aria-label="${DIAS[d]}: cierra" ${h ? '' : 'disabled'}>${opcionesHora(13, 23, h ? h[1] : 20)}</select>
    </div>`;
  }).join('');
}

$('#aHorario').addEventListener('change', e => {
  if (!e.target.matches('[data-abre]')) return;
  $$('select', e.target.closest('.dia')).forEach(s => { s.disabled = !e.target.checked; });
});

$('#ajustes').addEventListener('submit', async e => {
  e.preventDefault();
  const digitos = $('#aTel').value.replace(/\D/g, '');
  const diez = digitos.length === 11 && digitos[0] === '1' ? digitos.slice(1) : digitos;
  if (diez.length !== 10) {
    $('#aError').textContent = 'Escribe el teléfono con sus 10 dígitos.';
    $('#aError').hidden = false;
    $('#aTel').focus();
    return;
  }
  $('#aError').hidden = true;
  const horario = {};
  $$('#aHorario .dia').forEach(fila => {
    horario[fila.dataset.dia] = $('[data-abre]', fila).checked ? [Number($('[data-desde]', fila).value), Number($('[data-hasta]', fila).value)] : null;
  });
  await Datos.guardaNegocio({ ...NEGOCIO, telefono: `+1${diez}`, pedidos: $('#aPedidos').checked, horario });
  pintaAjustes();
  avisa('Ajustes guardados');
});

$('#restablece').addEventListener('click', async () => {
  if (!confirm('¿Volver al menú, horario y teléfono del principio y borrar los pedidos de la muestra?')) return;
  await Datos.restablece();
  pintaTodo();
  avisa('Muestra restablecida');
});

/* ---------- arranque ---------- */
function pintaTodo() { pintaPedidos(); pintaCategorias(); pintaPlatillos(); pintaAjustes(); }

(async () => {
  await Datos.carga();
  $('#avisoMuestra').hidden = !Datos.muestra;
  pintaTodo();
  // Un pedido hecho en el sitio (otra pestaña) aparece solo.
  Datos.alCambiar(async llave => { if (llave.endsWith('pedidos')) pintaPedidos(); else { await Datos.carga(); pintaTodo(); } });
  setInterval(pintaPedidos, 30000);
})();
