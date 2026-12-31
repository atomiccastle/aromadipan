/* AromadiPan · CONTENIDO DEL SITIO
   Este es el único archivo que hay que tocar para poner al día el sitio:
   horario, menú y precios, fotos de la galería y publicaciones de Instagram.
   Cada platillo es un renglón: p es el precio, es/en el nombre, des/den la descripción;
   vitrina: true lo pone en el carrusel de arriba; foto es el nombre del archivo en la carpeta fotos.
   agotado lo pone el panel con la casilla «Agotado hoy»: guarda la fecha y solo cuenta ese día. Con el panel (panel.html) esto se cambia sin abrir el archivo.
   Para quitar un platillo se borra su renglón; para agregar uno se copia un renglón y se cambia (el id no se repite). */


let NEGOCIO = {
  zona: 'America/Chicago',
  telefono: '+17865993120',
  // true = el sitio recibe pedidos para recoger; false = solo enseña el menú.
  pedidos: true,
  // 0 = domingo … 6 = sábado. Horas de apertura y cierre (ficha de Apple Maps). Un día cerrado se escribe null.
  horario: { 0: [9, 20], 1: [8, 20], 2: [8, 20], 3: [8, 20], 4: [8, 20], 5: [8, 20], 6: [8, 20] },
};

const CATEGORIAS = [
  { id: 'pan', es: 'Panadería', en: 'Bakery' },
  { id: 'emp', es: 'Empanadas y pastelitos', en: 'Empanadas & pastelitos' },
  { id: 'cach', es: 'Cachitos y tequeños', en: 'Cachitos & tequeños' },
  { id: 'plato', es: 'Platos y pizzas', en: 'Meals & pizza' },
  { id: 'dulce', es: 'Postres y bebidas', en: 'Desserts & drinks' },
];

