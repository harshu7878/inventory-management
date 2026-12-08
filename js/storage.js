/* storage.js - LocalStorage management + sample data */
const KEY='ims_data_v1',SKEY='ims_session_v1';
const Store={
 d:null,
 load(){try{const x=JSON.parse(localStorage.getItem(KEY));
  if(!x||!['users','products','suppliers','categories','sales','purchases','moves'].every(k=>Array.isArray(x[k]))||!x.counters)throw 0;
  this.d=x}catch(e){this.seed()}return this.d},
 save(){try{localStorage.setItem(KEY,JSON.stringify(this.d))}catch(e){alert('Could not save data (storage full or blocked).')}},
 id(p,n=3){const c=this.d.counters;c[p]=(c[p]||0)+1;return p+String(c[p]).padStart(n,'0')},
 reset(){localStorage.removeItem(KEY);sessionStorage.removeItem(SKEY);this.seed()},
 seed(){
  const d=this.d={users:[],categories:['Electronics','Grocery','Stationery','Clothing','Accessories'],suppliers:[],products:[],sales:[],purchases:[],moves:[],counters:{}};
  [['Admin','admin@inventory.com','admin123','admin'],['Staff','staff@inventory.com','staff123','staff']].forEach(u=>d.users.push({id:this.id('U'),name:u[0],email:u[1],pass:u[2],role:u[3]}));
  [['TechWorld Distributors','9876543210','sales@techworld.com','12 Market Road, Aligarh'],['FreshMart Wholesale','9811122233','orders@freshmart.com','45 Mandi Gate, Agra'],['StyleHub Traders','9899900011','hello@stylehub.com','7 Civil Lines, Delhi']]
   .forEach(s=>d.suppliers.push({id:this.id('S'),name:s[0],phone:s[1],email:s[2],addr:s[3]}));
  const T='TechWorld Distributors',F='FreshMart Wholesale',S='StyleHub Traders';
  [['Wireless Mouse','Electronics',350,550,25,10,T],['USB Keyboard','Electronics',600,899,8,10,T],['Basmati Rice 5kg','Grocery',420,520,40,15,F],['Sunflower Oil 1L','Grocery',130,165,0,10,F],
   ['Notebook A4','Stationery',45,70,60,20,F],['Ball Pen Pack (10)','Stationery',40,60,12,15,F],['Cotton T-Shirt','Clothing',220,399,30,10,S],['Denim Jeans','Clothing',650,1199,14,8,S],
   ['Phone Case','Accessories',80,199,50,20,S],['Leather Wallet','Accessories',300,599,6,8,S]].forEach(p=>{
   const id=this.id('P');d.products.push({id,name:p[0],cat:p[1],desc:p[0]+' (sample item)',pp:p[2],sp:p[3],qty:p[4],min:p[5],sup:p[6],img:''});
   d.moves.push({date:new Date().toISOString(),pid:id,name:p[0],type:'Opening stock',chg:p[4],after:p[4],note:'Sample data',by:'System'})});
  const ago=n=>new Date(Date.now()-n*864e5).toISOString(),A={id:'U001',name:'Admin'},St={id:'U002',name:'Staff'};
  Inv.purchase('S001',[{pid:'P001',qty:10,cost:350}],A,ago(6));
  Inv.sale([{pid:'P001',qty:3},{pid:'P003',qty:5}],0,A,ago(5));
  Inv.sale([{pid:'P005',qty:10},{pid:'P007',qty:2}],20,St,ago(2));
  Inv.sale([{pid:'P009',qty:4},{pid:'P002',qty:1}],0,St,ago(0));
  this.save()}
};
