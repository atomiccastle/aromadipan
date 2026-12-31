/* AromadiPan · DÓNDE SE GUARDAN LOS PEDIDOS Y LOS CAMBIOS DEL PANEL

   MODO DE MUESTRA: todo se guarda en este navegador (localStorage). Sirve para enseñar cómo
   funciona: un pedido hecho en el sitio aparece en el panel abierto en el mismo navegador,
   pero NO le llega a nadie más.

   Para recibir pedidos de verdad, este archivo se cambia por la versión conectada a una base
   de datos (Supabase). Las funciones se llaman igual y ya contestan con promesas, así que el
   sitio y el panel no cambian. */

const Datos = (() => {
  const LLAVE = { menu: 'adp-menu', negocio: 'adp-negocio', pedidos: 'adp-pedidos' };
  const copia = x => JSON.parse(JSON.stringify(x));
  const BASE = { menu: copia(MENU), negocio: copia(NEGOCIO) };

  const lee = (k, porOmision) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v ?? porOmision; } catch { return porOmision; }
  };
  const pon = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  return {
    muestra: true,

    // Trae el menú y los ajustes guardados; si no hay, quedan los de contenido.js.
    async carga() {
      MENU = lee(LLAVE.menu, copia(BASE.menu));
      NEGOCIO = { ...copia(BASE.negocio), ...lee(LLAVE.negocio, {}) };
    },

    // «Agotado hoy» vale solo el día en que se marcó (en hora de la panadería): al otro día el platillo vuelve solo.
    hoy() { return new Intl.DateTimeFormat('en-CA', { timeZone: NEGOCIO.zona }).format(new Date()); },
    agotado(m) { return Boolean(m && m.agotado && m.agotado === this.hoy()); },

    async guardaMenu(menu) { pon(LLAVE.menu, menu); MENU = menu; },
    async guardaNegocio(negocio) { pon(LLAVE.negocio, negocio); NEGOCIO = negocio; },

    async pedidos() { return lee(LLAVE.pedidos, []); },

    async creaPedido(pedido) {
      const todos = lee(LLAVE.pedidos, []);
      const nuevo = { ...pedido, num: 101 + todos.length, estado: 'nuevo', creado: Date.now() };
      pon(LLAVE.pedidos, [nuevo, ...todos]);
      return nuevo;
    },

    async cambiaEstado(num, estado) {
      pon(LLAVE.pedidos, lee(LLAVE.pedidos, []).map(p => (p.num === num ? { ...p, estado } : p)));
    },

    // Vuelve al menú, horario y pedidos con los que empezó la muestra.
    async restablece() {
      Object.values(LLAVE).forEach(k => localStorage.removeItem(k));
      MENU = copia(BASE.menu);
      NEGOCIO = copia(BASE.negocio);
    },

    // Avisa cuando otra pestaña cambia algo (el sitio hace un pedido, el panel cambia un precio).
    alCambiar(avisa) {
      window.addEventListener('storage', e => { if (Object.values(LLAVE).includes(e.key)) avisa(e.key); });
    },
  };
})();
