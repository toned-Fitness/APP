// Per-gym branding: one row per gym, no code fork. Member link: /?g=slug
let GYM=null,GD=null;
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>'#'+c.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
const lum=h=>rgb(h).map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
// contrast guard: nudge the brand color until it is readable on the background
function readable(c,bg){const to=bg=='#000000'?255:0;for(let i=0;i<12&&ratio(c,bg)<4.5;i++)c=hex(rgb(c).map(x=>x+(to-x)*.12));return c}
// most common colorful pixel; null means a poor or colorless logo (keep TONED orange)
function dominant(px){const b={};for(let i=0;i<px.length;i+=4){const[r,g,bl,al]=[px[i],px[i+1],px[i+2],px[i+3]],max=Math.max(r,g,bl),min=Math.min(r,g,bl);if(al<200||max<60||(max-min)/max<.35)continue;const k=[r>>5,g>>5,bl>>5].join();const e=b[k]||(b[k]=[0,0,0,0]);e[0]+=r;e[1]+=g;e[2]+=bl;e[3]++}
  const t=Object.values(b).sort((x,y)=>y[3]-x[3])[0];return t&&t[3]>20?hex(t.slice(0,3).map(x=>x/t[3])):null}
const safeLogo=l=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(l||'')?l:'';
function paint(){const el=document.documentElement,ok=GYM&&/^#[0-9a-f]{6}$/i.test(GYM.color);el.toggleAttribute('data-brand',!!ok);if(!ok){el.style.removeProperty('--or');return}
  const c=readable(GYM.color,el.hasAttribute('data-light')?'#ffffff':'#000000');el.style.setProperty('--or',c);el.style.setProperty('--on',ratio(c,'#000000')>=ratio(c,'#ffffff')?'#000':'#fff')}
function setMood(m){document.documentElement.toggleAttribute('data-light',m=='light');store('toned_light',m=='light'?'1':'0')}
const oldFlip=flipTheme;flipTheme=()=>{oldFlip();paint()};
async function loadGym(slug){if(!sb||!slug)return;const r=await sb.from('gyms').select('*').eq('slug',slug).maybeSingle();if(!r.data?.slug)return;GYM=r.data;if(store('toned_gym')!=slug){store('toned_gym',slug);setMood(GYM.mood)}paint();render()}
const brandLogo=()=>GYM?(safeLogo(GYM.logo)?`<span class="row"><img src="${GYM.logo}" alt="" style="height:34px;border-radius:8px"><b>${h_(GYM.name)}</b></span>`:`<b style="font-size:20px;color:var(--or)">${h_(GYM.name)}</b>`):'';
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
function gymCard(){if(!GYM)return'';const co=lines(GYM.coaches),sc=lines(GYM.schedule);return `<div class="card"><h2>${h_(GYM.name)}</h2>${co.map(x=>`<div class="row" style="margin-bottom:6px"><b style="width:34px;height:34px;border-radius:99px;background:var(--or);color:var(--on);display:grid;place-items:center">${h_(x[0].toUpperCase())}</b><span dir="auto">${h_(x)}</span></div>`).join('')}${sc.length?`<h3>${L('Class times','المواعيد')}</h3>`+sc.map(x=>`<div class="mu" dir="auto">${h_(x)}</div>`).join(''):''}</div>`}
// ---------- admin: one screen ----------
async function gymSetup(){const r=await sb.from('gyms').select('*').eq('owner',ME.id).maybeSingle();GD=r.data?.slug?{...r.data}:{name:'',slug:'',logo:'',color:'#ff7a00',mood:'dark',coaches:'',schedule:'',owner:ME.id};drawSetup()}
function drawSetup(){const area=(k,l,ph)=>`<label>${l}<textarea rows="3" dir="auto" placeholder="${ph}" style="width:100%;background:var(--c2);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:10px;font:inherit" onchange="GD.${k}=this.value">${h_(GD[k])}</textarea></label>`;
  openBox(L('Gym branding','هوية الجيم'),`<div class="card"><label>${L('Gym name','اسم الجيم')}<input value="${h_(GD.name)}" maxlength="40" onchange="GD.name=this.value"></label><label>${L('Logo','اللوجو')}<input type="file" accept="image/png,image/jpeg,image/webp" onchange="pickLogo(this.files[0])"></label>
  <div class="row">${safeLogo(GD.logo)?`<img src="${GD.logo}" alt="Logo" style="height:56px;border-radius:10px">`:''}<input type="color" value="${h_(GD.color)}" aria-label="Brand color" onchange="GD.color=this.value;preview()"><span class="mu">${L('Picked from the logo. Tap to change.','من اللوجو. دوس للتغيير.')}</span></div>
  <div class="row">${[['dark','Dark'],['light','Light']].map(([m,n])=>`<button class="btn s ${GD.mood==m?'':'g'}" onclick="GD.mood='${m}';preview()">${n}</button>`).join('')}</div>
  ${area('coaches',L('Coaches, one per line','المدربين، كل واحد في سطر'),'Omar, Strength')}${area('schedule',L('Class times (paste from WhatsApp)','المواعيد'),'Sun/Tue 18:00 HIIT')}
  <button class="btn w" onclick="publishGym()">${L('Publish and get QR','انشر وخد الـQR')}</button></div>`)}
