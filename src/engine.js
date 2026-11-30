/* =========================================================
   Pekekit · motor de combinaciones y filtros
   ========================================================= */

const norm = s => (s||'').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();

/* Convierte una opción de variante a formato estándar */
function normOpt(o){
  if (Array.isArray(o)) { const g = ING[o[0]]; return {n: shortName(o[0]), i:[[o[0],o[1]]], eq:o[2]?[o[2]]:[], m:0, e:0}; }
  return {n:o.n, i:o.i||[], eq:o.eq?(Array.isArray(o.eq)?o.eq:[o.eq]):[], m:o.m||0, e:o.e||0, pp:o.pp};
}
function shortName(id){
  const map = {platano:'plátano',fresa:'fresas',uva:'uvas',aguaymanto:'aguaymantos',cherry:'tomates cherry',zanahoria:'zanahoria',
    pimiento:'pimiento',apio:'apio',pepino:'pepino',pasas:'pasas',coco:'coco rallado',mani:'maní',mani_crema:'mantequilla de maní',
    almendras:'almendras',nueces:'nueces',chia:'chía',linaza:'linaza',ajonjoli:'ajonjolí',kiwicha:'kiwicha pop',avena:'avena',
    mandarina:'mandarina',granadilla:'granadilla',arandano:'arándanos',papaya:'papaya',pina:'piña',melon:'melón',sandia:'sandía'};
  return map[id] || ING[id].n;
}

/* Genera todas las combinaciones de todas las recetas */
function buildCombos(){
  const out = [];
  for (const r of RECETAS){
    const keys = Object.keys(r.s||{});
    const lists = keys.map(k => { const v = r.s[k]; return (typeof v === 'string' ? P[v] : v).map(normOpt); });
    const idx = keys.map(()=>0);
    const rec = (d, chosen, chosenIdx) => {
      if (d === keys.length){
        // sin ingredientes repetidos
        const ids = [...(r.i||[]).map(x=>x[0])];
        for (const o of chosen) for (const x of o.i) ids.push(x[0]);
        if (new Set(ids).size !== ids.length) return;
        out.push(makeCombo(r, keys, chosen, chosenIdx));
        return;
      }
      lists[d].forEach((o, j) => {
        // variantes intercambiables: sin permutaciones repetidas
        if (r.sym && d>0 && typeof r.s[keys[d]]==='string' && r.s[keys[d]]===r.s[keys[d-1]] && j <= chosenIdx[d-1]) return;
        if (r.sym && d>0 && Array.isArray(r.s[keys[d]]) && r.s[keys[d]]===r.s[keys[d-1]] && j <= chosenIdx[d-1]) return;
        rec(d+1, [...chosen, o], [...chosenIdx, j]);
      });
    };
    rec(0, [], []);
  }
  return out;
}

