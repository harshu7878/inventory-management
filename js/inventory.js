/* inventory.js - stock logic (sales, purchases, adjustments, history) and Stock page */
const Inv={
 status(p){return p.qty<=0?'out':p.qty<=p.min?'low':'ok'},
 badge(p){const s=this.status(p);return `<span class="b ${s}">${{out:'Out of stock',low:'Low stock',ok:'In stock'}[s]}</span>`},
 prod(id){return Store.d.products.find(p=>p.id===id)},
 move(p,type,chg,note,by,date){p.qty+=chg;Store.d.moves.unshift({date:date||new Date().toISOString(),pid:p.id,name:p.name,type,chg,after:p.qty,note:note||'',by})},
 sale(items,disc,user,date){
  const m={};items.forEach(i=>m[i.pid]=(m[i.pid]||0)+Number(i.qty));const lines=[];
  for(const id in m){const p=this.prod(id),q=m[id];if(!p)throw Error('Product not found');
   if(!Number.isInteger(q)||q<=0)throw Error('Invalid quantity for '+p.name);
   if(q>p.qty)throw Error(`Not enough stock for ${p.name} (available: ${p.qty})`);
   lines.push({pid:id,name:p.name,qty:q,price:p.sp,cost:p.pp})}
  if(!lines.length)throw Error('Add at least one product to the bill');
  const sub=lines.reduce((a,l)=>a+l.price*l.qty,0);disc=Number(disc)||0;
  if(disc<0||disc>sub)throw Error('Discount must be between 0 and the subtotal');
  const id=Store.id('SL',4),dt=date||new Date().toISOString();
  lines.forEach(l=>this.move(this.prod(l.pid),'Sale',-l.qty,id,user.name,dt));
  const s={id,date:dt,items:lines,sub,disc,total:sub-disc,profit:lines.reduce((a,l)=>a+(l.price-l.cost)*l.qty,0)-disc,by:user.name,uid:user.id};
  Store.d.sales.unshift(s);Store.save();return s},
 purchase(supId,items,user,date){
  const sup=Store.d.suppliers.find(s=>s.id===supId);if(!sup)throw Error('Select a supplier');
  if(!items.length)throw Error('Add at least one product line');
  const lines=items.map(i=>{const p=this.prod(i.pid);if(!p)throw Error('Product not found');
   if(!Number.isInteger(i.qty)||i.qty<=0||!(i.cost>=0))throw Error('Invalid quantity or cost for '+p.name);
   return {pid:p.id,name:p.name,qty:i.qty,cost:i.cost}});
  const id=Store.id('PR',4),dt=date||new Date().toISOString();
  lines.forEach(l=>{const p=this.prod(l.pid);this.move(p,'Purchase',l.qty,id,user.name,dt);p.pp=l.cost});
  const pu={id,date:dt,supId,supName:sup.name,items:lines,total:lines.reduce((a,l)=>a+l.qty*l.cost,0),by:user.name};
  Store.d.purchases.unshift(pu);Store.save();return pu},
 adjust(pid,nq,note,user){const p=this.prod(pid);if(!p)throw Error('Product not found');
  if(!Number.isInteger(nq)||nq<0)throw Error('Quantity must be a whole number (0 or more)');
  if(nq===p.qty)throw Error('New quantity is the same as current stock');
  this.move(p,'Manual adjustment',nq-p.qty,note,user.name);Store.save()}
};
let SQ='';
function pgStock(){const ps=Store.d.products,lo=ps.filter(p=>Inv.status(p)==='low'),ou=ps.filter(p=>Inv.status(p)==='out');
 $('#main').innerHTML=(ou.length?`<div class="alert d">⛔ Out of stock: ${ou.map(p=>esc(p.name)).join(', ')}</div>`:'')+(lo.length?`<div class="alert w">⚠️ Low stock: ${lo.map(p=>esc(p.name)+' ('+p.qty+')').join(', ')}</div>`:'')+
 `<div class="panel"><h3>Current stock</h3><div class="row"><input placeholder="Search product" value="${esc(SQ)}" oninput="SQ=this.value;drawStock()"></div><div id="tbl"></div></div><div class="panel"><h3>Stock movement history (latest 60)</h3>${table(['Date','Product','Type','Change','Stock after','Note','By'],Store.d.moves.slice(0,60).map(m=>[fd(m.date),esc(m.name),esc(m.type),(m.chg>0?'+':'')+m.chg,m.after,esc(m.note),esc(m.by)]),'No stock movements yet.')}</div>`;drawStock()}
function drawStock(){const A=Auth.isAdmin(),q=SQ.toLowerCase();
 $('#tbl').innerHTML=table(['ID','Product','In stock','Minimum','Status',...(A?['']:[])],Store.d.products.filter(p=>(p.name+p.id).toLowerCase().includes(q)).map(p=>[p.id,esc(p.name),p.qty,p.min,Inv.badge(p),...(A?[`<button class="btn sm" onclick="adjModal('${p.id}')">Adjust</button>`]:[])]),'No products match your search.')}
function adjModal(id){if(adm())return;const p=Inv.prod(id);openModal(`<h3>Adjust stock: ${esc(p.name)}</h3><p>Current stock: <b>${p.qty}</b></p><form onsubmit="saveAdj(event,'${id}')"><label>New quantity<input id="aq" type="number" min="0" step="1" value="${p.qty}" required></label><label>Reason<input id="an" placeholder="e.g. damaged items, recount" required></label><div class="row end"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn pri">Save</button></div></form>`)}
function saveAdj(ev,id){ev.preventDefault();if(adm())return;try{Inv.adjust(id,parseInt($('#aq').value),$('#an').value.trim(),Auth.user);closeModal();toast('Stock updated');pgStock()}catch(e){toast(e.message,'error')}}
