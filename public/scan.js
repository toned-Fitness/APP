// QR linking, barcode lookup, food photo and voice logging
const box=document.createElement('div');box.hidden=true;box.style.cssText='position:fixed;inset:0;overflow:auto;padding:16px;z-index:8;background:#000';document.body.append(box);
let cam=null,rec=null,qrTimer=null,found=[],prod=null;
async function stopCam(){const c=cam;cam=null;if(c){try{await c.stop()}catch(e){}}}
function closeBox(){stopCam();clearInterval(qrTimer);if(rec){rec.cancel=true;rec.stop()}box.hidden=true;box.innerHTML=''}
function openBox(title,html){box.hidden=false;box.innerHTML=`<div style="max-width:520px;margin:auto"><div class="row sp"><h2>${title}</h2><button class="btn g s" onclick="closeBox()">✕</button></div>${html}</div>`}
async function scan(onCode){const c=cam=new Html5Qrcode('reader');
  try{await c.start({facingMode:'environment'},{fps:10,qrbox:{width:250,height:180}},async v=>{if(cam!==c)return;await stopCam();onCode(v)});if(cam!==c)await c.stop()}
  catch(e){toast(L('Camera not available. Allow camera access.','اسمح للكاميرا'))}}

// ---------- QR: client shows, coach scans ----------
async function showQR(){const r=await sb.rpc('t_qr');if(r.error)return toast(/schema cache/.test(r.error.message)?L('QR setup is missing: run update.sql in Supabase','شغّل update.sql'):r.error.message);
  const q=qrcode(0,'M');q.addData('TONED:'+r.data);q.make();let left=300;
  openBox(L('My coach QR','كود المدرب بتاعي'),`<div style="background:#fff;padding:12px;border-radius:12px">${q.createSvgTag({scalable:true})}</div><p>${L('Whoever scans this becomes your coach and can see your food log, weight and photos.','اللي هيعمل سكان هيبقى مدربك ويشوف أكلك ووزنك وصورك.')}</p><p class="mu" id="qrl"></p>`);
  clearInterval(qrTimer);qrTimer=setInterval(()=>{if(--left<=0)return closeBox();$('#qrl').textContent=L('Expires in ','ينتهي خلال ')+fmt(left*1000)},1000)}
function scanClient(){openBox(L('Scan client QR','اعمل سكان للمتدرب'),'<div id="reader"></div>');
  scan(async v=>{const tok=v.startsWith('TONED:')&&v.slice(6);if(!tok){closeBox();return toast(L('Not a TONED code','مش كود TONED'))}
    const r=await sb.rpc('t_claim',{t:tok});closeBox();if(r.error||!r.data)return toast(L('Code expired. Ask for a new one.','الكود انتهى'));
    await pull();OPEN=r.data;await loadPhotos(r.data);await loadPlan(r.data);render()})}

// ---------- Barcode (Open Food Facts) ----------
function scanBarcode(){openBox(L('Scan barcode','سكان الباركود'),`<div id="reader"></div><div class="row" style="margin-top:8px"><input id="bc" inputmode="numeric" placeholder="${L('or type the number','أو اكتب الرقم')}" style="flex:1"><button class="btn" onclick="lookup($('#bc').value)">✓</button></div><div id="bres"></div>`);scan(lookup)}
async function lookup(code){code=String(code).replace(/\D/g,'');if(code.length<8)return toast(L('Not a product barcode','مش باركود منتج'));await stopCam();
  const out=$('#bres');if(!out)return;out.textContent='…';
  try{const own=(await sb.from('foods').select('*').eq('barcode',code).maybeSingle()).data;const r=own?.name?{json:async()=>({product:{product_name:own.name,nutriments:{'energy-kcal_100g':own.k,proteins_100g:own.p,carbohydrates_100g:own.c,fat_100g:own.f}}})}:await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,brands,nutriments,serving_quantity');const j=await r.json();
    const p=j.product,n=p&&p.nutriments||{},k=n['energy-kcal_100g']??(n.energy_100g!=null?n.energy_100g/4.184:null);
    if(k==null){out.innerHTML=foodForm(code)+`<button class="btn g w" style="margin-top:8px" onclick="photo()">${I('camera',16)} ${L('Photo of label instead','صوّر العبوة')}</button>`;return}
    prod={n:[p.brands,p.product_name].filter(Boolean).join(' ')||code,k:+k,p:+n.proteins_100g||0,c:+n.carbohydrates_100g||0,f:+n.fat_100g||0};
    out.innerHTML=`<div class="card" style="margin-top:8px"><b dir="auto">${h_(prod.n)}</b><p class="mu">${L('Per 100 g','لكل 100 جم')}: ${num(prod.k)} kcal · P${num(prod.p)} C${num(prod.c)} F${num(prod.f)}</p><label>${t('gr')}</label><input id="bg" type="number" inputmode="decimal" value="${+p.serving_quantity||100}"><button class="btn w" style="margin-top:8px" onclick="addProd()">${t('add')}</button><p class="mu">Data: Open Food Facts (ODbL). ${L('Check it against the label.','راجع العبوة.')}</p></div>`}
  catch(e){out.textContent=L('Could not look it up. Try again.','حاول تاني')}}
