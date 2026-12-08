/* auth.js - login, logout, profile and settings (demo-only security) */
const Auth={user:null,
 restore(){const id=sessionStorage.getItem(SKEY);this.user=Store.d.users.find(u=>u.id===id)||null},
 isAdmin(){return !!this.user&&this.user.role==='admin'},
 login(e,p){const u=Store.d.users.find(x=>x.email.toLowerCase()===e.trim().toLowerCase()&&x.pass===p);if(!u)return false;this.user=u;sessionStorage.setItem(SKEY,u.id);return true},
 logout(){this.user=null;sessionStorage.removeItem(SKEY);start()}};
function adm(){if(Auth.isAdmin())return false;toast('Administrator access required','error');return true}
function fillLogin(r){$('#le').value=r+'@inventory.com';$('#lp').value=r+'123'}
function doLogin(ev){ev.preventDefault();const e=$('#le').value,p=$('#lp').value;
 if(!e||!p)return toast('Enter email and password','error');
 if(Auth.login(e,p)){$('#lp').value='';start()}else toast('Invalid email or password','error')}
function pgProfile(){const u=Auth.user,A=Auth.isAdmin();
 $('#main').innerHTML=`<div class="panel"><h3>My account (${u.role})</h3><form onsubmit="saveProfile(event)" class="fg"><label>Name<input id="pn" value="${esc(u.name)}" required></label><label>Email<input id="pe" type="email" value="${esc(u.email)}" required></label>
 <label>New password (optional)<input id="pw" type="password" minlength="6" placeholder="Leave blank to keep current"></label><label>Current password (required to save)<input id="pc" type="password" required></label>
 <div class="full"><button class="btn pri">Save changes</button></div></form></div>`+(A?`<div class="panel"><h3>Data tools</h3><div class="row"><button class="btn" onclick="backup()">⬇ Download JSON backup</button>
 <label class="btn" style="margin:0">⬆ Restore from backup<input type="file" accept=".json" hidden onchange="restore(this)"></label><button class="btn red" onclick="resetDemo()">Reset Demo Data</button></div>
 <p class="mu sm">Reset Demo Data deletes everything and reloads the sample records. Take a backup first.</p></div>`:'')+
 `<div class="panel"><h3>About security</h3><p class="mu">This project stores users and passwords in browser LocalStorage in plain text, so it is only for demonstration. A real inventory system needs a server, a database and hashed passwords.</p></div>`}
function saveProfile(ev){ev.preventDefault();const u=Auth.user,n=$('#pn').value.trim(),e=$('#pe').value.trim(),pw=$('#pw').value;
 if($('#pc').value!==u.pass)return toast('Current password is wrong','error');
 if(!n)return toast('Name is required','error');if(pw&&pw.length<6)return toast('New password needs at least 6 characters','error');
 if(Store.d.users.some(x=>x.id!==u.id&&x.email.toLowerCase()===e.toLowerCase()))return toast('That email is already used','error');
 u.name=n;u.email=e;if(pw)u.pass=pw;Store.save();$('#who').textContent=u.name+' ('+u.role+')';toast('Account updated');pgProfile()}
function backup(){if(adm())return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Store.d,null,1)],{type:'application/json'}));
 a.download='inventory-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();toast('Backup downloaded')}
function restore(inp){if(adm())return;const f=inp.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{const x=JSON.parse(r.result);if(!['users','products','suppliers','categories','sales','purchases','moves'].every(k=>Array.isArray(x[k]))||!x.counters||!x.users.some(u=>u.role==='admin'))throw 0;
  Store.d=x;Store.save();Auth.restore();toast('Backup restored');start()}catch(e){toast('Invalid backup file','error')}};r.readAsText(f);inp.value=''}
function resetDemo(){if(adm())return;confirmBox('Reset all data to the original demo data? Current records will be lost.',()=>{Store.reset();toast('Demo data restored');start()})}
