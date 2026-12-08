/* app.js - navigation, dashboard and common helpers */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'₹'+(Number(n)||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const fd=i=>new Date(i).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
function toast(m,t='ok'){const e=document.createElement('div');e.className='t '+t;e.textContent=m;$('#toast').appendChild(e);setTimeout(()=>e.remove(),3200)}
function openModal(h){$('#box').innerHTML=h;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true;$('#box').innerHTML=''}
function confirmBox(msg,fn){window._cf=fn;openModal(`<h3>Please confirm</h3><p>${esc(msg)}</p><div class="row end"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn red" onclick="const f=window._cf;closeModal();f()">Yes, continue</button></div>`)}
function table(h,rows,empty){if(!rows.length)return `<div class="empty">${esc(empty||'No records found.')}</div>`;return `<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function csv(name,rows){const t=rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\r\n'),a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download=name+'.csv';document.body.appendChild(a);a.click();a.remove();toast('Saved '+name+'.csv')}
/* date range filter shared by history and reports */
const R={k:'all',from:'',to:''};
function rangeUI(fn){const j=`this.parentNode.querySelector('select:last-of-type').value='custom';R.k='custom';${fn}`;
 return `<select onchange="R.k=this.value;${fn}"><option value="all">All time</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range</option></select><input type="date" title="From" onchange="R.from=this.value;R.k='custom';this.parentNode.querySelector('.rs').value='custom';${fn}"><input type="date" title="To" onchange="R.to=this.value;R.k='custom';this.parentNode.querySelector('.rs').value='custom';${fn}">`.replace('<select onchange="R.k','<select class="rs" onchange="R.k')}
function inRange(iso){const t=new Date(iso).getTime(),n=new Date(),sod=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime();
 if(R.k==='today')return t>=sod;if(R.k==='7')return t>=sod-6*864e5;if(R.k==='30')return t>=sod-29*864e5;
 if(R.k==='custom'){const f=R.from?new Date(R.from+'T00:00:00').getTime():-Infinity,e=R.to?new Date(R.to+'T23:59:59').getTime():Infinity;return t>=f&&t<=e}return true}
/* navigation */
const NAV={dashboard:['🏠','Dashboard',['admin','staff']],products:['📦','Products',['admin','staff']],categories:['🏷️','Categories',['admin']],suppliers:['🚚','Suppliers',['admin']],stock:['📊','Stock',['admin','staff']],sales:['🧾','Sales',['admin','staff']],purchases:['🛒','Purchases',['admin']],history:['🕘','History',['admin','staff']],reports:['📑','Reports',['admin']],profile:['⚙️','Profile & Settings',['admin','staff']]};
const PAGES={dashboard:pgDash,products:pgProducts,categories:pgCategories,suppliers:pgSuppliers,stock:pgStock,sales:pgSales,purchases:pgPurchases,history:pgHistory,reports:pgReports,profile:pgProfile};
let cur='dashboard';
function go(p){if(!Auth.user)return;if(!NAV[p]||!NAV[p][2].includes(Auth.user.role)){toast('You do not have access to that page','error');p='dashboard'}
 cur=p;R.k='all';R.from=R.to='';if(p!=='purchases')pcart=[];closeModal();$('#nav').innerHTML=Object.entries(NAV).filter(e=>e[1][2].includes(Auth.user.role)).map(([k,v])=>`<a class="${k===p?'on':''}" onclick="go('${k}')">${v[0]} ${v[1]}</a>`).join('');
 $('#title').textContent=NAV[p][1];PAGES[p]();$('#side').classList.remove('open');window.scrollTo(0,0)}
function start(){const u=Auth.user;$('#login').hidden=!!u;$('#app').hidden=!u;if(u){$('#who').textContent=u.name+' ('+u.role+')';go('dashboard')}}
window.addEventListener('load',()=>{Store.load();Auth.restore();start()});
/* dashboard */
function pgDash(){const d=Store.d,A=Auth.isAdmin(),ps=d.products,low=ps.filter(p=>Inv.status(p)==='low'),out=ps.filter(p=>Inv.status(p)==='out'),sl=A?d.sales:d.sales.filter(s=>s.uid===Auth.user.id);
 const C=(i,l,v,c='')=>`<div class="card ${c}"><span class="ic">${i}</span><div><small>${l}</small><b>${v}</b></div></div>`;
 const best={};d.sales.forEach(s=>s.items.forEach(i=>best[i.name]=(best[i.name]||0)+i.qty));
 $('#main').innerHTML=`<div class="cards">${C('📦','Total products',ps.length)}${C('🔢','Total stock quantity',ps.reduce((a,p)=>a+p.qty,0))}${A?C('💼','Inventory purchase value',fmt(ps.reduce((a,p)=>a+p.qty*p.pp,0))):''}${C('💰',A?'Total sales':'My total sales',fmt(sl.reduce((a,s)=>a+s.total,0)),'s')}${C('⚠️','Low stock products',low.length,'w')}${C('⛔','Out-of-stock products',out.length,'d')}</div>
 <div class="row"><button class="btn pri" onclick="go('sales')">Record sale</button>${A?`<button class="btn" onclick="go('products');openProduct()">Add product</button><button class="btn" onclick="go('purchases')">Record purchase</button>`:''}</div>
 <div class="g2"><div class="panel"><h3>Recent sales</h3>${table(['ID','Date','Total',''],sl.slice(0,5).map(s=>[s.id,fd(s.date),fmt(s.total),`<button class="btn sm" onclick="showReceipt('${s.id}')">Receipt</button>`]),'No sales yet.')}</div>
 ${A?`<div class="panel"><h3>Recent purchases</h3>${table(['ID','Date','Supplier','Total'],d.purchases.slice(0,5).map(p=>[p.id,fd(p.date),esc(p.supName),fmt(p.total)]),'No purchases yet.')}</div>`:''}
 <div class="panel"><h3>Low and out-of-stock products</h3>${table(['Product','Qty','Status'],[...out,...low].map(p=>[esc(p.name),p.qty,Inv.badge(p)]),'All products are well stocked.')}</div>
 <div class="panel"><h3>Best-selling products</h3>${table(['Product','Units sold'],Object.entries(best).sort((a,b)=>b[1]-a[1]).slice(0,5).map(e=>[esc(e[0]),e[1]]),'No sales yet.')}</div>
 <div class="panel"><h3>Category-wise summary</h3>${table(['Category','Products','Units in stock'],d.categories.map(c=>{const x=ps.filter(p=>p.cat===c);return [esc(c),x.length,x.reduce((a,p)=>a+p.qty,0)]}),'No categories yet.')}</div></div>`}