function addProd(){const g=+$('#bg').value;if(!(g>0))return;const x=g/100;D().f.push({n:prod.n+' ('+g+' g)',k:prod.k*x,p:prod.p*x,c:prod.c*x,f:prod.f*x});save();closeBox();render()}

// ---------- Photo and voice (Gemini) ----------
const b64=blob=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(blob)});
const pick_=document.createElement('input');pick_.type='file';pick_.accept='image/*';
function photo(){stopCam();pick_.value='';pick_.click()}
pick_.onchange=async()=>{const f=pick_.files[0];if(!f)return;openBox(L('Food photo','صورة الأكل'),'<p>…</p>');
  try{const img=await createImageBitmap(f),k=Math.min(1,1024/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));await ask({img:await b64(blob)})}catch(e){fail(e)}};
async function ask(body){const{data}=await sb.auth.getSession();
  const r=await fetch('/api/estimate',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(data.session||{}).access_token},body:JSON.stringify(body)}),j=await r.json();
  if(!r.ok)throw new Error(j.error||r.status);if(toBox){toBox=false;closeBox();const el=$('#aiq');if(el)el.value=(el.value+' '+(j.heard||'')).trim();return}found=j.items.map(i=>({n:i.name,k:i.kcal,p:i.p,c:i.c,f:i.f}));showFound(j.heard)}
function fail(e){openBox(L('Sorry','معلش'),`<p>${t('aif')} (${h_(e.message)})</p>`)}
function showFound(heard){openBox(L('Check before adding','راجع قبل ما تضيف'),(heard?`<p class="mu" dir="auto">“${h_(heard)}”</p>`:'')+
  (found.map((x,i)=>`<div class="card"><div class="row sp"><b dir="auto">${h_(x.n)}</b><button class="btn g s" onclick="found.splice(${i},1);showFound()">×</button></div><div class="row"><input type="number" value="${num(x.k)}" onchange="fix(${i},+this.value)" style="width:110px"> kcal <span class="mu">P${num(x.p)} C${num(x.c)} F${num(x.f)}</span></div></div>`).join('')||`<p>${L('No food found.','ملقتش أكل')}</p>`)+
  (found.length?`<button class="btn w" onclick="D().f.push(...found);found=[];save();closeBox();render()">${t('addall')}</button><p class="mu">${t('aiNote')}</p>`:''))}
function fix(i,k){const x=found[i];if(!(k>=0))return;const r=x.k?k/x.k:1;Object.assign(x,{k,p:x.p*r,c:x.c*r,f:x.f*r});showFound()}
async function toWav(blob){const ac=new AudioContext(),a=await ac.decodeAudioData(await blob.arrayBuffer());ac.close();
  const o=new OfflineAudioContext(1,Math.ceil(a.duration*16000),16000),s=o.createBufferSource();s.buffer=a;s.connect(o.destination);s.start();
  const d=(await o.startRendering()).getChannelData(0),v=new DataView(new ArrayBuffer(44+d.length*2)),w=(p,x)=>[...x].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+d.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,d.length*2,true);
  d.forEach((x,i)=>v.setInt16(44+i*2,Math.max(-1,Math.min(1,x))*32767,true));return new Blob([v],{type:'audio/wav'})}
async function voice(){let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast(L('Allow microphone access','اسمح للمايك'))}
  openBox(L('Say what you ate','قول أكلت إيه'),`<p class="mu">${L('Arabic or English, up to 30 seconds.','عربي أو إنجليزي، لحد ٣٠ ثانية.')}</p><button class="btn w" onclick="rec&&rec.stop()">${I('stop',16)} ${L('Done','خلصت')}</button>`);
  const m=rec=new MediaRecorder(st),parts=[],stop=setTimeout(()=>m.state!='inactive'&&m.stop(),30000);m.ondataavailable=e=>parts.push(e.data);
  m.onstop=async()=>{clearTimeout(stop);st.getTracks().forEach(x=>x.stop());rec=null;if(m.cancel)return;openBox(I('mic'),'<p>…</p>');try{await ask({audio:await b64(await toWav(new Blob(parts,{type:m.mimeType})))})}catch(e){fail(e)}};m.start()}
const foodTools=()=>ME?`<div class="card"><div class="row"><button class="btn s" style="flex:1" onclick="scanBarcode()">${I('code',16)} ${L('Barcode','باركود')}</button><button class="btn s" style="flex:1" onclick="photo()">${I('camera',16)} ${L('Photo','صورة')}</button></div></div>`:'';