// Nombres y precios: menú de entrega de AromadiPan en DoorDash (30-dic-2026).
let MENU = [
  { id: 'jamon15', vitrina: true, foto: 'pan-de-jamon.jpg', c: 'pan', p: 19.0, es: 'Pan de jamón · 15 cm', en: 'Ham bread · 15 cm', des: 'Jamón y queso enrollados en la masa. Tamaño individual.', den: 'Ham and cheese rolled into the dough. Small size.' },
  { id: 'jamon35', c: 'pan', p: 35.0, es: 'Pan de jamón · 35 cm', en: 'Ham bread · 35 cm', des: 'El mismo pan en tamaño familiar.', den: 'The same loaf, family size.' },
  { id: 'guayaba', c: 'pan', p: 13.0, es: 'Pan de guayaba', en: 'Guava bread', des: 'Relleno de guayaba. Tamaño familiar, 30 cm.', den: 'Filled with guava. Family size, 30 cm.' },
  { id: 'arequipe', c: 'pan', p: 13.0, es: 'Pan de arequipe', en: 'Arequipe bread', des: 'Pan suave con arequipe.', den: 'Soft bread swirled with arequipe caramel.' },
  { id: 'panqueso', c: 'pan', p: 16.0, es: 'Pan de queso', en: 'Cheese bread', des: 'Con queso por dentro y por encima.', den: 'Cheese inside and on top.' },
  { id: 'golfrallado', c: 'pan', p: 9.75, es: 'Golfeados con queso rallado', en: 'Golfeados with grated cheese', des: 'Espirales dulces con queso rallado encima.', den: 'Sweet spiral rolls topped with grated cheese.' },
  { id: 'golfmano', vitrina: true, c: 'pan', p: 11.05, es: 'Golfeados con queso de mano', en: 'Golfeados with queso de mano', des: 'Espirales dulces con queso de mano venezolano.', den: 'Sweet spiral rolls with Venezuelan queso de mano.' },
  { id: 'campesino', c: 'pan', p: 6.05, es: 'Pan campesino', en: 'Country bread', des: 'Tamaño familiar, 30 cm.', den: 'Family size, 30 cm.' },
  { id: 'frances', c: 'pan', p: 6.05, es: 'Pan francés', en: 'French bread', des: '6 unidades.', den: '6 pieces.' },
  { id: 'pandulce', c: 'pan', p: 12.87, es: 'Pan dulce', en: 'Sweet bread', des: '9 unidades.', den: '9 pieces.' },
  { id: 'quesadilla', c: 'pan', p: 5.0, es: 'Quesadillas', en: 'Quesadillas', des: 'Pan horneado relleno de queso, con costra de queso dorado.', den: 'Baked bread filled with cheese, with a golden cheese crust.' },
  { id: 'galhuevo', c: 'pan', p: 6.5, es: 'Galletas de huevo', en: 'Egg cookies', des: 'Suaves y apenas dulces.', den: 'Soft and lightly sweet.' },
  { id: 'pastaseca', c: 'pan', p: 5.3, es: 'Galletas pasta seca', en: 'Pasta seca cookies', des: 'Paquete.', den: 'Pack.' },

  { id: 'combo', vitrina: true, c: 'emp', p: 12.0, es: 'Combo de empanadas', en: 'Empanada combo', des: '3 empanadas de pollo o carne molida y 2 tequeños.', den: '3 chicken or ground beef empanadas and 2 tequeños.' },
  { id: 'empmechada', c: 'emp', p: 4.9, es: 'Empanada de carne mechada', en: 'Shredded beef empanada', des: 'Carne mechada.', den: 'Shredded beef.' },
  { id: 'emppollo', c: 'emp', p: 4.9, es: 'Empanada de pollo', en: 'Chicken empanada', des: 'Pollo sazonado.', den: 'Seasoned chicken.' },
  { id: 'empqueso', c: 'emp', p: 4.9, es: 'Empanada de queso', en: 'Cheese empanada', des: 'Queso derretido.', den: 'Melted cheese.' },
  { id: 'empmaiz', c: 'emp', p: 4.9, es: 'Empanada de queso, maíz y tocino', en: 'Cheese, corn & bacon empanada', des: 'Queso, maíz y tocino.', den: 'Cheese, corn and bacon.' },
  { id: 'emppapa', c: 'emp', p: 4.9, es: 'Empanada de papa y queso', en: 'Potato & cheese empanada', des: 'Papa sazonada y queso.', den: 'Seasoned potato and cheese.' },
  { id: 'emppabellon', c: 'emp', p: 7.8, es: 'Empanada de pabellón', en: 'Pabellón empanada', des: 'Carne mechada, caraotas negras, queso blanco y plátano.', den: 'Shredded beef, black beans, white cheese and plantain.' },
  { id: 'pastcarne', c: 'emp', p: 3.8, es: 'Pastelito de carne molida', en: 'Ground beef pastelito', des: 'Carne sazonada con especias y vegetales.', den: 'Ground beef seasoned with spices and vegetables.' },
  { id: 'pastpollo', c: 'emp', p: 3.8, es: 'Pastelito de pollo', en: 'Chicken pastelito', des: 'Pollo desmenuzado con especias y vegetales.', den: 'Shredded chicken with spices and vegetables.' },
  { id: 'pastjamon', c: 'emp', p: 3.8, es: 'Pastelito de jamón y queso', en: 'Ham & cheese pastelito', des: 'Jamón cocido y queso.', den: 'Ham and cheese.' },
  { id: 'pastqueso', c: 'emp', p: 3.8, es: 'Pastelito de queso', en: 'Cheese pastelito', des: 'Queso.', den: 'Cheese.' },
  { id: 'pastpizza', c: 'emp', p: 3.8, es: 'Pastelito de pizza', en: 'Pizza pastelito', des: 'Queso mozzarella y salsa de pizza.', den: 'Mozzarella and pizza sauce.' },

  { id: 'cachjamon', vitrina: true, c: 'cach', p: 7.5, es: 'Cachito de jamón y queso crema', en: 'Ham & cream cheese cachito', des: 'Hojaldre relleno de jamón ahumado y queso crema.', den: 'Puff pastry filled with smoked ham and cream cheese.' },
  { id: 'cachpollo', c: 'cach', p: 7.8, es: 'Cachito de pollo', en: 'Chicken cachito', des: 'Hojaldre relleno de pollo.', den: 'Puff pastry filled with chicken.' },
  { id: 'cachchamp', c: 'cach', p: 7.5, es: 'Cachito de champiñón y queso', en: 'Mushroom & cheese cachito', des: 'Hojaldre relleno de champiñones y queso.', den: 'Puff pastry filled with mushrooms and cheese.' },
  { id: 'cachguayaba', c: 'cach', p: 5.5, es: 'Cachito de guayaba y queso crema', en: 'Guava & cream cheese cachito', des: 'Hojaldre relleno de guayaba y queso crema.', den: 'Puff pastry filled with guava and cream cheese.' },
  { id: 'teq50', c: 'cach', p: 50.0, es: 'Tequeños congelados', en: 'Frozen tequeños', des: '50 unidades, para freír en casa.', den: '50 pieces, to fry at home.' },

  { id: 'pabellon', c: 'plato', p: 19.5, es: 'Pabellón', en: 'Pabellón', des: 'El plato criollo venezolano: carne mechada, caraotas negras, arroz y plátano.', den: 'The classic Venezuelan plate: shredded beef, black beans, rice and plantain.' },
  { id: 'sopa', vitrina: true, foto: 'sopa.jpg', c: 'plato', p: 19.5, es: 'Sopa de costilla', en: 'Beef rib soup', des: 'Sopa de costilla de res.', den: 'Beef rib soup.' },
  { id: 'morcombo', c: 'plato', p: 12.0, es: 'Combo morocho', en: 'Morocho combo', des: 'Pan francés con jamón ahumado, queso blanco, salsa tradicional, tomate y lechuga, y 2 tequeños.', den: 'French bread with smoked ham, white cheese, traditional sauce, tomato and lettuce, plus 2 tequeños.' },
  { id: 'morregular', c: 'plato', p: 12.98, es: 'Morocho regular', en: 'Regular morocho', des: 'Dos panes franceses con queso blanco, jamón ahumado y salsa tradicional.', den: 'Two French breads with white cheese, smoked ham and traditional sauce.' },
  { id: 'pizzapep', c: 'plato', p: 18.5, es: 'Pizza de pepperoni', en: 'Pepperoni pizza', des: 'Pepperoni, mozzarella y salsa de tomate.', den: 'Pepperoni, mozzarella and tomato sauce.' },
  { id: 'pizzamaiz', c: 'plato', p: 19.5, es: 'Pizza de tocino y maíz', en: 'Bacon & corn pizza', des: 'Tocino, maíz dulce y queso.', den: 'Bacon, sweet corn and cheese.' },
  { id: 'pizzaveg', c: 'plato', p: 22.5, es: 'Pizza vegetariana', en: 'Veggie pizza', des: 'Pimentón, champiñones, aceitunas negras, cebolla y maíz.', den: 'Bell peppers, mushrooms, black olives, onion and corn.' },

  { id: 'milhojas', vitrina: true, c: 'dulce', p: 6.5, es: 'Milhojas', en: 'Mil hojas', des: 'Capas de hojaldre con crema pastelera y dulce de leche.', den: 'Layers of puff pastry with pastry cream and dulce de leche.' },
  { id: 'beso', c: 'dulce', p: 9.0, es: 'Beso de ángel', en: 'Beso de ángel', des: 'Postre venezolano.', den: 'Venezuelan dessert.' },
  { id: 'tortapina', c: 'dulce', p: 7.7, es: 'Torta de piña', en: 'Pineapple cake', des: 'Con piña caramelizada.', den: 'With caramelized pineapple.' },
  { id: 'tortachoc', c: 'dulce', p: 7.0, es: 'Torta de chocolate', en: 'Chocolate cake', des: 'Porción.', den: 'Slice.' },
  { id: 'malta', c: 'dulce', p: 4.09, es: 'Malta Polar', en: 'Malta Polar', des: 'La malta venezolana.', den: 'The Venezuelan malt drink.' },
  { id: 'fanta', c: 'dulce', p: 3.25, es: 'Fanta de naranja', en: 'Orange Fanta', des: 'Refresco.', den: 'Soda.' },
];