function makeCombo(r, keys, chosen, chosenIdx){
  const opts = {}; keys.forEach((k,i)=>opts[k]=chosen[i]);
  const fill = s => s.replace(/\{(\w)\}/g, (_,k)=> opts[k] ? opts[k].n : '');
  let name = fill(r.n); name = name.charAt(0).toUpperCase() + name.slice(1);
  const ings = [...(r.i||[])];
  chosen.forEach(o => o.i.forEach(x => ings.push(x)));
  const eq = new Set(r.eq||[]); chosen.forEach(o => o.eq.forEach(e => eq.add(e)));
  const m = Math.max(r.m, ...chosen.map(o=>o.m||0));
  const e = Math.max(r.e, ...chosen.map(o=>o.e||0));
  const pre = chosen.filter(o=>o.pp).map(o=>o.pp);
  const steps = [...pre, ...r.p.map(fill)];
  const ids = ings.map(x=>x[0]);
  const alg = new Set(); ids.forEach(id => (ING[id].a||[]).forEach(a=>alg.add(a)));
  const perec = ids.filter(id => ING[id].pe);
  let c = r.c;
  if (!r.cx && (c==='A'||c==='F') && perec.length) c = 'G';
  const sugar = ids.some(id => ING[id].sg);
  const key = r.id + ':' + chosenIdx.join('-');
  const text = norm(name + ' ' + steps.join(' ') + ' ' + ids.map(id=>ING[id].n).join(' '));
  return {key, r, name, ings, ids, eq:[...eq], m, e, steps, alg:[...alg], perec, c, sugar, text};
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
function roundQty(id, q){
  const g = ING[id];
  if (g.w) return Math.max(g.mn||1, Math.round(q));
  if (g.u==='cda' || g.u==='cdta') return Math.max(0.5, Math.round(q*2)/2);
  if (g.u==='unidad' && q >= 3) return Math.round(q);
  return Math.max(0.25, Math.round(q*4)/4);
}
function fmtIng(id, q){
  const g = ING[id];
  let u = g.u;
  if (u==='taza' && q < 0.25){ q = Math.max(1, Math.round(q*16)); u='cda'; }
  else q = roundQty(id, q);
  const plural = q > 1;
  const qs = frac(q);
  if (u==='unidad') return `${qs} ${plural ? (g.pl || g.n + 's') : g.n}`;
  const [s,p] = UNIDADES[u];
  return `${qs} ${plural ? p : s} de ${g.n}`;
}

/* Nutrición aproximada por porción para la edad */
function nutri(combo, edad){
  const r = combo.r;
  let k=0,p=0,f=0;
  for (const [id,q] of combo.ings){ const g=ING[id]; k+=g.k*q; p+=g.p*q; f+=g.f*q; }
  let factor;
  if (r.r && r.r>1){ const pu = r.pu||[1,'porción']; const puE = Math.max(1, Math.round(pu[0]*edad.f*2)/2); factor = (1/r.r)*(puE/pu[0]); }
  else factor = edad.f;
  return {k:Math.round(k*factor/5)*5, p:Math.round(p*factor), f:Math.round(f*factor*10)/10};
}
function porcion(combo, edad){
  const r = combo.r;
  if (r.r && r.r>1){
    const pu = r.pu||[1,'porción'];
    let q = Math.max(pu[0]<1?0.25:1, Math.round(pu[0]*edad.f*(pu[0]<1?4:1))/(pu[0]<1?4:1));
    const u = q<=1 ? pu[1].replace(/s$/,'') : pu[1];
    return {batch:true, rinde:r.r, txt:`${frac(q)} ${u}`};
  }
  return {batch:false};
}
function listaIngredientes(combo, edad){
  const batch = combo.r.r && combo.r.r>1;
  return combo.ings.map(([id,q]) => ({id, txt: fmtIng(id, batch ? q : q*edad.f)}));
}

/* Filtrado */
function filtrar(combos, f){
  const edad = EDADES.find(x=>x.id===f.edad) || EDADES[3];
  const otros = (f.otros||'').split(/[,;\n]/).map(norm).filter(x=>x.length>1);
  const tieneIngs = f.ings && f.ings.size>0;
  const full = [], casi = [];
  for (const c of combos){
    if (c.e > edad.min) continue;
    if (f.tipo !== 'x' && c.r.t !== f.tipo) continue;
    if (f.tiempo !== 'noche' && (c.m > f.tiempo || c.r.on)) continue;
    if (c.eq.some(e => !f.eq.has(e))) continue;
    if (c.alg.some(a => f.alg.has(a))) continue;
    if (otros.length && otros.some(o => c.text.includes(o) || c.ids.some(id => o.includes(norm(shortName(id))) && norm(shortName(id)).length>2))) continue;
    if (!tieneIngs){ full.push({c, falta:[]}); continue; }
    const falta = [...new Set(c.ids.filter(id => !f.ings.has(id)))];
    if (falta.length === 0) full.push({c, falta});
    else if (falta.length === 1) casi.push({c, falta});
  }
  return {full, casi, edad};
}

/* Elige 3 opciones variadas (recetas base distintas, mezcla de familias) */
function elegir(lista, excluirRecetas, n=3, seed=Math.random){
  const arr = lista.slice().map(x => ({x, s: seed() + (x.c.sugar ? 0.15 : 0) - (x.c.r.cx && x.c.r.na ? 0 : 0)}));
  arr.sort((a,b)=>a.s-b.s);
  const out = [], usadas = new Set();
  const parecida = x => out.some(o => x.c.ids.filter(id => o.c.ids.includes(id) && id !== 'limon').length >= 1 && (x.c.ids.includes('palta') && o.c.ids.includes('palta') || x.c.ids.filter(id => o.c.ids.includes(id)).length >= 2));
  for (const pasada of [true, false]){
    for (const {x} of arr){
      if (out.length>=n) break;
      if (usadas.has(x.c.r.id) || excluirRecetas.has(x.c.r.id)) continue;
      if (pasada && parecida(x)) continue;
      usadas.add(x.c.r.id); out.push(x);
    }
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = {buildCombos, filtrar, elegir, nutri, porcion, listaIngredientes, fmtIng, norm};
