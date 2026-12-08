/* products.js - products and categories */
const PF={q:'',cat:'',st:'',sort:'name'};let tmpImg='';
const catOpts=s=>Store.d.categories.map(c=>`<option ${c===s?'selected':''}>${esc(c)}</option>`).join('');
const SORT={name:(a,b)=>a.name.localeCompare(b.name),price:(a,b)=>a.sp-b.sp,'price-d':(a,b)=>b.sp-a.sp,qty:(a,b)=>a.qty-b.qty,'qty-d':(a,b)=>b.qty-a.qty};
function pgProducts(){const A=Auth.isAdmin(),sel=(v,k)=>v===PF[k]?'selected':'';
 $('#main').innerHTML=`<div class="panel"><div class="row"><input placeholder="Search by name or product ID" value="${esc(PF.q)}" oninput="PF.q=this.value;drawProd()">
 <select onchange="PF.cat=this.value;drawProd()"><option value="">All categories</option>${catOpts(PF.cat)}</select>
 <select onchange="PF.st=this.value;drawProd()"><option value="">All stock status</option><option value="ok" ${sel('ok','st')}>In stock</option><option value="low" ${sel('low','st')}>Low stock</option><option value="out" ${sel('out','st')}>Out of stock</option></select>
 <select onchange="PF.sort=this.value;drawProd()">${[['name','Sort: Name'],['price','Price: low to high'],['price-d','Price: high to low'],['qty','Quantity: low to high'],['qty-d','Quantity: high to low']].map(o=>`<option value="${o[0]}" ${sel(o[0],'sort')}>${o[1]}</option>`).join('')}</select>
 ${A?`<button class="btn pri" onclick="openProduct()">+ Add product</button><button class="btn" onclick="exportProducts()">Export CSV</button>`:''}</div><div id="tbl"></div></div>`;drawProd()}
function filtProd(){const q=PF.q.toLowerCase();return Store.d.products.filter(p=>(p.name+' '+p.id).toLowerCase().includes(q)&&(!PF.cat||p.cat===PF.cat)&&(!PF.st||Inv.status(p)===PF.st)).sort(SORT[PF.sort])}
function drawProd(){const A=Auth.isAdmin();
 $('#tbl').innerHTML=table(['','ID','Name','Category','Buy price','Sell price','Qty','Status','Actions'].filter(h=>A||h!=='Buy price'),filtProd().map(p=>[
  p.img?`<img class="thumb" src="${p.img}" alt="">`:'<span class="thumb"></span>',p.id,esc(p.name),esc(p.cat),...(A?[fmt(p.pp)]:[]),fmt(p.sp),p.qty,Inv.badge(p),
  `<button class="btn sm" onclick="viewProduct('${p.id}')">View</button>`+(A?`<button class="btn sm" onclick="openProduct('${p.id}')">Edit</button><button class="btn sm red" onclick="delProduct('${p.id}')">Delete</button>`:'')]),'No products found. Try changing the search or filters'+(A?', or add a new product.':'.'))}
function exportProducts(){if(adm())return;csv('products',[['ID','Name','Category','Supplier','Purchase price','Selling price','Quantity','Minimum stock','Status'],...filtProd().map(p=>[p.id,p.name,p.cat,p.sup,p.pp,p.sp,p.qty,p.min,Inv.status(p)])])}
function viewProduct(id){const p=Inv.prod(id),A=Auth.isAdmin();openModal(`<h3>${esc(p.name)} <small class="mu">${p.id}</small></h3>${p.img?`<img src="${p.img}" style="max-width:160px;border-radius:8px" alt="">`:''}<p>${esc(p.desc)||'No description.'}</p>
 <p>Category: <b>${esc(p.cat)}</b><br>Supplier: <b>${esc(p.sup)||'-'}</b><br>${A?`Purchase price: <b>${fmt(p.pp)}</b><br>`:''}Selling price: <b>${fmt(p.sp)}</b><br>In stock: <b>${p.qty}</b> (minimum ${p.min}) ${Inv.badge(p)}</p><div class="row end"><button class="btn" onclick="closeModal()">Close</button></div>`)}
function pickImg(i){const f=i.files[0];if(!f)return;if(f.size>250000){i.value='';return toast('Image must be smaller than 250 KB','error')}
 const r=new FileReader();r.onload=()=>{tmpImg=r.result;$('#pv').src=tmpImg;$('#pv').hidden=false};r.readAsDataURL(f)}
