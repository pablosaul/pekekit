/* =========================================================
   PequeKit · Los snacks de mi peque — base de datos
   Ingredientes de Perú, 20 alérgenos y recetas base con variantes.
   Nutrición aproximada por unidad indicada (k=kcal, p=proteína g, f=fibra g).
   ========================================================= */

const ALERGENOS = [
  ['gluten','Gluten (trigo, avena)'],['leche','Proteína de leche'],['lactosa','Lactosa'],['huevo','Huevo'],
  ['mani','Maní'],['frutos_secos','Frutos secos (nueces, almendras)'],['soya','Soya'],['pescado','Pescado'],
  ['crustaceos','Crustáceos'],['moluscos','Moluscos'],['sesamo','Ajonjolí (sésamo)'],['apio','Apio'],
  ['mostaza','Mostaza'],['sulfitos','Sulfitos (pasas, deshidratados)'],['tarwi','Tarwi / chocho (altramuz)'],['maiz','Maíz'],
  ['kiwi','Kiwi'],['fresa','Fresa'],['cacao','Cacao / chocolate'],['coco','Coco']
];

const CATEGORIAS = [
  ['fru','Frutas'],['ver','Verduras y tubérculos'],['lac','Lácteos y huevo'],
  ['cer','Panes, cereales y granos'],['pro','Proteínas'],['sem','Semillas y frutos secos'],['des','Despensa']
];

/* Lo que asumimos que hay en cualquier cocina */
const BASICOS = ['sal','aceite','agua','canela','vainilla','orégano','polvo de hornear','pimienta'];

/* id: {n nombre, pl plural, c categoría, u unidad, k,p,f, a alérgenos, e emoji,
        ch riesgo de atragantamiento <6 años, pe perecible, sg azúcar añadida, w entero, mn mínimo} */
