/* reports.js - reports, profit calculations and CSV export */
let RT='inventory';
const RNAMES={inventory:'Complete inventory report',sales:'Sales report',purchases:'Purchase report',low:'Low-stock report',out:'Out-of-stock report',stock:'Product-wise stock report',profit:'Profit summary'};
const n2=x=>(Math.round(x*100)/100).toFixed(2);
function mkReport(t){const d=Store.d,S=d.sales.filter(s=>inRange(s.date)),P=d.purchases.filter(p=>inRange(p.date)),items=l=>l.map(i=>i.name+' x'+i.qty).join('; ');
 const prow=p=>[p.id,p.name,p.cat,p.sup,p.qty,p.min,n2(p.pp),n2(p.sp),n2(p.qty*p.pp),Inv.status(p)],ph=['ID','Name','Category','Supplier','Qty','Min','Buy price','Sell price','Stock value','Status'];
 if(t==='inventory')return {h:ph,r:d.products.map(prow)};
 if(t==='low')return {h:ph,r:d.products.filter(p=>Inv.status(p)==='low').map(prow)};
 if(t==='out')return {h:ph,r:d.products.filter(p=>Inv.status(p)==='out').map(prow)};
 if(t==='sales')return {h:['Sale ID','Date','Items','Subtotal','Discount','Total','By'],r:S.map(s=>[s.id,fd(s.date),items(s.items),n2(s.sub),n2(s.disc),n2(s.total),s.by])};
 if(t==='purchases')return {h:['Purchase ID','Date','Supplier','Items','Total','By'],r:P.map(p=>[p.id,fd(p.date),p.supName,items(p.items),n2(p.total),p.by])};
 if(t==='stock')return {h:['ID','Name','Current stock','Sold (period)','Purchased (period)','Status'],r:d.products.map(p=>[p.id,p.name,p.qty,S.reduce((a,s)=>a+s.items.filter(i=>i.pid===p.id).reduce((b,i)=>b+i.qty,0),0),P.reduce((a,s)=>a+s.items.filter(i=>i.pid===p.id).reduce((b,i)=>b+i.qty,0),0),Inv.status(p)])};
 const r=S.map(s=>[s.id,fd(s.date),n2(s.total),n2(s.items.reduce((a,i)=>a+i.cost*i.qty,0)),n2(s.disc),n2(s.profit)]);
 return {h:['Sale ID','Date','Revenue','Cost of goods','Discount given','Estimated profit'],r:[...r,['TOTAL','',n2(S.reduce((a,s)=>a+s.total,0)),n2(S.reduce((a,s)=>a+s.items.reduce((b,i)=>b+i.cost*i.qty,0),0)),n2(S.reduce((a,s)=>a+s.disc,0)),n2(S.reduce((a,s)=>a+s.profit,0))]]}}
function pgReports(){RT='inventory';$('#main').innerHTML=`<div class="panel"><div class="row"><select onchange="RT=this.value;drawRep()">${Object.entries(RNAMES).map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select>${rangeUI('drawRep()')}<button class="btn pri" onclick="exportRep()">Export CSV</button></div></div><div id="sum"></div><div class="panel"><h3 id="rt"></h3><div id="tbl"></div></div>`;drawRep()}
function drawRep(){const S=Store.d.sales.filter(s=>inRange(s.date)),P=Store.d.purchases.filter(p=>inRange(p.date)),rev=S.reduce((a,s)=>a+s.total,0),exp=P.reduce((a,p)=>a+p.total,0),pr=S.reduce((a,s)=>a+s.profit,0);
 $('#sum').innerHTML=`<div class="cards"><div class="card s"><span class="ic">💰</span><div><small>Sales revenue</small><b>${fmt(rev)}</b></div></div><div class="card w"><span class="ic">🛒</span><div><small>Purchase expenses</small><b>${fmt(exp)}</b></div></div><div class="card"><span class="ic">📈</span><div><small>Estimated profit</small><b>${fmt(pr)}</b></div></div></div><p class="mu sm">Estimated profit = (Selling price - Purchase price) x Quantity sold - Discount. Purchase expenses are money spent on buying stock and are shown separately.</p>`;
 const r=mkReport(RT);$('#rt').textContent=RNAMES[RT];$('#tbl').innerHTML=table(r.h,r.r.map(x=>x.map(esc)),'No records for this report and period.')}
function exportRep(){const r=mkReport(RT);csv(RT+'-report',[r.h,...r.r])}
