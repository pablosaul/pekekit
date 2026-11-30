/* =========================================================
   Pekekit · motor: elige recetas que aprovechan lo que hay en casa
   ========================================================= */
const norm = s => (s||'').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();

const CORTO = {platano:'plátano',fresa:'fresas',uva:'uvas',aguaymanto:'aguaymantos',cherry:'tomates cherry',arandano:'arándanos',
  coco:'coco rallado',mani:'maní',mani_crema:'mantequilla de maní',nueces:'nueces',pollo:'pollo',atun:'atún',queso:'queso fresco',
  queso_m:'queso',yogurt_g:'yogurt griego',yogurt:'yogurt',pavita:'jamón de pavita',pan_molde:'pan de molde',pan_frances:'pan francés',
  tostada:'tostadas',galleta_soda:'galletas de soda',garbanzo:'garbanzos',tarwi:'tarwi',kiwicha:'kiwicha pop',quinua:'quinua',arroz:'arroz',
  zapallito:'zapallito',cebolla:'cebolla',chocolate:'chispas de chocolate',cocoa:'cacao',carne:'carne molida',lentejas:'lentejas',
  aceituna:'aceitunas',platano_isla:'plátano de isla',codorniz:'huevos de codorniz',harina:'harina',fideos:'fideos',cancha:'cancha',
  maiz_pop:'maíz pop',pasas:'pasas',arveja:'arvejitas'};
const shortName = id => CORTO[id] || ING[id].n;

/* Normaliza cada receta: entradas con alternativas y opcionales */
function prepRecetas(){
  return RECETAS.map(r => {
    const entries = r.i.map(e => {
      if (Array.isArray(e)) return {k:null, o:0, alts:[{id:e[0], q:e[1]}]};
      return {k:e.k, o:e.o?1:0, alts:e.a.split('|').map(x => { const [id,q] = x.split(':'); return {id, q:parseFloat(q)}; })};
    });
    const fijo = norm((r.n+' '+r.p.join(' ')).replace(/\{\w+\}/g,''));
    return Object.assign({}, r, {entries, fijo});
  });
}

/* Elige la mejor alternativa de cada ingrediente según lo que hay y lo que no puede comer */
function resolver(r, f){
  const prohibido = id => (ING[id].a||[]).some(a => f.alg.has(a)) || f.otros.some(o => norm(ING[id].n).includes(o) || norm(shortName(id)).includes(o));
  const marcados = f.ings && f.ings.size > 0;
  const items = [], falta = [];
  const vars = {};
  let usados = 0;
  for (const en of r.entries){
    const ok = en.alts.filter(a => !prohibido(a.id));
    if (!ok.length){ if (en.o) continue; return null; }
    let elegido = marcados ? ok.find(a => f.ings.has(a.id)) : ok[0];
    const tiene = !!elegido;
    if (!elegido) elegido = ok[0];
    if (en.o && marcados && !tiene) continue;          // opcional que no tiene: se omite
    if (!en.o && marcados && !tiene) falta.push(elegido.id);
    if (tiene && marcados) usados++;
    items.push({id:elegido.id, q:elegido.q, o:en.o, otras: ok.filter(a=>a.id!==elegido.id).map(a=>a.id)});
    if (en.k) vars[en.k] = shortName(elegido.id);
  }
  const fill = s => s.replace(/\{(\w+)\}/g, (_,k) => vars[k] || '');
  let name = fill(r.n); name = name.charAt(0).toUpperCase()+name.slice(1);
  const ids = items.map(x=>x.id);
  const perec = [...new Set(ids.filter(id => ING[id].pe))];
  let c = r.c;
  if (!r.cx && (c==='A'||c==='F') && perec.length) c = 'G';
  const e = Math.max(r.e, ...ids.map(id => (ING[id].ch && /menores de 6/.test(ING[id].ch)) ? 6 : 0));
  return {r, name, d:r.d, items, ids, falta:[...new Set(falta)], usados, perec, c, e,
          sugar: ids.some(id => ING[id].sg), steps: r.p.map(fill), pres: r.pres ? fill(r.pres) : '', key:r.id};
}

