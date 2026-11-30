/* =========================================================
   Pekekit · Los snacks de mi peque — interfaz
   ========================================================= */
(function(){
const $ = s => document.querySelector(s);
const el = (tag, attrs={}, html='') => { const e=document.createElement(tag); for(const k in attrs){ if(k==='on') for(const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); else e.setAttribute(k, attrs[k]); } if(html) e.innerHTML=html; return e; };
const store = {
  get(k, d){ try{ const v = localStorage.getItem('pekekit_snacks_'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('pekekit_snacks_'+k, JSON.stringify(v)); }catch(e){} }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const RECS = prepRecetas();
const BY_ID = Object.fromEntries(RECS.map(r=>[r.id,r]));

/* ---------- Estado ---------- */
const saved = store.get('form', {});
const S = {
  edad: saved.edad || '6-7',
  tipo: saved.tipo || 'x',
  tiempo: saved.tiempo ?? 10,
  eq: new Set(saved.eq || ['cocina','micro']),
  ings: new Set(saved.ings || []),
  alg: new Set(saved.alg || []),
  otros: saved.otros || '',
  vistos: new Set(),
  favs: store.get('favs', []),
  lista: store.get('lista', [])
};
const saveForm = () => store.set('form', {edad:S.edad,tipo:S.tipo,tiempo:S.tiempo,eq:[...S.eq],ings:[...S.ings],alg:[...S.alg],otros:S.otros});

/* ---------- Contadores del header ---------- */
$('#stat-combos').textContent = contarVersiones(RECS).toLocaleString('es-PE');
$('#stat-recetas').textContent = RECETAS.length;
$('#stat-ings').textContent = Object.keys(ING).length;

/* ---------- Chips genéricos ---------- */
function chipGroup(container, items, isOn, onToggle, cls=''){
  container.innerHTML = '';
  items.forEach(([val, label]) => {
    const b = el('button', {type:'button', class:'chip '+cls+(isOn(val)?' on':''), 'aria-pressed':isOn(val)?'true':'false'}, label);
    b.addEventListener('click', () => { onToggle(val); chipGroup(container, items, isOn, onToggle, cls); saveForm(); updateCount(); });
    container.appendChild(b);
  });
}

function renderForm(){
  chipGroup($('#f-edad'), EDADES.map(e=>[e.id, e.l]), v=>S.edad===v, v=>S.edad=v, 'big');
  chipGroup($('#f-tipo'), [['d','🍓 Dulce'],['s','🧀 Salado'],['x','🎲 Me da igual']], v=>S.tipo===v, v=>S.tipo=v, 'big');
  chipGroup($('#f-tiempo'), [[5,'⚡ 5 min'],[10,'10 min'],[15,'15 min'],[30,'30 min'],['noche','🌙 La noche anterior']], v=>S.tiempo===v, v=>S.tiempo=v, 'big');
  chipGroup($('#f-eq'), EQUIPOS.map(([id,l,ic])=>[id, ic+' '+l]), v=>S.eq.has(v), v=>S.eq.has(v)?S.eq.delete(v):S.eq.add(v));
  chipGroup($('#f-alg'), ALERGENOS.map(([id,l])=>[id,l]), v=>S.alg.has(v), v=>S.alg.has(v)?S.alg.delete(v):S.alg.add(v), 'alg');
  $('#f-otros').value = S.otros;
  renderIngs();
}

/* ---------- Ingredientes ---------- */
let ingFiltro = '';
function renderIngs(){
  const wrap = $('#f-ings'); wrap.innerHTML = '';
  const q = norm(ingFiltro);
  CATEGORIAS.forEach(([cat, label]) => {
    const ids = Object.keys(ING).filter(id => ING[id].c===cat && (!q || norm(ING[id].n).includes(q)));
    if (!ids.length) return;
    const n = ids.filter(id=>S.ings.has(id)).length;
    const box = el('div', {class:'cat'});
    const head = el('div', {class:'cat-head'}, `<span>${label}</span><span class="cat-n">${n ? n+' ✓' : ''}</span>`);
    const all = el('button', {type:'button', class:'mini'}, n===ids.length ? 'Quitar todo' : 'Marcar todo');
    all.addEventListener('click', () => { const on = n!==ids.length; ids.forEach(id => on ? S.ings.add(id) : S.ings.delete(id)); renderIngs(); saveForm(); updateCount(); });
    head.appendChild(all);
    box.appendChild(head);
    const chips = el('div', {class:'chips'});
    ids.forEach(id => {
      const g = ING[id];
      const b = el('button', {type:'button', class:'chip ing'+(S.ings.has(id)?' on':''), 'aria-pressed':S.ings.has(id)?'true':'false'}, `<span class="em">${g.e||'•'}</span>${esc(g.n)}`);
      b.addEventListener('click', () => { S.ings.has(id)?S.ings.delete(id):S.ings.add(id); renderIngs(); saveForm(); updateCount(); });
      chips.appendChild(b);
    });
    box.appendChild(chips);
    wrap.appendChild(box);
  });
  $('#ing-total').textContent = S.ings.size ? `${S.ings.size} marcados` : 'Ninguno marcado';
}
$('#ing-buscar').addEventListener('input', e => { ingFiltro = e.target.value; renderIngs(); });
$('#ing-limpiar').addEventListener('click', () => { S.ings.clear(); renderIngs(); saveForm(); updateCount(); });
$('#ing-tipico').addEventListener('click', () => {
  ['platano','manzana','limon','palta','tomate','zanahoria','papa','camote','choclo','huevo','leche','queso','pan_frances','pan_molde','avena','arroz','galleta_soda','miel','pollo','mandarina'].forEach(id=>S.ings.add(id));
  renderIngs(); saveForm(); updateCount();
});
$('#f-otros').addEventListener('input', e => { S.otros = e.target.value; saveForm(); updateCount(); });

function filtros(){ return {edad:S.edad, tipo:S.tipo, tiempo:S.tiempo, eq:S.eq, alg:S.alg, otros:S.otros, ings:S.ings}; }
function updateCount(){
  const r = filtrar(RECS, filtros());
  const n = r.full.length;
  $('#cta-n').textContent = n ? `${n} recetas posibles con lo que tienes` : (r.casi.length ? `${r.casi.length} recetas si consigues 1 ingrediente` : 'Sin opciones: afloja un filtro');
}

/* ---------- Tarjeta de receta ---------- */
const COLORES = {d:'var(--coral)', s:'var(--green)'};
function cardHTML(c, edad, falta){
  const lista = listaIngredientes(c, edad);
  const por = porcion(c, edad);
  const nu = nutri(c, edad);
  const cons = CONSERVA[c.c];
  const perecNames = c.perec.map(id=>shortName(id)).join(', ');
  const consTxt = cons.d.replace('{lista}', perecNames || 'lácteos, huevo o carnes');
  const emoji = ING[c.ids.find(id=>['fru','ver'].includes(ING[id].c)) || c.ids[0]]?.e || '🍱';
  const tags = [];
  if (nu.f >= 3) tags.push('Buena fibra');
  if (nu.p >= 8) tags.push('Buena proteína');
  tags.push(c.sugar ? 'Con poca miel o chocolate' : 'Sin azúcar añadida');
  if (S.ings.size && c.usados) tags.unshift(`Usa ${c.usados} de tus ingredientes`);
  const ch = edad.min < 6 ? [...new Set(c.ids.filter(id=>ING[id].ch))].map(id=>`<b>${esc(shortName(id))}:</b> ${esc(ING[id].ch)}`) : [];
  const eqTxt = c.r.eq.length ? c.r.eq.map(e => { const q = EQUIPOS.find(x=>x[0]===e)||[]; return q[2]+' '+String(q[1]).split(' /')[0]; }).join(' · ') : '🙌 Sin cocinar';
  const fav = S.favs.some(f=>f.k===c.key);
  const tiempo = c.r.m >= 60 ? (c.r.m/60).toString().replace('.',',')+' h' : c.r.m+' min';
  return `
  <div class="card-top" style="--tc:${c.r.t==='d'?'var(--coral)':'var(--green)'}">
    <div class="card-emoji">${emoji}</div>
    <div>
      <div class="card-kind">${c.r.t==='d'?'Dulce':'Salado'} · ⏱ ${tiempo}${c.r.on?' + reposo de noche':''}</div>
      <h3>${esc(c.name)}</h3>
      <div class="card-eq">${eqTxt}</div>
    </div>
  </div>
  <p class="hook">${esc(c.d)}</p>
  ${falta && falta.length ? `<div class="falta">🛒 Te falta: <b>${falta.map(id=>esc(ING[id].n)).join(', ')}</b> <button class="mini" data-act="faltan">Añadir a la lista</button></div>` : ''}
  <div class="card-body">
    <div class="porcion">${por.batch ? `Rinde para <b>${por.rinde} loncheras</b>. Porción para ${edad.l}: <b>${por.txt}</b>` : `Porción para <b>${edad.l}</b>`}</div>
    <h4>Ingredientes</h4>
    <ul class="ings">${lista.map(x=>`<li class="${S.ings.size && !S.ings.has(x.id)?'no':''}">${esc(x.txt)}${x.o?' <em>(opcional)</em>':''}${x.otras.length?`<small>o también: ${x.otras.map(id=>esc(shortName(id))).join(', ')}</small>`:''}</li>`).join('')}<li class="basic">+ básicos: sal, aceite, canela u orégano según la receta</li></ul>
    <h4>Preparación</h4>
    <ol class="pasos">${c.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
    ${c.pres ? `<div class="pres">🎨 <b>Para que se lo coma:</b> ${esc(c.pres)}</div>` : ''}
    ${c.r.tip ? `<p class="tip">💡 ${esc(c.r.tip)}</p>` : ''}
    ${ch.length ? `<div class="seguro">👶 <b>Corte seguro para ${edad.l}</b><br>${ch.join('<br>')}</div>` : ''}
    <div class="cons cons-${c.c}">
      <div class="cons-h">${cons.ic} ${cons.t}</div>
      <p>${esc(consTxt)}</p>
      ${c.r.on ? `<p>🌙 Necesita reposar toda la noche en la refri.</p>` : ''}
      ${c.r.na ? `<p>📅 Puedes prepararlo la noche anterior: dura ${c.r.na} día${c.r.na>1?'s':''} en la refri, en táper cerrado.</p>` : ''}
    </div>
    <div class="nutri">
      <div><b>${nu.k}</b><span>kcal</span></div><div><b>${nu.p} g</b><span>proteína</span></div><div><b>${String(nu.f).replace('.',',')} g</b><span>fibra</span></div>
    </div>
    <div class="tags">${tags.map(t=>`<span>${t}</span>`).join('')}</div>
    <p class="aprox">Valores aproximados por porción.</p>
  </div>
  <div class="card-act">
    <button data-act="fav" class="${fav?'on':''}">${fav?'❤️ Guardada':'🤍 Guardar'}</button>
    <button data-act="wa">💬 WhatsApp</button>
    <button data-act="lista">🛒 A la lista</button>
  </div>`;
}
function bindCard(node, c, edad, falta){
  node.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.act;
    if (a==='fav'){
      const i = S.favs.findIndex(f=>f.k===c.key);
      if (i>=0) S.favs.splice(i,1); else S.favs.unshift({k:c.key, e:edad.id});
      store.set('favs', S.favs); renderNav();
      node.innerHTML = cardHTML(c, edad, falta); bindCard(node, c, edad, falta);
      if ($('#v-favs').classList.contains('show')) renderFavs();
    }
    if (a==='wa') compartir(c, edad);
    if (a==='lista') {
      const items = listaIngredientes(c, edad).filter(x => !S.ings.size || !S.ings.has(x.id)).map(x=>x.txt);
      if (!items.length) { toast('¡Ya tienes todo! 🎉'); return; }
      addLista(items, c.name); toast(S.ings.size ? 'Lo que te falta, a la lista 🛒' : 'Ingredientes a la lista 🛒');
    }
    if (a==='faltan') { addLista((falta||[]).map(id=>ING[id].n), c.name); toast('Añadido a tu lista 🛒'); }
  }));
}
function compartir(c, edad){
  const t = `🍱 *${c.name}* (para ${edad.l})\n_${c.d}_\n\n*Ingredientes:*\n${listaIngredientes(c,edad).map(x=>'• '+x.txt).join('\n')}\n\n*Preparación:*\n${c.steps.map((s,i)=>(i+1)+'. '+s).join('\n')}${c.pres?'\n\n🎨 '+c.pres:''}\n\n${CONSERVA[c.c].ic} ${CONSERVA[c.c].t}\n\nIdea de *Los snacks de mi peque* · Pekekit, una herramienta de Pablo Saul\npablosaul.github.io/pekekit`;
  window.open('https://wa.me/?text='+encodeURIComponent(t), '_blank');
}

/* ---------- Resultados ---------- */
function generar(nuevo=true){
  const r = filtrar(RECS, filtros());
  if (nuevo) S.vistos = new Set();
  let picks = elegir(r.full, S.vistos);
  if (picks.length < 3 && r.full.length > picks.length){ const ya = new Set(picks.map(p=>p.r.id)); S.vistos = new Set(); picks = picks.concat(elegir(r.full, ya, 3-picks.length)); }
  if (picks.length < 3){ const ya = new Set([...picks.map(p=>p.r.id), ...S.vistos]); picks = picks.concat(elegir(r.casi, ya, 3-picks.length)); }
  picks.forEach(p => S.vistos.add(p.r.id));
  const out = $('#resultados'); out.innerHTML = '';
  $('#res-wrap').classList.add('show');
  if (!picks.length) out.innerHTML = `<div class="vacio">😕 Con esos filtros no encontramos opciones.<br>Prueba con más tiempo, marca otro equipo (cocina o microondas) o agrega ingredientes.</div>`;
  picks.forEach(p => { const n = el('article', {class:'card'}); n.innerHTML = cardHTML(p, r.edad, p.falta); bindCard(n, p, r.edad, p.falta); out.appendChild(n); });
  const nf = r.full.length;
  $('#res-info').textContent = nf >= 3
    ? `${nf} recetas encajan con lo que tienes. Primero van las que aprovechan más tus ingredientes.`
    : nf > 0
      ? `${nf === 1 ? 'Solo 1 receta encaja' : 'Solo '+nf+' recetas encajan'} con todo lo que tienes; las demás necesitan 1 ingrediente más.`
      : (r.casi.length ? 'No hay recetas con todo lo que marcaste; estas solo necesitan 1 ingrediente más.' : '');
  $('#res-wrap').scrollIntoView({behavior:'smooth', block:'start'});
}
$('#btn-ver').addEventListener('click', () => generar(true));
$('#btn-otras').addEventListener('click', () => generar(false));

/* ---------- Lista de compras ---------- */
function addLista(items, origen){
  items.forEach(t => { if (!S.lista.some(x=>x.t===t)) S.lista.push({t, o:origen, ok:false}); });
  store.set('lista', S.lista); renderNav();
}
function renderLista(){
  const w = $('#lista'); w.innerHTML = '';
  if (!S.lista.length){ w.innerHTML = '<div class="vacio">Tu lista está vacía. Toca “🛒 A la lista” en cualquier receta.</div>'; return; }
  S.lista.forEach((x, i) => {
    const row = el('label', {class:'li'+(x.ok?' ok':'')}, `<input type="checkbox" ${x.ok?'checked':''}><span>${esc(x.t)}<small>${esc(x.o||'')}</small></span><button class="x" aria-label="Quitar">✕</button>`);
    row.querySelector('input').addEventListener('change', e => { x.ok = e.target.checked; store.set('lista', S.lista); renderLista(); });
    row.querySelector('.x').addEventListener('click', e => { e.preventDefault(); S.lista.splice(i,1); store.set('lista', S.lista); renderLista(); renderNav(); });
    w.appendChild(row);
  });
}
$('#lista-wa').addEventListener('click', () => {
  const t = `🛒 *Lista para la lonchera*\n${S.lista.filter(x=>!x.ok).map(x=>'• '+x.t).join('\n')}\n\nLos snacks de mi peque · Pekekit, una herramienta de Pablo Saul\npablosaul.github.io/pekekit`;
  window.open('https://wa.me/?text='+encodeURIComponent(t), '_blank');
});
$('#lista-borrar').addEventListener('click', () => { S.lista = S.lista.filter(x=>!x.ok); store.set('lista', S.lista); renderLista(); renderNav(); });

/* ---------- Favoritos ---------- */
function renderFavs(){
  const w = $('#favs'); w.innerHTML = '';
  const favs = S.favs.filter(f => BY_ID[f.k]);
  if (!favs.length){ w.innerHTML = '<div class="vacio">Aún no guardas recetas. Toca “🤍 Guardar” en las que le gusten a tu peque.</div>'; return; }
  favs.forEach(f => {
    const edad = EDADES.find(e=>e.id===f.e) || EDADES[1];
    const base = {alg:new Set(), otros:'', ings:new Set()};
    const c = resolver(BY_ID[f.k], prepFiltro(Object.assign({}, filtros()))) || resolver(BY_ID[f.k], prepFiltro(base));
    const d = el('details', {class:'fav'});
    d.innerHTML = `<summary><span>${c.r.t==='d'?'🍓':'🧀'}</span> ${esc(c.name)} <small>${edad.l}</small></summary>`;
    const n = el('article', {class:'card'}); n.innerHTML = cardHTML(c, edad, c.falta); bindCard(n, c, edad, c.falta);
    d.appendChild(n); w.appendChild(d);
  });
}

/* ---------- Navegación ---------- */
function renderNav(){
  $('#n-favs').textContent = S.favs.length || '';
  $('#n-lista').textContent = S.lista.filter(x=>!x.ok).length || '';
}
document.querySelectorAll('.nav button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('on', x===b));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('show', v.id===b.dataset.v));
  if (b.dataset.v==='v-favs') renderFavs();
  if (b.dataset.v==='v-lista') renderLista();
  window.scrollTo({top:0});
}));

let tt;
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'), 1800); }

renderForm(); renderNav(); updateCount();
})();
