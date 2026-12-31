/* AromadiPan · código QR hecho aquí mismo, sin bibliotecas ni servicios de afuera.
   Guarda el texto en bytes, con corrección de errores media (M) y tamaños 1 a 10: alcanza para 213 letras. */

const QR = (() => {
  const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26]; // palabras de corrección por bloque, según el tamaño
  const BLOQUES = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const bit = (x, i) => ((x >>> i) & 1) !== 0;

  // Cuántos cuadritos quedan para datos en un código de tamaño v.
  function crudos(v) {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  const capacidad = v => Math.floor(crudos(v) / 8) - ECC[v] * BLOQUES[v];

  /* ---------- corrección de errores (Reed-Solomon) ---------- */
  function mul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
    return z;
  }
  function divisor(grado) {
    const r = new Array(grado).fill(0);
    r[grado - 1] = 1;
    let raiz = 1;
    for (let i = 0; i < grado; i++) {
      for (let j = 0; j < grado; j++) { r[j] = mul(r[j], raiz); if (j + 1 < grado) r[j] ^= r[j + 1]; }
      raiz = mul(raiz, 2);
    }
    return r;
  }
  function resto(datos, div) {
    const r = div.map(() => 0);
    for (const b of datos) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); }
    return r;
  }

  // Devuelve el código como cuadrícula: true es un cuadrito oscuro.
  function matriz(texto) {
    const bytes = [...new TextEncoder().encode(texto)];
    let v = 1;
    while (v <= 10 && bytes.length * 8 + 4 + (v < 10 ? 8 : 16) > capacidad(v) * 8) v++;
    if (v > 10) throw new Error('El texto es muy largo para un código QR de este tipo.');

    /* ---------- el texto, en palabras de 8 bits ---------- */
    const cap = capacidad(v) * 8, bits = [];
    const pon = (valor, n) => { for (let i = n - 1; i >= 0; i--) bits.push((valor >>> i) & 1); };
    pon(4, 4);
    pon(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(b => pon(b, 8));
    pon(0, Math.min(4, cap - bits.length));
    pon(0, (8 - bits.length % 8) % 8);
    for (let relleno = 0xEC; bits.length < cap; relleno ^= 0xEC ^ 0x11) pon(relleno, 8);
    const datos = [];
    for (let i = 0; i < bits.length; i += 8) datos.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

    /* ---------- bloques con su corrección, intercalados ---------- */
    const nb = BLOQUES[v], ecc = ECC[v], total = Math.floor(crudos(v) / 8);
    const cortos = nb - total % nb, largoCorto = Math.floor(total / nb), div = divisor(ecc);
    const bloques = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const d = datos.slice(k, k + largoCorto - ecc + (i < cortos ? 0 : 1));
      k += d.length;
      const e = resto(d, div);
      if (i < cortos) d.push(0);
      bloques.push(d.concat(e));
    }
    const palabras = [];
    for (let i = 0; i < bloques[0].length; i++) bloques.forEach((b, j) => { if (i !== largoCorto - ecc || j >= cortos) palabras.push(b[i]); });

    /* ---------- la cuadrícula y sus marcas fijas ---------- */
    const n = v * 4 + 17;
    const m = Array.from({ length: n }, () => new Array(n).fill(false));
    const fija = Array.from({ length: n }, () => new Array(n).fill(false));
    const marca = (x, y, oscuro) => { m[y][x] = oscuro; fija[y][x] = true; };

    for (let i = 0; i < n; i++) { marca(6, i, i % 2 === 0); marca(i, 6, i % 2 === 0); }

    const esquina = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) marca(x, y, d !== 2 && d !== 4);
      }
    };
    esquina(3, 3); esquina(n - 4, 3); esquina(3, n - 4);

    const pos = [];
    if (v > 1) {
      const na = Math.floor(v / 7) + 2, paso = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2;
      pos.push(6);
      for (let p = n - 7; pos.length < na; p -= paso) pos.splice(1, 0, p);
    }
    const ult = pos.length - 1;
    pos.forEach((y, i) => pos.forEach((x, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === ult) || (i === ult && j === 0)) return; // ahí van las esquinas
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) marca(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));

    // Los 15 bits que dicen qué corrección y qué máscara lleva.
    const formato = mascara => {
      let r = mascara;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((mascara << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) marca(8, i, bit(b, i));
      marca(8, 7, bit(b, 6)); marca(8, 8, bit(b, 7)); marca(7, 8, bit(b, 8));
      for (let i = 9; i < 15; i++) marca(14 - i, 8, bit(b, i));
      for (let i = 0; i < 8; i++) marca(n - 1 - i, 8, bit(b, i));
      for (let i = 8; i < 15; i++) marca(8, n - 15 + i, bit(b, i));
      marca(8, n - 8, true);
    };
    formato(0);

    if (v >= 7) {
      let r = v;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3); marca(a, c, bit(b, i)); marca(c, a, bit(b, i)); }
    }

    /* ---------- los datos, en zigzag desde la esquina de abajo a la derecha ---------- */
    let k = 0;
    for (let der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const x = der - j, sube = ((der + 1) & 2) === 0, y = sube ? n - 1 - vert : vert;
        if (!fija[y][x] && k < palabras.length * 8) { m[y][x] = bit(palabras[k >>> 3], 7 - (k & 7)); k++; }
      }
    }

    /* ---------- la máscara que deja el código más fácil de leer ---------- */
    const MASCARAS = [
      (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0,
    ];
    const aplica = q => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fija[y][x] && MASCARAS[q](x, y)) m[y][x] = !m[y][x]; };
    const castigo = () => {
      let p = 0;
      const lineas = m.concat(m[0].map((_, x) => m.map(fila => fila[x])));
      for (const l of lineas) {
        let seguidos = 1;
        for (let i = 1; i <= n; i++) {
          if (i < n && l[i] === l[i - 1]) seguidos++;
          else { if (seguidos >= 5) p += seguidos - 2; seguidos = 1; }
        }
        const s = l.map(o => (o ? '1' : '0')).join('');
        for (const patron of ['10111010000', '00001011101']) for (let i = s.indexOf(patron); i >= 0; i = s.indexOf(patron, i + 1)) p += 40;
      }
      for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      const oscuros = m.flat().filter(Boolean).length;
      return p + Math.floor(Math.abs(oscuros * 20 - n * n * 10) / (n * n)) * 10;
    };
    let mejor = 0, minimo = Infinity;
    for (let q = 0; q < 8; q++) {
      aplica(q); formato(q);
      const c = castigo();
      if (c < minimo) { minimo = c; mejor = q; }
      aplica(q);
    }
    aplica(mejor); formato(mejor);
    return m;
  }

  // El código como dibujo SVG, con su margen blanco de 4 cuadritos.
  function svg(texto, { margen = 4, tinta = '#000', fondo = '#fff' } = {}) {
    const m = matriz(texto), t = m.length + margen * 2;
    let d = '';
    m.forEach((fila, y) => fila.forEach((oscuro, x) => { if (oscuro) d += `M${x + margen} ${y + margen}h1v1h-1z`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="${t}" height="${t}" fill="${fondo}"/><path d="${d}" fill="${tinta}"/></svg>`;
  }

  return { matriz, svg };
})();