const ING = {
  // Frutas
  platano:{n:'plátano de seda',pl:'plátanos de seda',c:'fru',u:'unidad',k:105,p:1.3,f:3.1,e:'🍌'},
  manzana:{n:'manzana',c:'fru',u:'unidad',k:95,p:0.5,f:4.4,e:'🍎'},
  pera:{n:'pera',c:'fru',u:'unidad',k:100,p:0.6,f:5.5,e:'🍐'},
  fresa:{n:'fresa',c:'fru',u:'unidad',w:1,k:4,p:0.1,f:0.2,a:['fresa'],e:'🍓'},
  mango:{n:'mango',c:'fru',u:'unidad',k:200,p:2.8,f:5.4,e:'🥭'},
  papaya:{n:'papaya',c:'fru',u:'taza',k:62,p:0.7,f:2.5,e:'🧡'},
  pina:{n:'piña',c:'fru',u:'taza',k:82,p:0.9,f:2.3,e:'🍍'},
  uva:{n:'uva',c:'fru',u:'taza',k:104,p:1.1,f:1.4,ch:'córtalas en cuartos',e:'🍇'},
  mandarina:{n:'mandarina',c:'fru',u:'unidad',k:47,p:0.7,f:1.6,e:'🍊'},
  naranja:{n:'naranja',c:'fru',u:'unidad',k:62,p:1.2,f:3.1,e:'🍊'},
  aguaymanto:{n:'aguaymanto',c:'fru',u:'unidad',w:1,k:3,p:0.1,f:0.1,ch:'córtalos por la mitad',e:'🟠'},
  arandano:{n:'arándanos',c:'fru',u:'taza',k:84,p:1.1,f:3.6,ch:'aplástalos un poco o córtalos en mitades',e:'🫐'},
  granadilla:{n:'granadilla',c:'fru',u:'unidad',k:40,p:1,f:4,w:1,e:'🟡'},
  kiwi:{n:'kiwi',c:'fru',u:'unidad',k:42,p:0.8,f:2.1,a:['kiwi'],e:'🥝'},
  durazno:{n:'durazno',c:'fru',u:'unidad',k:59,p:1.4,f:2.3,e:'🍑'},
  melon:{n:'melón',c:'fru',u:'taza',k:54,p:1.3,f:1.4,e:'🍈'},
  sandia:{n:'sandía',c:'fru',u:'taza',k:46,p:0.9,f:0.6,e:'🍉'},
  palta:{n:'palta',c:'fru',u:'unidad',k:240,p:3,f:10,pe:1,e:'🥑'},
  limon:{n:'limón',pl:'limones',c:'fru',u:'unidad',k:10,p:0.2,f:0.1,e:'🍋'},
  pasas:{n:'pasas',c:'fru',u:'cda',k:30,p:0.3,f:0.4,a:['sulfitos'],sg:0,ch:'pícalas',e:'🟤'},
  coco:{n:'coco rallado',c:'fru',u:'cda',k:33,p:0.3,f:0.8,a:['coco'],e:'🥥'},
  lucuma:{n:'lúcuma',c:'fru',u:'unidad',k:120,p:1.8,f:1.8,e:'🟤'},
  maracuya:{n:'maracuyá',c:'fru',u:'unidad',k:17,p:0.4,f:1.9,e:'💛'},
  aceituna:{n:'aceituna sin pepa',pl:'aceitunas sin pepa',c:'fru',u:'unidad',k:12,p:0.1,f:0.3,ch:'córtalas en cuartos',e:'🫒'},
  platano_isla:{n:'plátano de isla',pl:'plátanos de isla',c:'fru',u:'unidad',k:180,p:1.8,f:2.8,e:'🍌'},
  // Verduras y tubérculos
  zanahoria:{n:'zanahoria',c:'ver',u:'unidad',k:25,p:0.6,f:1.7,ch:'si va cruda, rállala o córtala en tiras muy finas',e:'🥕'},
  pepino:{n:'pepino',c:'ver',u:'unidad',k:45,p:2,f:1.5,e:'🥒'},
  tomate:{n:'tomate',c:'ver',u:'unidad',k:22,p:1.1,f:1.5,e:'🍅'},
  cherry:{n:'tomate cherry',pl:'tomates cherry',c:'ver',u:'unidad',w:1,k:3,p:0.15,f:0.2,ch:'córtalos en cuartos',e:'🍅'},
  choclo:{n:'choclo',c:'ver',u:'unidad',k:180,p:5.5,f:4.5,a:['maiz'],e:'🌽'},
  camote:{n:'camote',c:'ver',u:'unidad',k:112,p:2,f:3.9,e:'🍠'},
  papa:{n:'papa',c:'ver',u:'unidad',k:130,p:3,f:2.5,e:'🥔'},
  zapallo:{n:'zapallo',c:'ver',u:'taza',k:40,p:1.2,f:1.5,e:'🎃'},
  zapallito:{n:'zapallito italiano',pl:'zapallitos italianos',c:'ver',u:'unidad',k:33,p:2.4,f:2,e:'🥒'},
  brocoli:{n:'brócoli',c:'ver',u:'taza',k:31,p:2.5,f:2.4,e:'🥦'},
  espinaca:{n:'espinaca',c:'ver',u:'taza',k:7,p:0.9,f:0.7,e:'🥬'},
  lechuga:{n:'lechuga',c:'ver',u:'hoja',w:1,k:2,p:0.1,f:0.2,e:'🥬'},
  pimiento:{n:'pimiento',c:'ver',u:'unidad',k:30,p:1,f:2,e:'🫑'},
  cebolla:{n:'cebolla (china o roja)',pl:'cebollas',c:'ver',u:'unidad',k:44,p:1.2,f:1.9,e:'🧅'},
  apio:{n:'apio',c:'ver',u:'rama',k:6,p:0.3,f:0.6,a:['apio'],ch:'córtalo en tiras finas',e:'🥬'},
  betarraga:{n:'betarraga',c:'ver',u:'unidad',k:35,p:1.3,f:2.3,e:'🟣'},
  arveja:{n:'arvejitas',c:'ver',u:'taza',k:117,p:8,f:7.4,e:'🟢'},
  yuca:{n:'yuca',c:'ver',u:'trozo',k:160,p:1.4,f:1.8,e:'🤎'},
  albahaca:{n:'albahaca',c:'ver',u:'taza',k:2,p:0.2,f:0.1,e:'🌿'},
  // Lácteos y huevo
  leche:{n:'leche',c:'lac',u:'taza',k:140,p:8,f:0,a:['leche','lactosa'],pe:1,e:'🥛'},
  yogurt:{n:'yogurt natural',c:'lac',u:'taza',k:150,p:8.5,f:0,a:['leche','lactosa'],pe:1,e:'🥣'},
  yogurt_g:{n:'yogurt griego natural',c:'lac',u:'taza',k:190,p:20,f:0,a:['leche','lactosa'],pe:1,e:'🥣'},
  queso:{n:'queso fresco',c:'lac',u:'tajada',k:80,p:5.5,f:0,a:['leche','lactosa'],pe:1,e:'🧀'},
  queso_m:{n:'queso edam o mozzarella',c:'lac',u:'tajada',k:70,p:5,f:0,a:['leche','lactosa'],pe:1,e:'🧀'},
  mantequilla:{n:'mantequilla',c:'lac',u:'cdta',k:34,p:0,f:0,a:['leche','lactosa'],e:'🧈'},
  huevo:{n:'huevo',c:'lac',u:'unidad',k:72,p:6.3,f:0,a:['huevo'],w:1,e:'🥚'},
  codorniz:{n:'huevo de codorniz',pl:'huevos de codorniz',c:'lac',u:'unidad',k:14,p:1.2,f:0,a:['huevo'],w:1,ch:'córtalos por la mitad',e:'🥚'},
  // Panes, cereales y granos
  pan_molde:{n:'pan de molde integral',c:'cer',u:'tajada',k:70,p:3.5,f:1.9,a:['gluten'],w:1,mn:2,e:'🍞'},
  pan_frances:{n:'pan francés',pl:'panes franceses',c:'cer',u:'unidad',k:120,p:4,f:1,a:['gluten'],w:1,e:'🥖'},
  tortilla:{n:'tortilla de trigo integral',pl:'tortillas de trigo integral',c:'cer',u:'unidad',k:140,p:3.7,f:1.5,a:['gluten'],w:1,e:'🫓'},
  tostada:{n:'tostada integral',pl:'tostadas integrales',c:'cer',u:'unidad',k:35,p:1.2,f:0.8,a:['gluten'],w:1,e:'🍞'},
  galleta_soda:{n:'galleta de soda',pl:'galletas de soda',c:'cer',u:'unidad',k:22,p:0.5,f:0.1,a:['gluten'],w:1,e:'🍘'},
  avena:{n:'avena',c:'cer',u:'cda',k:37,p:1.3,f:1,a:['gluten'],e:'🌾'},
  harina:{n:'harina (integral o blanca)',c:'cer',u:'taza',k:408,p:16,f:12,a:['gluten'],e:'🌾'},
  quinua:{n:'quinua cocida',c:'cer',u:'taza',k:222,p:8,f:5,e:'🍚'},
  kiwicha:{n:'kiwicha pop',c:'cer',u:'cda',k:15,p:0.5,f:0.3,e:'✨'},
  arroz:{n:'arroz cocido',c:'cer',u:'taza',k:205,p:4.3,f:0.6,e:'🍚'},
  cancha:{n:'cancha serrana tostada',c:'cer',u:'puñado',k:130,p:3,f:3,a:['maiz'],ch:'no la des a menores de 6 años',e:'🌽'},
  maiz_pop:{n:'maíz para canchita (pop)',c:'cer',u:'cda',k:45,p:1.5,f:1.7,a:['maiz'],ch:'no la des a menores de 6 años',e:'🍿'},
  fideos:{n:'fideos cocidos',c:'cer',u:'taza',k:220,p:8,f:2.5,a:['gluten'],e:'🍝'},
  // Proteínas
  pollo:{n:'pechuga de pollo',c:'pro',u:'taza',k:230,p:43,f:0,pe:1,e:'🍗'},
  pavita:{n:'jamón de pavita',c:'pro',u:'tajada',k:30,p:4.5,f:0,a:['soya'],pe:1,e:'🥓'},
  atun:{n:'atún en agua',c:'pro',u:'lata',k:130,p:28,f:0,a:['pescado'],pe:1,e:'🐟'},
  garbanzo:{n:'garbanzos cocidos',c:'pro',u:'taza',k:270,p:14.5,f:12.5,ch:'aplástalos un poco',e:'🫘'},
  tarwi:{n:'tarwi (chocho) desamargado',c:'pro',u:'taza',k:200,p:25,f:10,a:['tarwi'],e:'🫘'},
  carne:{n:'carne molida',c:'pro',u:'taza',k:340,p:40,f:0,pe:1,e:'🥩'},
  lentejas:{n:'lentejas cocidas',c:'pro',u:'taza',k:230,p:18,f:15.6,e:'🟤'},
  // Semillas y frutos secos
  mani:{n:'maní tostado sin sal',c:'sem',u:'cda',k:52,p:2.4,f:0.8,a:['mani'],ch:'no lo des entero a menores de 6 años',e:'🥜'},
  mani_crema:{n:'mantequilla de maní',c:'sem',u:'cda',k:95,p:4,f:1,a:['mani'],e:'🥜'},
  almendras:{n:'almendras',c:'sem',u:'cda',k:52,p:1.9,f:1.1,a:['frutos_secos'],ch:'pícalas finito',e:'🌰'},
  nueces:{n:'nueces o pecanas',c:'sem',u:'cda',k:46,p:1.1,f:0.5,a:['frutos_secos'],ch:'pícalas finito',e:'🌰'},
  chia:{n:'chía',c:'sem',u:'cda',k:58,p:2,f:4,e:'⚫'},
  linaza:{n:'linaza',c:'sem',u:'cda',k:37,p:1.3,f:1.9,e:'🟤'},
  ajonjoli:{n:'ajonjolí',c:'sem',u:'cda',k:52,p:1.6,f:1.1,a:['sesamo'],e:'⚪'},
  // Despensa
  miel:{n:'miel',c:'des',u:'cdta',k:21,p:0,f:0,sg:1,e:'🍯'},
  cocoa:{n:'cacao en polvo sin azúcar',c:'des',u:'cda',k:12,p:1,f:1.8,a:['cacao'],e:'🍫'},
  chocolate:{n:'chocolate bitter',c:'des',u:'onza',k:55,p:0.8,f:1,a:['cacao','leche','lactosa'],sg:1,e:'🍫'},
  sillao:{n:'sillao',c:'des',u:'cdta',k:3,p:0.3,f:0,a:['soya','gluten'],e:'🥢'},
  mostaza:{n:'mostaza',c:'des',u:'cdta',k:3,p:0.2,f:0.2,a:['mostaza'],e:'🟡'}
};