function prepFiltro(f){ return Object.assign({}, f, {otros:(f.otros||'').split(/[,;\n]/).map(norm).filter(x=>x.length>2)}); }
function filtrar(recetas, f){
  const edad = EDADES.find(x=>x.id===f.edad) || EDADES[3];
  const ff = prepFiltro(f);
  const full = [], casi = [];
  for (const r of recetas){
    if (f.tipo !== 'x' && r.t !== f.tipo) continue;
    if (f.tiempo !== 'noche' && (r.m > f.tiempo || r.on)) continue;
    if (r.eq.some(e => !f.eq.has(e))) continue;
    if (ff.otros.some(o => r.fijo.includes(o))) continue;
    const x = resolver(r, ff);
    if (!x) continue;
    if (x.e > edad.min) continue;
    if (x.falta.length === 0) full.push(x);
    else if (x.falta.length === 1) casi.push(x);
  }
  return {full, casi, edad};
}

/* Prioriza las que usan más de lo marcado, con variedad */
function elegir(lista, excluir, n=3, rnd=Math.random){
  const arr = lista.filter(x => !excluir.has(x.r.id))
    .map(x => ({x, s: x.usados*1.0 + rnd()*2.2 - (x.sugar?0.3:0)}))
    .sort((a,b) => b.s - a.s);
  const out = [];
  const pareceA = x => out.some(o => o.items.filter(i => x.ids.includes(i.id) && !['limon','huevo'].includes(i.id)).length >= 2);
  for (const pasada of [true,false]){
    for (const {x} of arr){
      if (out.length >= n) break;
      if (out.includes(x)) continue;
      if (pasada && pareceA(x)) continue;
      out.push(x);
    }
  }
  return out;
}

/* Cantidades */
const UNIDADES = {unidad:['',''],taza:['taza','tazas'],cda:['cda','cdas'],cdta:['cdta','cdtas'],tajada:['tajada','tajadas'],
  lata:['lata','latas'],'puñado':['puñado','puñados'],onza:['onza','onzas'],hoja:['hoja','hojas'],rama:['rama','ramas'],trozo:['trozo','trozos']};
function frac(q){
  const w = Math.floor(q), r = q - w;
  const fr = r < 0.125 ? '' : r < 0.29 ? '¼' : r < 0.42 ? '⅓' : r < 0.6 ? '½' : r < 0.71 ? '⅔' : r < 0.875 ? '¾' : null;
  if (fr === null) return String(w+1);
  if (w === 0) return fr || '¼';
  return w + (fr ? ' ' + fr : '');
}
function fmtIng(id, q){
  const g = ING[id]; let u = g.u;
  if (u==='taza' && q < 0.25){ q = Math.max(1, Math.round(q*16)); u='cda'; }
  else if (g.w) q = Math.max(g.mn||1, Math.round(q));
  else if (u==='cda'||u==='cdta') q = Math.max(0.5, Math.round(q*2)/2);
  else if (u==='unidad' && q >= 3) q = Math.round(q);
  else q = Math.max(0.25, Math.round(q*4)/4);
  const pl = q > 1, qs = frac(q);
  if (u==='unidad') return `${qs} ${pl ? (g.pl || g.n+'s') : g.n}`;
  const [s,p] = UNIDADES[u];
  return `${qs} ${pl ? p : s} de ${g.n}`;
}
const esLote = x => x.r.r && x.r.r > 1;
function listaIngredientes(x, edad){
  return x.items.map(it => ({id:it.id, o:it.o, otras:it.otras, txt: fmtIng(it.id, esLote(x) ? it.q : it.q*edad.f)}));
}
function porcion(x, edad){
  if (!esLote(x)) return {batch:false};
  const pu = x.r.pu || [1,'porción'];
  const q = pu[0] < 1 ? Math.max(0.25, Math.round(pu[0]*edad.f*4)/4) : Math.max(1, Math.round(pu[0]*edad.f));
  return {batch:true, rinde:x.r.r, txt:`${frac(q)} ${q<=1 ? pu[1].replace(/s$/,'') : pu[1]}`, q, pu};
}
function nutri(x, edad){
  let k=0,p=0,f=0;
  for (const it of x.items){ if (it.o) continue; const g = ING[it.id]; k+=g.k*it.q; p+=g.p*it.q; f+=g.f*it.q; }
  let factor = edad.f;
  if (esLote(x)){ const po = porcion(x, edad); factor = (1/x.r.r) * (po.q/po.pu[0]); }
  return {k:Math.round(k*factor/5)*5, p:Math.round(p*factor), f:Math.round(f*factor*10)/10};
}
/* Versiones posibles (todas las combinaciones de alternativas) */
function contarVersiones(recetas){
  return recetas.reduce((s,r) => s + r.entries.reduce((m,e) => m * (e.o ? 2 : e.alts.length), 1), 0);
}

if (typeof module !== 'undefined') module.exports = {};
