// visual polish, two-color branding, better upload, phone sign-in, member phone numbers, shop redesign
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Cairo:wght@400;600;700;800&display=swap"><style>
body,button,input,select,textarea{font-family:'Plus Jakarta Sans','Cairo',system-ui,sans-serif!important}
h1{font-weight:800;letter-spacing:-.02em}h2{font-weight:700}
input,select,textarea{width:100%;background:var(--c2);color:var(--tx);border:1.5px solid var(--bd);border-radius:14px!important;padding:13px 14px;min-height:50px;font-size:16px;outline:0;transition:border-color .15s,box-shadow .15s}
textarea{resize:vertical;line-height:1.5}input:focus,select:focus,textarea:focus{border-color:var(--or);box-shadow:0 0 0 4px color-mix(in srgb,var(--or) 22%,transparent)}
input[type=checkbox]{min-height:0;width:20px;height:20px}input[type=range]{min-height:0;border:0;padding:0;background:none}input[type=color]{width:56px;padding:4px}
.btn{border-radius:14px}.card{border-radius:20px}
:root[data-brand] :is(html,body){background:var(--bg)}:root[data-brand] nav{background:var(--cd)}
:root[data-brand] .top{background:linear-gradient(120deg,color-mix(in srgb,var(--or) 28%,var(--cd)),var(--cd));border-bottom:3px solid var(--or);border-radius:18px;padding:10px 12px}
.drop{display:flex;flex-direction:column;align-items:center;gap:8px;border:2px dashed var(--or);border-radius:20px;padding:22px;cursor:pointer;background:color-mix(in srgb,var(--or) 8%,transparent);color:var(--tx);text-align:center;margin:8px 0}
.tile{width:96px;height:96px;object-fit:contain;background:#fff;border-radius:18px;padding:8px}
.pgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.pc{background:var(--cd);border:1px solid var(--bd);border-radius:20px;overflow:hidden;cursor:pointer;position:relative;display:flex;flex-direction:column}
.pc .in{padding:10px 12px 12px;display:flex;flex-direction:column;gap:4px;flex:1}.tag{position:absolute;top:10px;inset-inline-start:10px;background:var(--or);color:var(--on,#000);font-weight:800;font-size:12px;border-radius:99px;padding:3px 10px}
.plus{position:absolute;bottom:10px;inset-inline-end:10px;width:40px;height:40px;border-radius:99px;border:0;background:var(--or);color:var(--on,#000);display:grid;place-items:center;cursor:pointer}
.cartbar{position:sticky;bottom:92px;z-index:3;box-shadow:0 10px 30px #0008}</style>`);
// ---------- two-color theme from the logo ----------
function second(px,first){const b={},p=first?rgb(first):[999,999,999];for(let i=0;i<px.length;i+=4){const c=[px[i],px[i+1],px[i+2]];if(px[i+3]<200||Math.min(...c)>225||Math.hypot(...c.map((x,k)=>x-p[k]))<90)continue;const k=c.map(x=>x>>5).join(),e=b[k]||(b[k]=[0,0,0,0]);c.forEach((x,j)=>e[j]+=x);e[3]++}
  const t=Object.values(b).sort((x,y)=>y[3]-x[3])[0];return t&&t[3]>20?hex(t.slice(0,3).map(x=>x/t[3])):''}
const paint0=paint;paint=()=>{paint0();const el=document.documentElement,V=['--bg','--cd','--c2','--bd'];V.forEach(v=>el.style.removeProperty(v));
  if(!GYM||!/^#[0-9a-f]{6}$/i.test(GYM.color2||''))return;const c=rgb(GYM.color2),light=el.hasAttribute('data-light');
  // dark: the second color scaled down to deep surfaces; light: a soft tint of it
  [[14,4],[28,0],[42,8],[62,16]].forEach(([dark,tint],i)=>el.style.setProperty(V[i],hex(c.map(x=>light?255-(255-x)*tint/100:dark*.55+x/Math.max(...c,1)*dark*.45))))};
pickLogo=async f=>{if(!f)return;try{const img=await createImageBitmap(f),k=Math.min(1,256/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
  const px=x.getImageData(0,0,c.width,c.height).data,d=dominant(px);GD.logo=c.toDataURL('image/png');GD.color=d||'#ff7a00';GD.color2=second(px,d);preview()}catch(e){toast(L('Could not read that image','الصورة مش نافعة'))}};
drawSetup=()=>{const area=(k,l,ph)=>`<label>${l}</label><textarea rows="3" dir="auto" placeholder="${ph}" onchange="GD.${k}=this.value">${h_(GD[k])}</textarea>`,col=(k,l,d)=>`<label style="flex:1">${l}<br><input type="color" value="${h_(GD[k]||d)}" onchange="GD.${k}=this.value;preview()"></label>`,logo=safeLogo(GD.logo);
  openBox(L('Gym branding','هوية الجيم'),`<div class="card"><label>${L('Gym name','اسم الجيم')}</label><input value="${h_(GD.name)}" maxlength="40" placeholder="GymNation" onchange="GD.name=this.value">
  <label class="drop" ondragover="event.preventDefault()" ondrop="event.preventDefault();pickLogo(event.dataTransfer.files[0])">${logo?`<img class="tile" src="${logo}" alt="Logo">`:`<span style="color:var(--or)">${I('camera',40)}</span>`}<b>${logo?L('Change logo','غيّر اللوجو'):L('Upload your gym logo','ارفع لوجو الجيم')}</b><span class="mu">PNG, JPG ${L('or','أو')} WebP. ${L('Colors apply automatically.','الألوان بتتظبط لوحدها.')}</span><input type="file" hidden accept="image/png,image/jpeg,image/webp" onchange="pickLogo(this.files[0])"></label>
  <div class="row">${col('color',L('Main color','اللون الأساسي'),'#ff7a00')}${col('color2',L('Background color','لون الخلفية'),'#222222')}</div>
  <div class="row" style="margin:10px 0">${[['dark','Dark'],['light','Light']].map(([m,n])=>`<button class="btn s ${GD.mood==m?'':'g'}" style="flex:1" onclick="GD.mood='${m}';preview()">${n}</button>`).join('')}</div>
  ${area('coaches',L('Coaches, one per line','المدربين'),'Omar, Strength')}${area('schedule',L('Class times','المواعيد'),'Sun/Tue 18:00 HIIT')}<button class="btn w" style="margin-top:12px" onclick="publishGym()">${L('Publish and get QR','انشر وخد الـQR')}</button></div>`)};
// ---------- phone numbers and phone sign-in ----------
const e164=v=>{let d=String(v||'').replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/[^\d+]/g,'').replace(/^\+|^00/,'');if(d.startsWith('0'))d='20'+d.slice(1);return/^\d{10,15}$/.test(d)?'+'+d:''};
let METHOD='phone';
auth=async create=>{const v=id=>($('#'+id)?.value||'').trim(),password=$('#pw').value;if(password.length<6)return toast(L('Password needs 6+ characters','الباسورد ٦ حروف أو أكتر'));
  const usePhone=create?METHOD=='phone':!v('em').includes('@'),phone=e164(create?v('ph'):v('em'));
  if((create||usePhone)&&!phone)return toast(L('Enter a valid phone number','اكتب رقم موبايل صح'));if(!usePhone&&!v('em').includes('@'))return toast(L('Enter your email','اكتب الإيميل'));
  const id=usePhone?{phone,password}:{email:v('em'),password};
  const r=create?await sb.auth.signUp({...id,options:{data:{name:v('nm2'),phone,role:v('rl'),invite:v('inv2')}}}):await sb.auth.signInWithPassword(id);
  if(r.error)return toast(/phone.*(disabled|provider|not enabled)|unsupported/i.test(r.error.message)?L('Phone sign-in is not switched on yet','دخول الموبايل لسه مقفول'):r.error.message);
  if(!r.data.session)return toast(L('Check your email or messages to confirm','أكد من الإيميل'));await pull()};
const welcome0=welcome;welcome=()=>{let h=welcome0();if(!h.includes('id="pw"'))return h;const create=AUTH=='new'||AUTH=='newcoach';
  const em=`<input id="em" type="${create?'email':'text'}" autocomplete="username" placeholder="${create?'Email':L('Phone number or email','رقم الموبايل أو الإيميل')}" style="margin-top:8px">`,ph=`<input id="ph" type="tel" autocomplete="tel" placeholder="${L('Phone number (01…)','رقم الموبايل')}" style="margin-top:8px">`;
  const pick=create?`<div class="row" style="margin-bottom:8px">${[['phone',L('With phone','بالموبايل')],['email',L('With email','بالإيميل')]].map(([m,n])=>`<button class="btn s ${METHOD==m?'':'g'}" style="flex:1" onclick="METHOD='${m}';render()">${n}</button>`).join('')}</div>`:'';
  return h.replace(/<input id="em"[^>]*>/,()=>create?ph+(METHOD=='email'?em:''):em).replace('<input id="nm2"',()=>pick+'<input id="nm2"')};
async function savePhone(){const phone=e164($('#myph').value);if(!phone)return toast(L('Enter a valid phone number','اكتب رقم صح'));const r=await sb.from('t_app').update({phone}).eq('id',ME.id);if(r.error)return toast(r.error.message);ME.phone=phone;render();toast(L('Saved','اتحفظ'))}
const phoneCard=()=>ME&&!ME.phone?card('msg',L('Add your phone number','ضيف رقم موبايلك'),`<input id="myph" type="tel" placeholder="01…"><button class="btn w" style="margin-top:8px" onclick="savePhone()">${L('Save number','احفظ')}</button>`):'';
// ---------- shop ----------
let Q='';
const off=p=>p.old_price>p.price?Math.round((1-p.price/p.old_price)*100):0;
const media=(p,r)=>safeLogo(p.photo)?`<img src="${p.photo}" alt="${h_(p.name)}" style="width:100%;aspect-ratio:${r};object-fit:cover;display:block">`:`<div style="aspect-ratio:${r};display:grid;place-items:center;color:var(--or);background:radial-gradient(circle,color-mix(in srgb,var(--or) 25%,var(--c2)),var(--c2))">${I('meal',48)}</div>`;
function add(id,n=1){CART[id]=Math.max(0,(CART[id]||0)+n);if(!CART[id])delete CART[id];render()}
function findItem(v){Q=v.toLowerCase();document.querySelectorAll('.pc').forEach(e=>e.hidden=!e.dataset.n.includes(Q))}
shop=()=>{if(!GYM)return head()+card('meal',L('Shop','المتجر'),L('Link to a gym to see its shop.','اربط بجيم.'));const cats=[...new Set(ITEMS.map(p=>p.category).filter(Boolean))],list=ITEMS.filter(p=>!CAT||p.category==CAT),ids=Object.keys(CART).filter(byId),count=ids.reduce((a,i)=>a+CART[i],0),total=ids.reduce((a,i)=>a+byId(i).price*CART[i],0);
  return head()+`<div style="border-radius:24px;padding:22px;background:linear-gradient(130deg,var(--or),color-mix(in srgb,var(--or) 45%,#000));color:var(--on,#000)"><div style="font-weight:600">${h_(GYM.name)}</div><h1 style="margin:4px 0;font-size:30px">${L('Fuel your training','غذي تمرينك')}</h1><div>${L('Order on WhatsApp, collect at the gym.','اطلب على واتساب واستلم من الجيم.')}</div></div>
  <input placeholder="${L('Search products','دور على منتج')}" oninput="findItem(this.value)" style="margin-top:12px"><div class="row" style="flex-wrap:nowrap;overflow-x:auto;margin-top:10px">${['',...cats].map(c=>`<button class="btn s ${CAT==c?'':'g'}" style="border-radius:99px;white-space:nowrap" data-c="${h_(c)}" onclick="CAT=this.dataset.c;render()">${h_(c)||L('All','الكل')}</button>`).join('')}</div>
  <div class="pgrid">${list.map(p=>`<div class="pc" data-n="${h_(p.name.toLowerCase())}" style="opacity:${p.in_stock?1:.55}" onclick="product('${h_(p.id)}')">${media(p,1)}${off(p)?`<span class="tag">-${off(p)}%</span>`:''}<div class="in"><span class="mu">${h_(p.category)}</span><b dir="auto">${h_(p.name)}</b><div style="margin-top:auto;padding-inline-end:44px"><b style="color:var(--or);font-size:17px">${num(p.price)} EGP</b>${off(p)?`<br><s class="mu">${num(p.old_price)} EGP</s>`:''}</div></div>${p.in_stock?`<button class="plus" aria-label="Add" onclick="event.stopPropagation();add('${h_(p.id)}')">${I('plus',20)}</button>`:''}</div>`).join('')}</div>${list.length?'':`<p class="mu">${L('No products yet.','مفيش منتجات.')}</p>`}
  ${count?`<button class="btn w cartbar" onclick="cart()">${L('View order','شوف الطلب')} (${count}) · ${num(total)} EGP</button>`:''}`};
function cart(){const ids=Object.keys(CART).filter(byId),total=ids.reduce((a,i)=>a+byId(i).price*CART[i],0);if(!ids.length)return closeBox();
  openBox(L('Your order','طلبك'),ids.map(i=>`<div class="card row sp"><div style="flex:1"><b dir="auto">${h_(byId(i).name)}</b><div class="mu">${num(byId(i).price*CART[i])} EGP</div></div><button class="btn g s" onclick="add('${h_(i)}',-1);cart()">−</button><b>${CART[i]}</b><button class="btn g s" onclick="add('${h_(i)}',1);cart()">+</button></div>`).join('')+`<div class="row sp"><h2>${L('Total','الإجمالي')}</h2><h2>${num(total)} EGP</h2></div>`+waBtn(GYM.whatsapp,`Order from ${GYM.name}:\n`+ids.map(i=>CART[i]+' x '+byId(i).name).join('\n')+`\nTotal: ${total} EGP\nName: ${ME?.name||''}\nPhone: ${ME?.phone||''}`,L('Order now on WhatsApp','اطلب على واتساب')))}
const desc=t=>String(t||'').split('\n').filter(x=>x.trim()).map(x=>/^\s*[-•*]/.test(x)?`<div class="row" style="flex-wrap:nowrap;margin:6px 0"><span style="color:var(--or);font-weight:800">✓</span><span dir="auto">${h_(x.replace(/^\s*[-•*]\s*/,''))}</span></div>`:`<p dir="auto" style="line-height:1.7;margin:8px 0">${h_(x)}</p>`).join('');
product=id=>{const p=byId(id);openBox('',`<div style="border-radius:24px;overflow:hidden">${media(p,'4/3')}</div><p class="mu" style="margin:14px 0 2px">${h_(p.category)}</p><h1 dir="auto" style="margin:0">${h_(p.name)}</h1><p style="font-size:24px;margin:8px 0">${price(p)}</p>${p.description?`<div class="card"><h2>${L('About this product','عن المنتج')}</h2>${desc(p.description)}</div>`:''}${p.in_stock?`<button class="btn w" onclick="add('${h_(id)}');closeBox()">${L('Add to order','ضيف للطلب')}</button><div style="margin-top:8px">${waBtn(GYM.whatsapp,`Hi ${GYM.name}, I want to order: ${p.name} (${p.price} EGP). ${ME?.name||''} ${ME?.phone||''}`,L('Buy now on WhatsApp','اشتري على واتساب'))}</div>`:`<p>${L('Sold out','خلص')}</p>`}`)};
const openBox0=openBox;openBox=(t,h)=>{openBox0(t,h);box.style.background='var(--bg)'};
P.bag='M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2';
// the floating stats button must not cover popups or the shop
box.id='sbox';document.head.insertAdjacentHTML('beforeend','<style>body:has(#sbox:not([hidden])) #statsbtn,body:has(.pgrid) #statsbtn{display:none!important}</style>');
if(GYM)paint();render();
const render1=render;render=()=>{render1();const s=document.getElementById('statsbtn');if(s)s.style.display=ME?'':'none'};