function openProduct(id){if(adm())return;const p=id?Inv.prod(id):{};tmpImg=p.img||'';
 openModal(`<h3>${id?'Edit product '+id:'Add product'}</h3><form class="fg" onsubmit="saveProduct(event,'${id||''}')">
 <label>Product name*<input id="f_n" value="${esc(p.name)}" required></label><label>Category*<select id="f_c">${catOpts(p.cat)}</select></label>
 <label>Purchase price (₹)*<input id="f_pp" type="number" min="0" step="0.01" value="${p.pp??''}" required></label><label>Selling price (₹)*<input id="f_sp" type="number" min="0" step="0.01" value="${p.sp??''}" required></label>
 <label>Quantity in stock*<input id="f_q" type="number" min="0" step="1" value="${p.qty??0}" required></label><label>Minimum stock level*<input id="f_m" type="number" min="0" step="1" value="${p.min??5}" required></label>
 <label class="full">Supplier<select id="f_s"><option value="">-- none --</option>${Store.d.suppliers.map(s=>`<option ${s.name===p.sup?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
 <label class="full">Description<textarea id="f_d" rows="2">${esc(p.desc)}</textarea></label><label class="full">Image (optional, under 250 KB)<input type="file" accept="image/*" onchange="pickImg(this)"></label>
 <img id="pv" class="thumb" ${tmpImg?`src="${tmpImg}"`:'hidden'} alt=""><div class="full row end"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn pri">Save product</button></div></form>`)}
function saveProduct(ev,id){ev.preventDefault();if(adm())return;const v=k=>$('#f_'+k).value.trim();
 const name=v('n'),pp=parseFloat(v('pp')),sp=parseFloat(v('sp')),qty=parseInt(v('q')),min=parseInt(v('m'));
 if(!name)return toast('Product name is required','error');if(!Store.d.categories.length)return toast('Add a category first','error');
 if(isNaN(pp)||pp<0||isNaN(sp)||sp<0)return toast('Enter valid prices','error');if(sp<pp)return toast('Selling price cannot be below purchase price','error');
 if(isNaN(qty)||qty<0||isNaN(min)||min<0)return toast('Quantity and minimum stock must be whole numbers (0 or more)','error');
 if(Store.d.products.some(p=>p.id!==id&&p.name.toLowerCase()===name.toLowerCase()))return toast('A product with this name already exists','error');
 const data={name,cat:v('c'),sup:v('s'),desc:v('d'),pp,sp,min,img:tmpImg};
 if(id){const p=Inv.prod(id),chg=qty-p.qty;Object.assign(p,data);if(chg)Inv.move(p,'Manual adjustment',chg,'Edited product',Auth.user.name)}
 else{const p={id:Store.id('P'),qty:0,...data};Store.d.products.push(p);if(qty)Inv.move(p,'Opening stock',qty,'New product',Auth.user.name)}
 Store.save();closeModal();toast('Product saved');PAGES[cur]()}
function delProduct(id){if(adm())return;const p=Inv.prod(id);confirmBox(`Delete "${p.name}"? This cannot be undone.`,()=>{Store.d.products=Store.d.products.filter(x=>x.id!==id);Store.save();toast('Product deleted');PAGES[cur]()})}
/* categories */
function pgCategories(){const d=Store.d;
 $('#main').innerHTML=`<div class="panel"><h3>Add category</h3><form class="row" onsubmit="addCat(event)"><input id="cn" placeholder="Category name" required><button class="btn pri">Add category</button></form></div><div class="panel"><h3>Categories</h3>`+
 table(['Category','Products','Actions'],d.categories.map((c,i)=>{const n=d.products.filter(p=>p.cat===c).length;return [esc(c),n,`<button class="btn sm" onclick="PF.q='';PF.st='';PF.cat=Store.d.categories[${i}];go('products')">View products</button><button class="btn sm" onclick="editCat(${i})">Edit</button><button class="btn sm red" onclick="delCat(${i})">Delete</button>`]}),'No categories yet. Add one above.')+'</div>'}
function catOk(n,skip){if(!n)return 'Category name is required';if(Store.d.categories.some((c,i)=>i!==skip&&c.toLowerCase()===n.toLowerCase()))return 'Category already exists';return ''}
function addCat(ev){ev.preventDefault();if(adm())return;const n=$('#cn').value.trim(),e=catOk(n,-1);if(e)return toast(e,'error');Store.d.categories.push(n);Store.save();toast('Category added');pgCategories()}
function editCat(i){if(adm())return;openModal(`<h3>Rename category</h3><form onsubmit="saveCat(event,${i})"><label>Name<input id="cn2" value="${esc(Store.d.categories[i])}" required></label><div class="row end"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button class="btn pri">Save</button></div></form>`)}
function saveCat(ev,i){ev.preventDefault();if(adm())return;const n=$('#cn2').value.trim(),e=catOk(n,i);if(e)return toast(e,'error');const old=Store.d.categories[i];Store.d.categories[i]=n;Store.d.products.forEach(p=>{if(p.cat===old)p.cat=n});Store.save();closeModal();toast('Category renamed');pgCategories()}
function delCat(i){if(adm())return;const c=Store.d.categories[i];if(Store.d.products.some(p=>p.cat===c))return toast('Category is in use. Move or delete its products first.','error');
 confirmBox(`Delete category "${c}"?`,()=>{Store.d.categories.splice(i,1);Store.save();toast('Category deleted');pgCategories()})}
