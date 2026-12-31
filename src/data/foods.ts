import type { FoodCategory, FoodItem } from '../types.js';

/**
 * Base de alimentos de Núcleo. Valores aproximados por 100 g (o 100 ml en
 * bebidas), tomados de tablas de composición de referencia (USDA FoodData
 * Central) y redondeados. Las carnes, granos y legumbres van cocidos, salvo
 * que el nombre diga lo contrario.
 *
 * Formato compacto: [id, nombre, categoría, kcal, proteína, carbohidratos,
 * grasas, porciones]. Las porciones son "etiqueta:gramos" separadas por "|".
 */
type Row = [string, string, FoodCategory, number, number, number, number, string];

const ROWS: Row[] = [
  /* ------------------------------ Proteínas ------------------------------ */
  ['pollo-pechuga', 'Pechuga de pollo a la plancha (sin piel)', 'proteinas', 165, 31, 0, 3.6, '1 filete mediano:120|1 palma de la mano:100'],
  ['pollo-muslo', 'Muslo / trutro de pollo asado (sin piel)', 'proteinas', 209, 26, 0, 10.9, '1 muslo:85'],
  ['pollo-asado-piel', 'Pollo asado con piel', 'proteinas', 239, 27.3, 0, 13.6, '1 presa:120|1/4 de pollo:250'],
  ['pollo-frito', 'Pollo frito apanado', 'proteinas', 260, 24, 9, 14, '1 presa:140'],
  ['pavo-pechuga', 'Pechuga de pavo asada', 'proteinas', 135, 30, 0, 1, '1 filete:120'],
  ['res-magra', 'Bistec / filete de res magro a la plancha', 'proteinas', 190, 29, 0, 8, '1 bistec:150|1 palma de la mano:100'],
  ['res-grasa', 'Asado / entraña / costilla de res', 'proteinas', 290, 24, 0, 21, '1 porción:150'],
  ['res-molida-90', 'Carne molida 90/10 cocida', 'proteinas', 217, 26.1, 0, 11.8, '1 porción:120|1 taza:140'],
  ['res-molida-80', 'Carne molida 80/20 cocida', 'proteinas', 254, 25.7, 0, 16.1, '1 porción:120|1 taza:140'],
  ['cerdo-lomo', 'Lomo de cerdo asado', 'proteinas', 143, 26, 0, 3.5, '1 porción:120'],
  ['cerdo-chuleta', 'Chuleta de cerdo a la plancha', 'proteinas', 221, 27, 0, 12, '1 chuleta:130'],
  ['jamon', 'Jamón cocido', 'proteinas', 130, 17, 2, 6, '1 lámina:20'],
  ['jamon-pavo', 'Jamón de pavo', 'proteinas', 104, 17, 3.5, 2, '1 lámina:20'],
  ['salchicha', 'Salchicha / vienesa', 'proteinas', 290, 11, 3, 26, '1 unidad:45'],
  ['chorizo', 'Chorizo', 'proteinas', 455, 24, 2, 38, '1 unidad:75'],
  ['tocino', 'Tocino frito', 'proteinas', 541, 37, 1.4, 42, '1 lonja:8'],
  ['atun-agua', 'Atún en agua (escurrido)', 'proteinas', 116, 25.5, 0, 0.8, '1 lata escurrida:120|1/2 lata:60'],
  ['atun-aceite', 'Atún en aceite (escurrido)', 'proteinas', 198, 29, 0, 8.2, '1 lata escurrida:120|1/2 lata:60'],
  ['salmon', 'Salmón a la plancha', 'proteinas', 206, 22, 0, 12.4, '1 filete:150'],
  ['pescado-blanco', 'Pescado blanco a la plancha (merluza, tilapia, reineta)', 'proteinas', 128, 26, 0, 2.7, '1 filete:150'],
  ['sardinas', 'Sardinas en aceite (escurridas)', 'proteinas', 208, 24.6, 0, 11.5, '1 lata:90'],
  ['camarones', 'Camarones cocidos', 'proteinas', 99, 24, 0.2, 0.3, '1 taza:145|10 unidades:60'],
  ['huevo', 'Huevo entero', 'proteinas', 143, 12.6, 0.7, 9.5, '1 huevo grande:50|1 huevo mediano:44'],
  ['huevo-clara', 'Clara de huevo', 'proteinas', 52, 10.9, 0.7, 0.2, '1 clara:33'],
  ['huevo-frito', 'Huevo frito', 'proteinas', 196, 13.6, 0.8, 15, '1 huevo:46'],
  ['huevo-revuelto', 'Huevos revueltos', 'proteinas', 149, 10, 1.6, 11, '2 huevos:120'],
  ['tofu', 'Tofu firme', 'proteinas', 144, 17.3, 2.8, 8.7, '1 porción:100'],

  /* ------------------------------- Lácteos ------------------------------- */
  ['leche-entera', 'Leche entera', 'lacteos', 61, 3.2, 4.8, 3.3, '1 vaso:200|1 taza:240'],
  ['leche-semi', 'Leche semidescremada', 'lacteos', 46, 3.3, 4.8, 1.6, '1 vaso:200|1 taza:240'],
  ['leche-descremada', 'Leche descremada', 'lacteos', 34, 3.4, 5, 0.1, '1 vaso:200|1 taza:240'],
  ['leche-almendra', 'Bebida de almendra sin azúcar', 'lacteos', 15, 0.6, 0.3, 1.2, '1 vaso:200|1 taza:240'],
  ['yogur-natural', 'Yogur natural', 'lacteos', 61, 3.5, 4.7, 3.3, '1 pote:125|1 taza:245'],
  ['yogur-sabor', 'Yogur con sabor (azucarado)', 'lacteos', 85, 3.5, 15, 1.5, '1 pote:125'],
  ['yogur-griego-0', 'Yogur griego natural 0 %', 'lacteos', 59, 10.2, 3.6, 0.4, '1 pote:150|1 taza:225'],
  ['yogur-griego', 'Yogur griego natural entero', 'lacteos', 97, 9, 4, 5, '1 pote:150|1 taza:225'],
  ['queso-fresco', 'Queso fresco / quesillo', 'lacteos', 190, 17, 3, 12, '1 rebanada:30'],
  ['queso-gauda', 'Queso gauda / mantecoso', 'lacteos', 356, 25, 2.2, 27.4, '1 lámina:20'],
  ['queso-mozzarella', 'Queso mozzarella', 'lacteos', 300, 22, 2.2, 22.4, '1 lámina:20|1/2 taza rallado:56'],
  ['queso-parmesano', 'Queso parmesano rallado', 'lacteos', 431, 38, 4.1, 29, '1 cucharada:5'],
  ['queso-cottage', 'Queso cottage', 'lacteos', 98, 11.1, 3.4, 4.3, '1/2 taza:113|1 taza:226'],
  ['queso-crema', 'Queso crema', 'lacteos', 342, 6, 4, 34, '1 cucharada:15'],
  ['crema-leche', 'Crema de leche', 'lacteos', 340, 2.8, 2.8, 36, '1 cucharada:15'],

  /* ------------------------ Cereales y tubérculos ------------------------ */
  ['arroz-blanco', 'Arroz blanco cocido', 'cereales', 130, 2.7, 28.2, 0.3, '1 taza:158|1/2 taza:79|1 cucharón:100'],
  ['arroz-integral', 'Arroz integral cocido', 'cereales', 123, 2.7, 25.6, 1, '1 taza:200|1/2 taza:100'],
  ['pasta', 'Fideos / pasta cocida', 'cereales', 158, 5.8, 30.9, 0.9, '1 taza:140|1 plato:250'],
  ['pasta-integral', 'Pasta integral cocida', 'cereales', 149, 6, 30, 1.7, '1 taza:140|1 plato:250'],
  ['quinoa', 'Quinoa cocida', 'cereales', 120, 4.4, 21.3, 1.9, '1 taza:185|1/2 taza:92'],
  ['avena', 'Avena en hojuelas (cruda)', 'cereales', 379, 13.2, 67.7, 6.5, '1/2 taza:40|1 cucharada:10'],
  ['pan-blanco', 'Pan blanco (marraqueta, batido, francés)', 'cereales', 270, 9, 55, 2.5, '1 marraqueta:100|1 pan pequeño:40'],
  ['pan-molde', 'Pan de molde blanco', 'cereales', 266, 8, 49, 3.3, '1 rebanada:28'],
  ['pan-integral', 'Pan de molde integral', 'cereales', 252, 12.4, 43, 3.5, '1 rebanada:32'],
  ['tortilla-trigo', 'Tortilla de harina de trigo', 'cereales', 306, 8.2, 49.4, 8, '1 unidad (20 cm):45'],
  ['tortilla-maiz', 'Tortilla de maíz', 'cereales', 218, 5.7, 44.6, 2.9, '1 unidad:26'],
  ['arepa', 'Arepa de maíz (sin relleno)', 'cereales', 170, 3.8, 36, 1.2, '1 arepa mediana:110'],
  ['galleta-arroz', 'Galletas de arroz', 'cereales', 387, 8.2, 81.5, 2.8, '1 unidad:9'],
  ['cereal-maiz', 'Cereal de maíz (tipo corn flakes)', 'cereales', 357, 7.5, 84, 0.4, '1 taza:28'],
  ['granola', 'Granola', 'cereales', 471, 10.5, 64, 20, '1/4 taza:30|1/2 taza:60'],
  ['papa-cocida', 'Papa cocida', 'cereales', 87, 1.9, 20.1, 0.1, '1 papa mediana:150|1 taza en cubos:156'],
  ['pure-papas', 'Puré de papas (con leche y mantequilla)', 'cereales', 113, 2, 16.9, 4.2, '1 taza:210|1/2 taza:105'],
  ['papas-fritas', 'Papas fritas', 'cereales', 312, 3.4, 41, 15, '1 porción mediana:117|1 porción grande:154'],
  ['camote', 'Camote / batata asada', 'cereales', 90, 2, 20.7, 0.2, '1 unidad mediana:114'],
  ['yuca', 'Yuca cocida', 'cereales', 125, 1, 30, 0.3, '1 trozo:100'],
  ['choclo', 'Choclo / elote / maíz dulce cocido', 'cereales', 96, 3.4, 21, 1.5, '1 mazorca:100|1/2 taza de granos:82'],
  ['patacon', 'Plátano verde frito (patacón, tostón)', 'cereales', 309, 1.5, 49.2, 11.8, '1 porción:100'],
  ['platano-maduro', 'Plátano maduro cocido', 'cereales', 116, 0.8, 31, 0.2, '1/2 plátano:90'],

  /* ------------------------------ Legumbres ------------------------------ */
  ['lentejas', 'Lentejas cocidas', 'legumbres', 116, 9, 20.1, 0.4, '1 taza:198|1 plato:300'],
  ['porotos-negros', 'Porotos / frijoles negros cocidos', 'legumbres', 132, 8.9, 23.7, 0.5, '1 taza:172|1 plato:300'],
  ['porotos-rojos', 'Porotos / frijoles rojos cocidos', 'legumbres', 127, 8.7, 22.8, 0.5, '1 taza:177|1 plato:300'],
  ['garbanzos', 'Garbanzos cocidos', 'legumbres', 164, 8.9, 27.4, 2.6, '1 taza:164|1/2 taza:82'],
  ['hummus', 'Hummus', 'legumbres', 166, 7.9, 14.3, 9.6, '1 cucharada:15|2 cucharadas:30'],
  ['edamame', 'Edamame', 'legumbres', 121, 11.9, 8.9, 5.2, '1 taza:155'],

  /* ------------------------------ Verduras ------------------------------- */
  ['lechuga', 'Lechuga', 'verduras', 15, 1.4, 2.9, 0.2, '1 taza:47|1 plato de ensalada:100'],
  ['tomate', 'Tomate', 'verduras', 18, 0.9, 3.9, 0.2, '1 tomate mediano:123'],
  ['pepino', 'Pepino', 'verduras', 15, 0.7, 3.6, 0.1, '1 pepino:200|1/2 taza en rodajas:52'],
  ['zanahoria', 'Zanahoria', 'verduras', 41, 0.9, 9.6, 0.2, '1 zanahoria mediana:61|1 taza rallada:110'],
  ['brocoli', 'Brócoli cocido', 'verduras', 35, 2.4, 7.2, 0.4, '1 taza:156'],
  ['coliflor', 'Coliflor cocida', 'verduras', 23, 1.8, 4.1, 0.5, '1 taza:124'],
  ['espinaca', 'Espinaca cruda', 'verduras', 23, 2.9, 3.6, 0.4, '1 taza:30'],
  ['cebolla', 'Cebolla', 'verduras', 40, 1.1, 9.3, 0.1, '1 cebolla mediana:110'],
  ['pimenton', 'Pimentón / pimiento', 'verduras', 31, 1, 6, 0.3, '1 unidad:120'],
  ['zapallo-italiano', 'Zapallo italiano / calabacín', 'verduras', 17, 1.2, 3.1, 0.3, '1 unidad:200'],
  ['zapallo', 'Zapallo / calabaza', 'verduras', 26, 1, 6.5, 0.1, '1 taza en cubos:116'],
  ['champinones', 'Champiñones', 'verduras', 22, 3.1, 3.3, 0.3, '1 taza:70'],
  ['porotos-verdes', 'Porotos verdes / ejotes cocidos', 'verduras', 35, 1.9, 7.9, 0.3, '1 taza:125'],
  ['betarraga', 'Betarraga / remolacha cocida', 'verduras', 44, 1.7, 10, 0.2, '1 taza:170'],
  ['repollo', 'Repollo', 'verduras', 25, 1.3, 5.8, 0.1, '1 taza:89'],
  ['palta', 'Palta / aguacate', 'verduras', 160, 2, 8.5, 14.7, '1/2 palta:100|1 cucharada:15'],

  /* ------------------------------- Frutas -------------------------------- */
  ['platano', 'Plátano / banana', 'frutas', 89, 1.1, 22.8, 0.3, '1 unidad mediana:118'],
  ['manzana', 'Manzana', 'frutas', 52, 0.3, 13.8, 0.2, '1 unidad mediana:182'],
  ['naranja', 'Naranja', 'frutas', 47, 0.9, 11.8, 0.1, '1 unidad:131'],
  ['mandarina', 'Mandarina', 'frutas', 53, 0.8, 13.3, 0.3, '1 unidad:88'],
  ['frutillas', 'Frutillas / fresas', 'frutas', 32, 0.7, 7.7, 0.3, '1 taza:152'],
  ['arandanos', 'Arándanos', 'frutas', 57, 0.7, 14.5, 0.3, '1 taza:148|1/2 taza:74'],
  ['uva', 'Uva', 'frutas', 69, 0.7, 18.1, 0.2, '1 taza:151'],
  ['pina', 'Piña / ananá', 'frutas', 50, 0.5, 13.1, 0.1, '1 taza en trozos:165'],
  ['mango', 'Mango', 'frutas', 60, 0.8, 15, 0.4, '1 unidad:200|1 taza:165'],
  ['papaya', 'Papaya', 'frutas', 43, 0.5, 10.8, 0.3, '1 taza:145'],
  ['sandia', 'Sandía', 'frutas', 30, 0.6, 7.6, 0.2, '1 taza:152|1 tajada:280'],
  ['melon', 'Melón', 'frutas', 34, 0.8, 8.2, 0.2, '1 taza:160'],
  ['pera', 'Pera', 'frutas', 57, 0.4, 15.2, 0.1, '1 unidad:178'],
  ['kiwi', 'Kiwi', 'frutas', 61, 1.1, 14.7, 0.5, '1 unidad:69'],
  ['durazno', 'Durazno / melocotón', 'frutas', 39, 0.9, 9.5, 0.3, '1 unidad:150'],
  ['datiles', 'Dátiles', 'frutas', 277, 1.8, 75, 0.2, '1 unidad:24'],
  ['pasas', 'Pasas', 'frutas', 299, 3.1, 79.2, 0.5, '1 cucharada:10'],

  /* ----------------------- Grasas y frutos secos ------------------------ */
  ['aceite-oliva', 'Aceite de oliva', 'grasas', 884, 0, 0, 100, '1 cucharada:14|1 cucharadita:5'],
  ['aceite-vegetal', 'Aceite vegetal (maravilla, canola)', 'grasas', 884, 0, 0, 100, '1 cucharada:14|1 cucharadita:5'],
  ['mantequilla', 'Mantequilla', 'grasas', 717, 0.9, 0.1, 81, '1 cucharadita:5|1 cucharada:14'],
  ['mayonesa', 'Mayonesa', 'grasas', 680, 1, 0.6, 75, '1 cucharada:14'],
  ['mani-mantequilla', 'Mantequilla de maní', 'grasas', 588, 25, 20, 50, '1 cucharada:16'],
  ['mani', 'Maní', 'grasas', 567, 25.8, 16.1, 49.2, '1 puñado:30'],
  ['almendras', 'Almendras', 'grasas', 579, 21.2, 21.6, 49.9, '1 puñado (23 unid.):28'],
  ['nueces', 'Nueces', 'grasas', 654, 15.2, 13.7, 65.2, '1 puñado:28'],
  ['chia', 'Semillas de chía', 'grasas', 486, 16.5, 42.1, 30.7, '1 cucharada:12'],
  ['linaza', 'Linaza', 'grasas', 534, 18.3, 28.9, 42.2, '1 cucharada:10'],
  ['aceitunas', 'Aceitunas', 'grasas', 115, 0.8, 6.3, 10.7, '5 unidades:20'],

  /* ------------------------------- Bebidas ------------------------------- */
  ['agua', 'Agua', 'bebidas', 0, 0, 0, 0, '1 vaso:250'],
  ['gaseosa', 'Bebida / gaseosa regular', 'bebidas', 42, 0, 10.6, 0, '1 lata:350|1 vaso:250'],
  ['gaseosa-zero', 'Bebida / gaseosa zero', 'bebidas', 0, 0, 0, 0, '1 lata:350|1 vaso:250'],
  ['jugo-naranja', 'Jugo de naranja natural', 'bebidas', 45, 0.7, 10.4, 0.2, '1 vaso:250'],
  ['jugo-envasado', 'Jugo / néctar envasado', 'bebidas', 54, 0.1, 13.5, 0, '1 vaso:250|1 cajita:200'],
  ['cafe', 'Café negro sin azúcar', 'bebidas', 1, 0.1, 0, 0, '1 taza:240'],
  ['cafe-leche', 'Café con leche entera (sin azúcar)', 'bebidas', 32, 1.7, 2.5, 1.7, '1 taza:240'],
  ['isotonica', 'Bebida isotónica', 'bebidas', 26, 0, 6.4, 0, '1 botella:500'],
  ['cerveza', 'Cerveza', 'bebidas', 43, 0.5, 3.6, 0, '1 lata:350|1 schop:500'],
  ['vino', 'Vino tinto', 'bebidas', 85, 0.1, 2.6, 0, '1 copa:150'],

  /* --------------------------- Dulces y snacks --------------------------- */
  ['azucar', 'Azúcar', 'dulces', 387, 0, 100, 0, '1 cucharadita:4|1 cucharada:12'],
  ['miel', 'Miel', 'dulces', 304, 0.3, 82.4, 0, '1 cucharada:21|1 cucharadita:7'],
  ['mermelada', 'Mermelada', 'dulces', 278, 0.4, 69, 0.1, '1 cucharada:20'],
  ['manjar', 'Manjar / dulce de leche', 'dulces', 315, 6.8, 55.4, 7.4, '1 cucharada:20'],
  ['chocolate-amargo', 'Chocolate amargo 70 %', 'dulces', 598, 7.8, 45.9, 42.6, '1 cuadrito:10'],
  ['helado', 'Helado de crema', 'dulces', 207, 3.5, 23.6, 11, '1 bola:66'],
  ['galleta-maria', 'Galletas tipo María', 'dulces', 430, 7, 76, 10, '1 galleta:6'],
  ['papas-bolsa', 'Papas fritas de bolsa', 'dulces', 536, 7, 53, 35, '1 bolsa pequeña:28'],
  ['barra-cereal', 'Barra de cereal', 'dulces', 410, 6, 70, 12, '1 barra:25'],

  /* --------------------------- Platos y comidas -------------------------- */
  ['avena-leche', 'Avena cocida con leche entera', 'platos', 114, 4.9, 15.3, 3.8, '1 taza:240'],
  ['arroz-pollo', 'Arroz con pollo', 'platos', 150, 9, 18, 4.5, '1 plato:350'],
  ['arroz-frijoles', 'Arroz con frijoles (gallo pinto, moros)', 'platos', 140, 5, 22, 3.5, '1 taza:180'],
  ['arroz-chaufa', 'Arroz chaufa / frito con pollo', 'platos', 170, 7, 22, 6, '1 plato:300'],
  ['tallarines-carne', 'Tallarines con salsa de carne', 'platos', 140, 7, 18, 4.5, '1 plato:350'],
  ['milanesa', 'Milanesa de carne (frita)', 'platos', 270, 18, 13, 16, '1 unidad:150'],
  ['cazuela', 'Cazuela / sopa de pollo con verduras', 'platos', 70, 5, 7, 2.5, '1 plato:450'],
  ['sopa-verduras', 'Sopa / crema de verduras', 'platos', 35, 1.5, 6, 0.6, '1 plato:300'],
  ['ceviche', 'Ceviche de pescado', 'platos', 90, 15, 4, 1.5, '1 plato:250'],
  ['tortilla-papas', 'Tortilla de papas (española)', 'platos', 160, 6, 13, 9.5, '1 porción:150'],
  ['empanada-horno', 'Empanada de carne al horno', 'platos', 280, 10, 30, 13, '1 empanada grande:220|1 empanada cóctel:40'],
  ['empanada-queso', 'Empanada de queso frita', 'platos', 330, 9, 30, 19, '1 empanada:100'],
  ['pizza', 'Pizza de queso', 'platos', 266, 11.4, 33.3, 9.7, '1 trozo:107'],
  ['hamburguesa', 'Hamburguesa simple con pan', 'platos', 260, 13, 27, 11, '1 hamburguesa:120'],
  ['completo', 'Completo / hot dog con palta, tomate y mayo', 'platos', 240, 6.5, 20, 15, '1 completo:230'],
  ['taco', 'Taco de carne (tortilla de maíz)', 'platos', 210, 11, 18, 10, '1 taco:90'],
  ['sandwich-jq', 'Sándwich de jamón y queso', 'platos', 280, 15, 28, 12, '1 sándwich:130'],
  ['sushi', 'Sushi (rolls de salmón y palta)', 'platos', 150, 6, 22, 4, '1 pieza:30|10 piezas:300'],

  /* ----------------------------- Suplementos ----------------------------- */
  ['whey', 'Proteína en polvo (whey)', 'suplementos', 400, 80, 8, 6, '1 scoop:30'],
  ['barra-proteina', 'Barra de proteína', 'suplementos', 360, 30, 37, 12, '1 barra:60']
];

function parsePortions(s: string) {
  return s.split('|').map((p) => {
    const i = p.lastIndexOf(':');
    return { label: p.slice(0, i), g: Number(p.slice(i + 1)) };
  });
}

export const FOODS: FoodItem[] = ROWS.map(([id, name, cat, kcal, p, c, f, portions]) => ({
  id,
  name,
  cat,
  kcal,
  p,
  c,
  f,
  portions: parsePortions(portions)
}));

export const FOOD_CATEGORIES: { id: FoodCategory; label: string }[] = [
  { id: 'proteinas', label: 'Proteínas' },
  { id: 'lacteos', label: 'Lácteos' },
  { id: 'cereales', label: 'Cereales y papas' },
  { id: 'legumbres', label: 'Legumbres' },
  { id: 'verduras', label: 'Verduras' },
  { id: 'frutas', label: 'Frutas' },
  { id: 'grasas', label: 'Grasas y frutos secos' },
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'dulces', label: 'Dulces y snacks' },
  { id: 'platos', label: 'Platos' },
  { id: 'suplementos', label: 'Suplementos' }
];