const CINTA = ['pan de jamón', 'cachitos', 'tequeños', 'golfeados', 'empanadas', 'pan de guayaba', 'pabellón', 'milhojas', 'morochos', 'beso de ángel', 'pastelitos', 'malta'];

// Galería: cuando haya fotos, se suben a la carpeta fotos/ y se escribe el nombre del archivo en foto.
const GALERIA = [
  { es: 'Mini pan de jamón y hallaca', en: 'Mini ham bread and hallaca', foto: 'pan-de-jamon-y-hallaca.jpg' },
  { es: 'Sopa de costilla', en: 'Beef rib soup', foto: 'sopa.jpg' },
  { es: 'Club house', en: 'Club house', foto: 'club-house.jpg' },
  { es: 'Cachapa', en: 'Cachapa', foto: 'cachapa.jpg' },
  { es: 'Cachapa, club house y arepitas de pernil', en: 'Cachapa, club house and pork arepitas', foto: 'mesa.jpg' },
  { es: 'Pizza', en: 'Pizza', foto: 'pizza.jpg' },
];

// Instagram: publicaciones de @aromadipan_chicago que se muestran en el sitio. Cada una abre la publicación en Instagram.
// Se ponen a mano (dirección, foto, texto y fecha) porque hoy la cuenta no deja incrustar sus publicaciones:
// Instagram contesta que el enlace no sirve. Si la panadería enciende ese permiso, pueden salir solas.
const INSTAGRAM = [
  { url: 'https://www.instagram.com/aromadipan_chicago/reel/De0D1S8ptfu/', foto: 'insta-mesa.jpg', es: 'Cachapa, club house y arepitas de pernil', en: 'Cachapa, club house and pork arepitas', fecha: 'Reel · octubre de 2026', date: 'Reel · October 2026' },
  { url: 'https://www.instagram.com/aromadipan_chicago/reel/Dcos37qpkfZ/', foto: 'insta-pizza.jpg', es: 'Pizza recién salida del horno', en: 'Pizza fresh out of the oven', fecha: 'Reel · agosto de 2026', date: 'Reel · August 2026' },
  { url: 'https://www.instagram.com/aromadipan_chicago/p/DcoRAUvxlrP/', foto: 'insta-hallaca.jpg', es: 'Hallaca y mini pan de jamón', en: 'Hallaca and mini ham bread', fecha: 'Foto · agosto de 2026', date: 'Photo · August 2026' },
];