function preview(){GYM={...GD};setMood(GD.mood);paint();render();drawSetup()}
async function pickLogo(f){if(!f)return;try{const img=await createImageBitmap(f),k=Math.min(1,256/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
  GD.logo=c.toDataURL('image/png');const d=dominant(x.getImageData(0,0,c.width,c.height).data);GD.color=d||'#ff7a00';if(!d)toast(L('No clear color in the logo. Pick one.','اختار اللون بنفسك'));preview()}catch(e){toast(L('Could not read that image','الصورة مش نافعة'))}}
async function publishGym(){GD.name=GD.name.trim();if(!GD.name)return toast(L('Enter the gym name','اكتب اسم الجيم'));
  GD.slug=GD.slug||GD.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'gym-'+Date.now().toString(36);
  const r=await sb.from('gyms').upsert(GD,{onConflict:'slug'});if(r.error)return toast(/policy|duplicate/i.test(r.error.message)?L('That name is taken','الاسم مأخوذ'):r.error.message);GYM={...GD};store('toned_gym',GD.slug);paint();render();gymQR()}
let gymPng='';
async function gymQR(){const url=location.origin+'/?g='+GYM.slug,q=qrcode(0,'H');q.addData(url);q.make();const n=q.getModuleCount(),s=Math.floor(800/n),size=s*n,c=document.createElement('canvas'),x=c.getContext('2d');c.width=size+100;c.height=size+240;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  const ink=readable(GYM.color,'#ffffff');x.fillStyle=ink;for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(50+k*s,50+r*s,s,s);
  if(safeLogo(GYM.logo)){const i=new Image();i.src=GYM.logo;await i.decode();const w=size*.2,h=w*Math.min(1,i.height/i.width),ww=h*i.width/i.height,p=c.width/2,m=50+size/2;x.fillStyle='#fff';x.fillRect(p-ww/2-8,m-h/2-8,ww+16,h+16);x.drawImage(i,p-ww/2,m-h/2,ww,h)}
  x.fillStyle=ink;x.textAlign='center';x.font='700 56px sans-serif';x.fillText(GYM.name,c.width/2,size+130,size);x.fillStyle='#000';x.font='32px sans-serif';x.fillText('Scan to join',c.width/2,size+190);gymPng=c.toDataURL();
  openBox(L('Your gym QR','QR الجيم'),`<img src="${gymPng}" alt="Gym QR" style="width:100%;border-radius:12px"><p class="mu" style="user-select:all">${h_(url)}</p><a class="btn w" style="display:block;text-align:center;text-decoration:none" download="${GYM.slug}-qr.png" href="${gymPng}">${L('Download to print','نزّل للطباعة')}</a><p class="mu">${L('Test-scan it with a phone before printing.','جرّب السكان قبل الطباعة.')}</p>`)}
const brandWelcome=welcome;welcome=()=>(AUTH?'':gymCard())+brandWelcome();
const q_=new URLSearchParams(location.search).get('g');loadGym(q_||store('toned_gym'));