const CONSERVA = {
  A:{ic:'🌤️',t:'Aguanta a temperatura ambiente',d:'Llega bien hasta el recreo (4–5 horas) en un táper bien cerrado. No necesita gel.'},
  G:{ic:'🧊',t:'Lleva gel frío',d:'Tiene ingredientes que se malogran con el calor ({lista}). Ponlo en una lonchera térmica con un gel congelado y que se coma en máximo 4 horas. En verano no lo dejes fuera del gel.'},
  F:{ic:'🍋',t:'Fruta cortada',d:'Rocíala con unas gotas de limón o jugo de naranja para que no se oscurezca y guárdala en táper hermético. Con gel frío llega más fresca, sobre todo en verano.'},
  T:{ic:'♨️',t:'Va en termo',d:'Llena el termo con agua hirviendo 5 minutos, vacíalo y sirve la comida bien caliente. Se mantiene tibia 4–5 horas.'},
  B:{ic:'🥤',t:'Bebida fría',d:'Llévala en botella térmica bien fría y que la agite antes de tomar. Debe tomarse en máximo 3–4 horas.'}
};

const EQUIPOS = [['micro','Microondas','📟'],['horno','Horno','🔥'],['cocina','Cocina / sartén / olla','🍳'],['licua','Licuadora','🌀'],['tosta','Sandwichera','🥪']];

const EDADES = [
  {id:'4-5',l:'4–5 años',min:4,f:0.6},{id:'6-7',l:'6–7 años',min:6,f:0.75},{id:'8-9',l:'8–9 años',min:8,f:0.9},
  {id:'10-11',l:'10–11 años',min:10,f:1},{id:'12-14',l:'12–14 años',min:12,f:1.2}
];
