# AromadiPan · propuesta de sitio

Propuesta de sitio web para AromadiPan, panadería venezolana en 4959 N Kedzie Ave, Chicago, IL 60625.
Todavía no es su sitio oficial: lleva un aviso arriba y no aparece en buscadores (`noindex`) hasta que la panadería lo apruebe.

## Qué trae

- **Sitio** (`index.html`), en español e inglés, pensado primero para teléfono: estado «Abierto / Cerrado» en vivo con la hora de Chicago, la vitrina que gira al bajar, menú por categorías, pedido para recoger, galería, Instagram, mapa y contacto.
- **Panel de la panadería** (`panel.html`): pedidos (aceptar, preparar, listo, entregado), menú (precios, fotos, qué sale en la vitrina, «Agotado hoy», platillos nuevos) y ajustes (teléfono, horario, encender o apagar los pedidos).

No necesita instalación ni compilar: son archivos sueltos que se publican tal cual en GitHub Pages.

## Archivos

| Archivo | Para qué |
| --- | --- |
| `contenido.js` | Lo que cambia: horario, teléfono, menú, galería y publicaciones de Instagram |
| `datos.js` | Dónde se guardan el menú, los ajustes y los pedidos |
| `index.html`, `app.js`, `styles.css` | El sitio |
| `panel.html`, `panel.js`, `panel.css` | El panel |
| `qr.html`, `qr.js` | Hoja para imprimir con el código QR del menú (el código se arma solo con la dirección donde esté publicado el sitio) |
| `fotos/` | Las fotos |

«Agotado hoy» vale solo el día en que se marca (hora de Chicago): al otro día el platillo vuelve a la venta solo.

## Modo de muestra

Hoy todo se guarda en el navegador donde se abre (no hay servidor). Un pedido hecho en el sitio aparece en el panel solo si se abre en el mismo navegador, y la panadería no recibe nada. Sirve para enseñar cómo funciona.

Para recibir pedidos de verdad hace falta una base de datos en línea (por ejemplo Supabase, que tiene plan gratis) y que el panel pida contraseña. Solo cambia `datos.js`: el sitio y el panel ya le hablan con las mismas funciones (`carga`, `guardaMenu`, `guardaNegocio`, `pedidos`, `creaPedido`, `cambiaEstado`).

## De dónde salen los datos (hay que confirmarlos con la panadería)

- Dirección, teléfono y horario: su ficha de Apple Maps.
- Menú y precios: su menú de entrega en DoorDash, consultado el 30 de diciembre de 2026. En la tienda pueden ser distintos.
- Frase de portada: la de su perfil de Instagram, `@aromadipan_chicago`.
- Logo del encabezado: su foto de perfil de Instagram (150 px, lo más grande que da Instagram). Para usarlo en grande hace falta el archivo original de la panadería.
- Fotos: de su Instagram. Una foto y cuadros de cuatro de sus videos, recortados y con ajuste de contraste, color y nitidez. No hay comida inventada ni imágenes hechas con IA. Antes de publicar hace falta el permiso de la panadería para usarlas, y conviene cambiarlas por fotos en su tamaño original: las que salen de video son chicas.

Para poner una foto a un platillo: desde el panel (Menú → Editar), o en `contenido.js` con `foto: 'nombre.jpg'` y el archivo en `fotos/`.

## Antes de entregar

- Quitar la franja de «Propuesta de diseño» y la etiqueta `noindex` de `index.html` y `panel.html`.
- Confirmar con la panadería teléfono, horario, precios y las descripciones del pabellón y el beso de ángel.
- Conectar los pedidos reales y la contraseña del panel.
- Configurar el dominio.
