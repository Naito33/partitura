'use strict';
/* ================= палитры ================= */
function hsl(hh,s,l){s/=100;l/=100;const k=n=>(n+hh/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  return'#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function hexToHsl(hx){const n=parseInt(hx.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let hh=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hh*=60}return{h:hh,s:s*100,l:l*100}}
const lum=hx=>{const n=parseInt(hx.slice(1),16);return(.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255))/255};
const SCHEMES={auto:'Любая гармония',analog:'Аналоговая',compl:'Комплементарная',triad:'Триада',split:'Сплит-комплемент',mono:'Монохром'};
const OFFS={analog:[0,25,50,-25,-50],compl:[0,180,15,195,-15],triad:[0,120,240,15,135],split:[0,150,210,30,330],mono:[0,0,0,0,0]};
function randomPalette(mode='auto',base){const m=mode==='auto'?pick(Object.keys(OFFS)):mode;const b=base??Math.random()*360;const L=[24,42,58,74,88],S=40+Math.random()*40;
  return OFFS[m].map((d,i)=>hsl(((b+d)%360+360)%360,m==='mono'?S*(.5+i*.15):clamp(S+(Math.random()*20-10),25,90),L[i]))}
function regenPalette(it){const lk=it.locks||[];const bi=lk.findIndex(Boolean);const base=bi>=0?hexToHsl(it.colors[bi]).h:undefined;const f=randomPalette(it.mode||'auto',base);
  it.colors=(it.colors.length?it.colors:f).map((c,i)=>lk[i]?c:f[i%5])}
function fillPalette(it,el,bd,refill){it.colors??=[];it.locks??=[];const row=h('div',{className:'sw'});
  it.colors.forEach((c,i)=>{const dark=lum(c)<.55;const s=h('div',{className:'s'+(it.locks[i]?' locked':''),style:`background:${c};color:${dark?'#fff':'#111'}`,title:'Нажмите, чтобы скопировать '+c.toUpperCase(),
      onclick:e=>{if(e.target.closest('button,label'))return;navigator.clipboard?.writeText(c.toUpperCase());toast('Скопировано '+c.toUpperCase())}},
    h('div',{className:'sbtns'},h('button',{className:'lockb',title:it.locks[i]?'Открепить':'Закрепить — не менять при обновлении',innerHTML:ic(it.locks[i]?'lock':'unlock',12),onclick:()=>{edit(it,()=>it.locks[i]=!it.locks[i]);refill()}}),
      h('label',{title:'Изменить цвет',style:'position:relative;width:22px;height:22px;border-radius:6px;display:grid;place-items:center;background:#0003;cursor:pointer',innerHTML:ic('edit',12)},
        h('input',{type:'color',className:'cpick',value:c,onchange:e=>{edit(it,()=>it.colors[i]=e.target.value);refill()}})),
      h('button',{title:'Убрать',innerHTML:ic('x',12),onclick:()=>{edit(it,()=>{it.colors.splice(i,1);it.locks.splice(i,1)});refill()}})),
    h('span',{className:'hx'},c.toUpperCase()));row.append(s)});
  const mode=h('select',{onchange:e=>edit(it,{mode:e.target.value})},...Object.entries(SCHEMES).map(([k,v])=>h('option',{value:k},v)));mode.value=it.mode||'auto';
  bd.append(ttlInput(it,'Палитра'),row,h('div',{className:'pl-a'},
    h('button',{className:'btn sm pri',innerHTML:ic('dice',14)+'Обновить',title:'Заменить незакреплённые цвета',onclick:()=>{edit(it,()=>regenPalette(it));refill()}}),mode,
    h('label',{className:'btn sm'},'+ цвет',h('input',{type:'color',className:'cpick',onchange:e=>{edit(it,()=>it.colors.push(e.target.value));refill()}})),
    h('button',{className:'btn sm',innerHTML:ic('css',14)+'CSS',title:'Скопировать как CSS-переменные',onclick:()=>{navigator.clipboard?.writeText(it.colors.map((c,i)=>`  --color-${i+1}: ${c};`).join('\n'));toast('CSS-переменные скопированы')}})))}
function paletteMenu(btn){const r=btn.getBoundingClientRect();const img=selItems().find(i=>i.type==='image');
  menu(r.left,r.top-8,[{head:'Палитры'},{icon:'dice',label:'Случайная гармоничная',sub:'Обновляйте и закрепляйте понравившиеся цвета',fn:()=>addItem({type:'palette',title:'Палитра',noFocus:true},...spotNear())},
    {icon:'image',label:'Из картинки',sub:img?'Из выделенного референса':'Сначала выделите картинку на доске',fn:()=>img?paletteFromImage(img):toast('Выделите картинку-референс, затем нажмите снова')},
    {icon:'drop',label:'От своего цвета…',sub:'Подберу гармоничные оттенки',fn:()=>colorBase(r)},
    {icon:'spark',label:'По настроению (ИИ)…',sub:'«утро в Токио», «уютная осень»…',fn:()=>{const m=prompt('Опишите настроение или тему палитры:');if(m)aiPalette(m)}}],true)}
function colorBase(r){closePops();const inp=h('input',{type:'color',value:'#7c6cff',style:'width:100%;height:44px;border:0;background:none;padding:0;cursor:pointer'});
  const p=h('div',{className:'pop meta glass'},h('label',{},'Базовый цвет'),inp,h('label',{},'Схема'),
    h('div',{className:'svc'},...Object.entries(SCHEMES).map(([k,v])=>h('button',{className:'chip',onclick:()=>{closePops();const b=hexToHsl(inp.value).h;const cols=randomPalette(k,b);cols[2]=inp.value;
      addItem({type:'palette',title:v,colors:cols,mode:k,locks:[0,0,1,0,0].map(Boolean),noFocus:true},...spotNear())}},v))));
  document.body.append(p);posPop(p,r.left,r.top-p.offsetHeight-10)}
async function paletteFromImage(it){try{const u=it.src||await imgURL(it.img);if(!u)return;const im=new Image();im.crossOrigin='anonymous';im.src=u;await im.decode();
  const c=document.createElement('canvas');c.width=c.height=56;const g=c.getContext('2d');g.drawImage(im,0,0,56,56);const d=g.getImageData(0,0,56,56).data;const m=new Map();
  for(let i=0;i<d.length;i+=4){const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|(d[i+2]>>4);const e=m.get(k)||{n:0,r:0,g:0,b:0};e.n++;e.r+=d[i];e.g+=d[i+1];e.b+=d[i+2];m.set(k,e)}
  const out=[];for(const e of[...m.values()].sort((a,b)=>b.n-a.n)){const c=[e.r/e.n,e.g/e.n,e.b/e.n];if(out.every(o=>Math.hypot(o[0]-c[0],o[1]-c[1],o[2]-c[2])>48))out.push(c);if(out.length>=6)break}
  const el=elOf(it.id);batch(()=>{const p=addItem({type:'palette',title:it.cap?'Палитра: '+it.cap:'Палитра референса',colors:out.map(c=>'#'+c.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')),noFocus:true},it.x+(el?.offsetWidth||it.w)+40,it.y);addConn(it.id,p.id,'arrow')})}
  catch{toast('Не получилось прочитать цвета этой картинки (сайт-источник запрещает)')}}
function spotNear(w=320){const its=live(board());if(!its.length){const c=center();return[c.x-w/2,c.y-120]}
  const sel=selItems();if(sel.length){const r=bounds(sel);return freeNear(r.x+r.w+60,r.y,w,380)}const c=center();return freeNear(c.x-w/2,c.y-140,w,380)}
/* ближайшее к точке свободное место: новые карточки не ложатся поверх старых */
function freeNear(x0,y0,w,h){const bx=live(board()).filter(i=>!['frame','draw','pin','heading'].includes(i.type)).map(itemBox),pad=36;
  const free=(x,y)=>bx.every(r=>x+w+pad<r.x||r.x+r.w+pad<x||y+h+pad<r.y||r.y+r.h+pad<y);if(free(x0,y0))return[x0,y0];
  for(let ring=1;ring<=14;ring++){const d=ring*90,n=8+ring*4;let best=null;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,x=x0+Math.cos(a)*d*1.4,y=y0+Math.sin(a)*d;if(free(x,y)){best=[Math.round(x),Math.round(y)];break}}if(best)return best}
  return freeSpot()}
function freeSpot(){const its=live(board());if(!its.length){const c=center();return[c.x-400,c.y-200]}const r=bounds(its);return[r.x+r.w+140,r.y]}

/* ================= таймер ================= */
const tLeft=it=>it.endAt?Math.max(0,it.endAt-now()):(it.left??it.dur??600000);
const fmtT=ms=>{const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function fillTimer(it,el,bd,refill){const run=!!it.endAt&&tLeft(it)>0;const tm=h('div',{className:'tm'+(run?' run':'')},fmtT(tLeft(it)));
  const mins=h('input',{className:'field tmin',type:'number',min:1,max:600,value:Math.round((it.dur||600000)/60000),style:'width:70px;margin:0',title:'Минуты',onchange:e=>{edit(it,{dur:clamp(+e.target.value||1,1,600)*60000,endAt:0,left:null});refill()}});
  bd.append(ttlInput(it,'Таймер'),tm,h('div',{className:'bar'},h('div',{className:'fill tfill'})),
    h('div',{className:'tctl'},run?h('button',{className:'btn sm pri',innerHTML:ic('pause',14)+'Пауза',onclick:()=>{edit(it,{left:tLeft(it),endAt:0});refill()}})
      :h('button',{className:'btn sm pri',innerHTML:ic('play',14)+'Старт',onclick:()=>{edit(it,{endAt:now()+(tLeft(it)||it.dur),left:null});refill()}}),
      h('button',{className:'btn sm',innerHTML:ic('reset',14),title:'Сбросить',onclick:()=>{edit(it,{endAt:0,left:null});refill()}})),
    h('div',{className:'tctl'},...[5,10,15,25].map(m=>h('button',{className:'chip'+((it.dur||0)===m*60000?' on':''),onclick:()=>{edit(it,{dur:m*60000,endAt:0,left:null});refill()}},m+' мин')),mins))}
const firedT=new Set();
function beep(){try{const a=new AudioContext();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);
  g.gain.setValueAtTime(.0001,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.3,a.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t+.28);o.start(a.currentTime+t);o.stop(a.currentTime+t+.3)})}catch{}}
setInterval(()=>{const b=board();if(!b)return;for(const it of live(b)){if(it.type!=='timer')continue;const el=elOf(it.id);if(!el)continue;const l=tLeft(it),tm=el.querySelector('.tm');
  if(tm){tm.textContent=fmtT(l);tm.classList.toggle('end',!!it.endAt&&l===0)}const f=el.querySelector('.tfill');if(f)f.style.width=(100-l/(it.dur||1)*100)+'%';
  if(it.endAt&&l===0&&!firedT.has(it.id+it.endAt)){firedT.add(it.id+it.endAt);if(now()-it.endAt<5000){beep();toast(`⏰ Время вышло: ${it.title||'таймер'}`);el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}}},250);

/* ================= приложения (встраивание) ================= */
const SERVICES=[{name:'YouTube',ex:'https://www.youtube.com/watch?v=…'},{name:'Rutube',ex:'https://rutube.ru/video/…'},{name:'Vimeo',ex:'https://vimeo.com/…'},
  {name:'Spotify',ex:'https://open.spotify.com/track/…'},{name:'Яндекс Музыка',ex:'https://music.yandex.ru/album/…/track/…'},{name:'SoundCloud',ex:'https://soundcloud.com/…'},
  {name:'Apple Music',ex:'https://music.apple.com/…'},{name:'Pinterest',ex:'https://www.pinterest.com/pin/…'},{name:'Figma',ex:'https://www.figma.com/design/…'},
  {name:'Google Docs/Таблицы',ex:'https://docs.google.com/document/d/…'},{name:'Miro',ex:'https://miro.com/app/board/…'},{name:'Google Карты',ex:'https://www.google.com/maps/embed?…'}];
function embedOf(u){let x;try{x=new URL(u)}catch{return null}const H=x.hostname.replace(/^(www|m|music)\./,m=>m==='music.'?'music.':''),p=x.pathname,q=x.searchParams;let m;
  if(/(^|\.)youtube\.com$/.test(x.hostname)&&(q.get('v')||(m=p.match(/^\/(?:shorts|live)\/([\w-]+)/))))return{svc:'YouTube',src:`https://www.youtube.com/embed/${q.get('v')||m[1]}`,w:480,h:310};
  if(x.hostname==='youtu.be')return{svc:'YouTube',src:`https://www.youtube.com/embed/${p.slice(1)}`,w:480,h:310};
  if(/rutube\.ru$/.test(x.hostname)&&(m=p.match(/\/video\/([\w]+)/)))return{svc:'Rutube',src:`https://rutube.ru/play/embed/${m[1]}`,w:480,h:310};
  if(/vimeo\.com$/.test(x.hostname)&&(m=p.match(/\/(\d+)/)))return{svc:'Vimeo',src:`https://player.vimeo.com/video/${m[1]}`,w:480,h:310};
  if(x.hostname==='open.spotify.com'&&(m=p.match(/(?:\/intl-[\w-]+)?\/(track|album|playlist|artist|episode|show)\/(\w+)/)))return{svc:'Spotify',src:`https://open.spotify.com/embed/${m[1]}/${m[2]}`,w:380,h:m[1]==='track'||m[1]==='episode'?200:420};
  if(/music\.yandex\.(ru|com|by|kz)$/.test(x.hostname)){if(m=p.match(/album\/(\d+)\/track\/(\d+)/))return{svc:'Яндекс Музыка',src:`https://music.yandex.ru/iframe/album/${m[1]}/track/${m[2]}`,w:400,h:220};
    if(m=p.match(/album\/(\d+)/))return{svc:'Яндекс Музыка',src:`https://music.yandex.ru/iframe/album/${m[1]}`,w:400,h:460};
    if(m=p.match(/users\/([^/]+)\/playlists\/(\d+)/))return{svc:'Яндекс Музыка',src:`https://music.yandex.ru/iframe/playlist/${m[1]}/${m[2]}`,w:400,h:460}}
  if(/soundcloud\.com$/.test(x.hostname))return{svc:'SoundCloud',src:`https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&visual=true`,w:420,h:320};
  if(x.hostname==='music.apple.com')return{svc:'Apple Music',src:u.replace('music.apple.com','embed.music.apple.com'),w:420,h:p.includes('/song/')||q.get('i')?200:450};
  if(/pinterest\.[a-z.]+$/.test(x.hostname)&&(m=p.match(/\/pin\/(\d+)/)))return{svc:'Pinterest',src:`https://assets.pinterest.com/ext/embed.html?id=${m[1]}`,w:300,h:560};
  if(/figma\.com$/.test(x.hostname))return{svc:'Figma',src:`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(u)}`,w:560,h:400};
  if(x.hostname==='docs.google.com'&&/\/(document|spreadsheets|presentation)\//.test(p))return{svc:{document:'Google Docs',spreadsheets:'Google Таблицы',presentation:'Google Слайды'}[p.split('/')[1]],src:u.replace(/\/(edit|view)[^/]*$/,'/preview').replace(/#.*$/,''),w:520,h:420};
  if(/miro\.com$/.test(x.hostname)&&(m=p.match(/\/app\/board\/([^/]+)/)))return{svc:'Miro',src:`https://miro.com/app/live-embed/${m[1]}/`,w:560,h:400};
  if(/google\.[a-z.]+$/.test(x.hostname)&&p.startsWith('/maps/embed'))return{svc:'Google Карты',src:u,w:480,h:360};
  return null}
function embedOrLink(url,x,y){const e=embedOf(url);if(!x&&x!==0)[x,y]=spotNear(e?.w||300);
  if(e)return addItem({type:'embed',url,svc:e.svc,src:e.src,w:e.w,h:e.h,noFocus:true},x,y);
  if(/pinterest\./.test(url))toast('Доску Pinterest целиком встроить нельзя — добавлена ссылка. Картинки можно перетаскивать прямо из Pinterest.');
  return addItem({type:'link',url,label:'',noFocus:true},x,y)}
function fillEmbed(it,el,bd){bd.append(h('iframe',{src:it.src,allow:'autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture',loading:'lazy',referrerPolicy:'strict-origin-when-cross-origin',allowFullscreen:true}))}
function appsMenu(btn){closePops();const r=btn.getBoundingClientRect();const inp=h('input',{placeholder:'Вставьте ссылку…'});
  const go=()=>{const u=inp.value.trim();if(!/^https?:\/\//i.test(u))return toast('Нужна ссылка, начинающаяся с https://');closePops();embedOrLink(u)};
  inp.onkeydown=e=>{if(e.key==='Enter')go()};
  const p=h('div',{className:'pop glass',style:'width:min(380px,94vw);padding:12px'},h('div',{className:'phd'},'Встроить приложение'),
    h('div',{className:'inrow'},inp,h('button',{className:'btn pri sm',onclick:go},'Добавить')),
    h('button',{className:'mi',onclick:()=>{closePops();pickAudio()},innerHTML:ic('music',16)+'<span>Свой трек с эквалайзером<small>mp3, m4a, ogg, wav, flac — или перетащите файл на холст</small></span>'}),h('div',{className:'phd'},'Музыка, видео, дизайн, документы'),
    h('div',{className:'svc'},...SERVICES.map(s=>h('button',{className:'chip',title:s.ex,onclick:()=>{inp.placeholder=s.ex;inp.focus()}},s.name))),
    h('small',{style:'padding:10px 4px 0;line-height:1.4'},'Проще всего — скопировать ссылку и нажать Ctrl+V прямо на холсте. Картинки из Pinterest и других сайтов можно перетаскивать на доску из браузера.'));
  document.body.append(p);posPop(p,r.left-170,r.top-p.offsetHeight-10);inp.focus()}

/* ================= импорт tldraw ================= */
const TL_INK={black:'auto',grey:'#9ca3af','light-violet':'#c4b5fd',violet:'#8b5cf6',blue:'#3b82f6','light-blue':'#60a5fa',yellow:'#f59e0b',orange:'#f97316',green:'#10b981','light-green':'#4ade80','light-red':'#f87171',red:'#ef4444',white:'#ffffff'};
const TL_CARD={yellow:1,orange:1,green:2,'light-green':2,blue:3,'light-blue':3,'light-red':4,violet:5,'light-violet':5,red:6,grey:0,black:0};
const TL_GEO={rectangle:'rect',ellipse:'ellipse',oval:'ellipse',diamond:'diamond',rhombus:'para','rhombus-2':'para',trapezoid:'para',triangle:'tri',hexagon:'hex',pentagon:'hex',octagon:'hex',cloud:'round',star:'round',heart:'round','x-box':'rect','check-box':'rect'};
function richToText(n){if(!n)return'';if(typeof n==='string')return n;if(n.type==='text')return n.text||'';if(n.type==='hardBreak')return'\n';const parts=(n.content||[]).map(richToText);
  return n.type==='doc'||n.type==='bulletList'||n.type==='orderedList'?parts.join('\n'):parts.join('')}
function tlRefs(u){const out={pages:[],shapes:[]};let s=String(u||'');try{s=decodeURIComponent(s)}catch{}
  for(const m of s.matchAll(/\b(page|shape):([\w-]+)/g))out[m[1]+'s'].push(m[1]+':'+m[2]);
  try{const x=new URL(u,'https://x.y');const d=x.searchParams.get('d')||new URLSearchParams(x.hash.slice(1)).get('d');
    if(d){if(d[0]==='p')out.pages.push('page:'+d.slice(1));else if(d[0]==='s')out.shapes.push(...d.slice(1).split('.').map(i=>'shape:'+i));else if(d[0]==='v'){const p=d.slice(1).split('.');if(p.length>4)out.pages.push('page:'+p.slice(4).join('.'))}}
    const p=x.searchParams.get('p');if(p)out.pages.push(p.startsWith('page:')?p:'page:'+p)}catch{}return out}
async function importTldraw(d,name){const recs=d.records||[];const shapes=recs.filter(r=>r.typeName==='shape').sort((a,b)=>a.index<b.index?-1:a.index>b.index?1:0);
  if(!shapes.length)return toast('В файле tldraw не нашлось фигур');
  const pages=recs.filter(r=>r.typeName==='page').sort((a,b)=>a.index<b.index?-1:a.index>b.index?1:0);
  const assets=Object.fromEntries(recs.filter(r=>r.typeName==='asset').map(a=>[a.id,a]));const byId=Object.fromEntries(shapes.map(s=>[s.id,s]));
  const pageOf=s=>{let p=s,i=0;while(p&&!String(p.parentId).startsWith('page:')&&i++<50)p=byId[p.parentId];return p?.parentId};
  const tf=s=>{const p=byId[s.parentId];if(!p)return{x:s.x,y:s.y,r:s.rotation||0};const P=tf(p),c=Math.cos(P.r),sn=Math.sin(P.r);return{x:P.x+s.x*c-s.y*sn,y:P.y+s.x*sn+s.y*c,r:P.r+(s.rotation||0)}};
  const pt=(T,q)=>{const c=Math.cos(T.r),sn=Math.sin(T.r);return[T.x+q.x*c-q.y*sn,T.y+q.x*sn+q.y*c]};
  const pos=(T,w,hh)=>{if(!T.r)return{x:T.x,y:T.y};const c=Math.cos(T.r),sn=Math.sin(T.r);return{x:T.x+w/2*c-hh/2*sn-w/2,y:T.y+w/2*sn+hh/2*c-hh/2,rot:+T.r.toFixed(4)}};
  let pids=pages.map(p=>p.id).filter(pid=>shapes.some(s=>pageOf(s)===pid));if(!pids.length)pids=[...new Set(shapes.map(pageOf))];
  const prev=cur;const root=createBoard(name||'Импорт из tldraw');const boardOf={[pids[0]]:root};
  for(const pid of pids.slice(1)){const b=createBoard(pages.find(p=>p.id===pid)?.name||'Страница');b.parent=root.id;b.parentAt=now();boardOf[pid]=b}
  const map={},sb={},links=[],arrows=[];let n=0;
  const SZ={s:2,m:3.5,l:5,xl:10},FS={s:18,m:24,l:36,xl:44},LF={s:18,m:22,l:26,xl:32},FF={draw:'draw',sans:undefined,serif:'serif',mono:'mono'};
  const TA={start:'left',middle:'center',end:'right','start-legacy':'left','middle-legacy':'center','end-legacy':'right',justify:'justify'},VA={start:'top',end:'bottom'};
  const add=(b,o,T,w,hh,s)=>{const P=pos(T,w,hh);if(P.rot)o.rot=P.rot;cur=b.id;for(const k of Object.keys(o))if(o[k]===undefined)delete o[k];const it=mk(o,P.x,P.y);b.items[it.id]=it;n++;
    if(s){map[s.id]=it.id;sb[s.id]=b;const u=s.props?.url;if(u)links.push([it,u,b])}return it};
  const draw=(b,pts,color,size,kind,s,extra={})=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),pad=size*2+12;const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad;cur=b.id;
    const it=mk({type:'draw',kind,color,size,w:Math.max(...xs)-x+pad,h:Math.max(...ys)-y+pad,pts:pts.map(p=>[+(p[0]-x).toFixed(1),+(p[1]-y).toFixed(1)]),...(extra.bend?{bend:[extra.bend[0]-x,extra.bend[1]-y]}:{})},x,y);
    b.items[it.id]=it;n++;if(s){map[s.id]=it.id;sb[s.id]=b}return it};
  for(const s of shapes){const b=boardOf[pageOf(s)]||root;const T=tf(s);const p=s.props||{};const sc=p.scale||1;
    const text=(typeof p.text==='string'?p.text:richToText(p.richText)).replace(/\s+$/,'');const col=TL_CARD[p.color]??0;const inkc=TL_INK[p.color]||'auto';const ff=FF[p.font??'draw'];
    try{switch(s.type){
      case'frame':add(b,{type:'frame',title:p.name||'',w:Math.round(p.w),h:Math.round(p.h)},T,p.w,p.h,s);break;
      case'note':{const w=200*sc,hh=(200+(p.growY||0))*sc;add(b,{type:'sticky',text,c:col||1,w:Math.round(w),fs:Math.round((LF[p.size]||22)*sc),ff,ta:TA[p.align]==='center'?'center':TA[p.align]==='right'?'right':undefined,lh:1.35},T,w,hh,s);break}
      case'text':{const fs=Math.round((FS[p.size]||24)*sc);const lines=text.split('\n');const auto=p.autoSize!==false;
        const w=p.w?p.w*sc:Math.max(...lines.map(l=>l.length))*fs*.56+8,hh=lines.length*fs*1.35;
        add(b,{type:'note',bare:true,tight:true,fs,ff,lh:1.35,tc:inkc,ta:TA[p.textAlign||p.align]==='left'?undefined:TA[p.textAlign||p.align],nw:auto?1:undefined,html:esc(text).replace(/\n/g,'<br>'),w:Math.ceil(w+(auto?6:0))},T,w,hh,s);break}
      case'geo':{const w=Math.max(20,p.w||120),hh=Math.max(16,(p.h||80)+(p.growY||0));
        add(b,{type:'shape',kind:TL_GEO[p.geo]||'rect',text,c:col,nofill:p.fill==='none',fs:Math.round((LF[p.size]||22)*sc),ff,ta:{start:'left',end:'right'}[p.align],va:VA[p.verticalAlign],w:Math.round(w),h:Math.round(hh)},T,w,hh,s);break}
      case'draw':case'highlight':{const pts=[];for(const seg of p.segments||[])if(Array.isArray(seg.points))for(const q of seg.points)pts.push(pt(T,{x:q.x*sc,y:q.y*sc}));
        if(pts.length>1)draw(b,rdp(pts,.5),inkc,(SZ[p.size]||3.5)*(s.type==='highlight'?3:1)*sc,'pen',s);break}
      case'line':{const pts=Object.values(p.points||{}).sort((a,c)=>a.index<c.index?-1:1).map(q=>pt(T,q));if(pts.length>1)draw(b,pts,inkc,SZ[p.size]||3.5,'line',s);break}
      case'arrow':arrows.push({s,b,T,p,inkc,text});break;
      case'image':{const a=assets[p.assetId];const src=a?.props?.src;if(!src)break;const w=p.w||300,hh=p.h||300;const cr=p.crop;let crop,ar=hh/w;
        if(cr?.topLeft&&cr?.bottomRight){const cw=cr.bottomRight.x-cr.topLeft.x,ch=cr.bottomRight.y-cr.topLeft.y;if(cw>0&&ch>0&&(cw<.999||ch<.999)){crop={x:cr.topLeft.x,y:cr.topLeft.y,w:cw,h:ch};ar=(hh/w)*(cw/ch)}}
        const base={type:'image',bare:true,ar,w:Math.round(w),cap:'',crop};if(src.startsWith('data:')){const st=await storeImage(await(await fetch(src)).blob());base.img=st.img}else base.src=src;add(b,base,T,w,hh,s);break}
      case'embed':case'bookmark':{if(!p.url)break;const e=embedOf(p.url);const w=p.w||e?.w||300,hh=p.h||e?.h||120;(e?add(b,{type:'embed',url:p.url,svc:e.svc,src:e.src,w:Math.round(w),h:Math.round(hh)},T,w,hh,s):add(b,{type:'link',url:p.url,label:p.title||''},T,w,hh,s));break}
      case'group':break;
      default:if(text)add(b,{type:'note',bare:true,html:esc(text),w:260},T,260,40,s)}}catch(err){console.warn('tldraw shape',s.type,err)}}
  const binds=recs.filter(r=>r.typeName==='binding'&&r.type==='arrow');
  for(const{s,b,T,p,inkc,text}of arrows){const end=t=>{const bd=binds.find(r=>r.fromId===s.id&&r.props?.terminal===t);const old=p[t];return bd?.toId||(old?.type==='binding'?old.boundShapeId:null)};
    const P0=p.start&&p.start.x!=null?pt(T,p.start):null,P1=p.end&&p.end.x!=null?pt(T,p.end):null;
    let a=map[end('start')],z=map[end('end')];const hs=p.arrowheadStart&&p.arrowheadStart!=='none',he=(p.arrowheadEnd??'arrow')!=='none';
    let bendV=null;if(p.bend&&P0&&P1){const dx=P1[0]-P0[0],dy=P1[1]-P0[1],L=Math.hypot(dx,dy)||1;bendV={x:Math.round(-p.bend*dy/L),y:Math.round(p.bend*dx/L)}}
    if(a&&z&&a!==z&&sb[end('start')]===sb[end('end')]){if(hs&&!he)[a,z]=[z,a];const c={id:uid(),type:'_conn',from:a,to:z,style:'arrow',color:inkc,at:now(),head:hs&&he?'both':hs||he?'end':'none'};
      if(bendV)c.bend=bendV;if(text)c.label=text;if(p.dash==='dashed'||p.dash==='dotted')c.dash=true;b.items[c.id]=c;n++}
    else if(P0&&P1){const mid=[(P0[0]+P1[0])/2+(bendV?.x||0),(P0[1]+P1[1])/2+(bendV?.y||0)];draw(b,[P0,P1],inkc,SZ[p.size]||3.5,he?'arrow':'line',s,{bend:bendV?mid:null})}}
  const edges=new Map();
  for(const[it,u,src]of links){const r=tlRefs(u);const sid=r.shapes.find(k=>map[k]);const pid=r.pages.find(k=>boardOf[k]);
    const tgt=sid?sb[sid]:pid?boardOf[pid]:null;it.link=sid?`board:${sb[sid].id}#${map[sid]}`:pid?'board:'+boardOf[pid].id:/^https?:/i.test(u)?u:undefined;if(!it.link)delete it.link;
    if(tgt&&tgt!==src){if(!edges.has(src.id))edges.set(src.id,[]);edges.get(src.id).push(tgt)}}
  const seen=new Set([root.id]),q=[root];while(q.length){const b=q.shift();for(const t of edges.get(b.id)||[])if(!seen.has(t.id)){seen.add(t.id);t.parent=b.id;t.parentAt=now();q.push(t)}}
  cur=prev;const bs=[...new Set(Object.values(boardOf))];for(const b of bs)touch(b);openBoard(root.id);
  toast(`Импортировано из tldraw: ${n} объектов`+(bs.length>1?`, ${bs.length} ${plural(bs.length,'доска','доски','досок')} — поддоски выстроены по ссылкам`:''))}

/* ================= анимации ================= */
const CONF=['#7c6cff','#22d3ee','#34d399','#fbbf24','#f472b6','#f87171'];
function confetti(x,y,n=40,k=1){for(let i=0;i<n;i++){const d=document.createElement('i');d.className='confetti';d.style.background=CONF[i%CONF.length];document.body.append(d);
  const a=Math.random()*Math.PI*2,v=(50+Math.random()*150)*k,dx=Math.cos(a)*v,dy=Math.sin(a)*v-110*k,r=Math.random()*720-360;
  d.animate([{transform:`translate(${x}px,${y}px) rotate(0deg) scale(1)`,opacity:1},{transform:`translate(${x+dx}px,${y+dy+240*k}px) rotate(${r}deg) scale(.6)`,opacity:0}],{duration:800+Math.random()*600,easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish=()=>d.remove()}}
function burst(el){const r=el.getBoundingClientRect();if(r.width)confetti(r.left+r.width/2,r.top+r.height/2,12,.4)}
function celebrate(el){const r=el.getBoundingClientRect();confetti(r.left+r.width/2,r.top+24,60,1);toast('🎉 Выполнено на 100%!')}
function tweenNum(el,to,suf='',store=el){const from=store._v??to;store._v=to;cancelAnimationFrame(store._r);if(from===to){el.textContent=to+suf;return}const t0=performance.now();
  const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/600)),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e)+suf;if(k<1)store._r=requestAnimationFrame(step)};store._r=requestAnimationFrame(step)}
function flip(el,old){if(!el||!old)return;const n=el.getBoundingClientRect();if(!n.width)return;el.animate([{transform:`translate(${(old.left-n.left)/view.s}px,${(old.top-n.top)/view.s}px) scale(1.04)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.25,1.1)'})}

/* ================= фигуры и майнд-карта ================= */
const SHAPES={rect:'Прямоугольник (шаг)',round:'Скруглённый',ellipse:'Овал (начало/конец)',diamond:'Ромб (решение)',para:'Параллелограмм (ввод/вывод)',hex:'Шестиугольник (подготовка)',cyl:'Цилиндр (база данных)',doc:'Документ',tri:'Треугольник',mind:'Узел майнд-карты'};
function shapePath(k,w,hh){const p=2;switch(k){
  case'round':case'mind':return`<rect x="${p}" y="${p}" width="${w-2*p}" height="${hh-2*p}" rx="${k==='mind'?(hh-2*p)/2:Math.min(w,hh)/5}"/>`;
  case'ellipse':return`<ellipse cx="${w/2}" cy="${hh/2}" rx="${w/2-p}" ry="${hh/2-p}"/>`;
  case'diamond':return`<polygon points="${w/2},${p} ${w-p},${hh/2} ${w/2},${hh-p} ${p},${hh/2}"/>`;
  case'para':{const o=Math.min(w*.18,hh*.6);return`<polygon points="${o+p},${p} ${w-p},${p} ${w-o-p},${hh-p} ${p},${hh-p}"/>`}
  case'hex':{const o=Math.min(w*.2,hh*.5);return`<polygon points="${o},${p} ${w-o},${p} ${w-p},${hh/2} ${w-o},${hh-p} ${o},${hh-p} ${p},${hh/2}"/>`}
  case'cyl':{const ry=Math.min(hh*.14,18);return`<path d="M${p} ${ry+p}A${w/2-p} ${ry} 0 0 1 ${w-p} ${ry+p}V${hh-ry-p}A${w/2-p} ${ry} 0 0 1 ${p} ${hh-ry-p}Z"/><path d="M${p} ${ry+p}A${w/2-p} ${ry} 0 0 0 ${w-p} ${ry+p}" fill="none"/>`}
  case'tri':return`<polygon points="${w/2},${p} ${w-p},${hh-p} ${p},${hh-p}"/>`;
  case'doc':{const v=Math.min(hh*.14,14);return`<path d="M${p} ${p}H${w-p}V${hh-v}Q${w*.75} ${hh-2.6*v} ${w/2} ${hh-v}T${p} ${hh-v}Z"/>`}
  default:return`<rect x="${p}" y="${p}" width="${w-2*p}" height="${hh-2*p}" rx="4"/>`}}
function shapeSvg(it){const col=COLORS[it.c]||'#8b90a0';const s=document.createElementNS(NS,'svg');s.setAttribute('class','shp');s.setAttribute('width',it.w);s.setAttribute('height',it.h);
  s.innerHTML=`<g style="fill:${it.nofill?'transparent':`color-mix(in srgb,${col} 24%,var(--card))`};stroke:${col};stroke-width:2;stroke-linejoin:round">${shapePath(it.kind||'round',it.w,it.h)}</g>`;return s}
function refreshShape(el,it){el.querySelector('svg.shp')?.replaceWith(shapeSvg(it))}
function fillShape(it,el,bd){el.querySelector('svg.shp')?.remove();el.prepend(shapeSvg(it));
  const t=h('div',{className:'txt',contentEditable:'plaintext-only'});t.dataset.ph=it.kind==='mind'?'Идея':'';t.textContent=it.text||'';applyText(t,it);if(it.va)bd.style.alignItems={top:'flex-start',bottom:'flex-end'}[it.va]||'';
  t.addEventListener('input',()=>edit(it,{text:t.textContent}));
  t.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();mindChild(it,e.shiftKey?'sib':'child')}else if(e.key==='Enter'&&!e.shiftKey&&it.kind==='mind'){e.preventDefault();mindChild(it,'sib')}});
  bd.append(t)}
function mindChild(it,mode){const B=board();let par=it;if(mode==='sib'){const pc=hidden(B,'_conn').find(c=>c.to===it.id);if(pc&&B.items[pc.from])par=B.items[pc.from];else mode='child'}
  const kids=hidden(B,'_conn').filter(c=>c.from===par.id).map(c=>B.items[c.to]).filter(k=>k&&!k.del&&k.type==='shape');
  const pe=elOf(par.id);const mind=it.kind==='mind';const w=mind?170:it.w,hh=mind?54:it.h;
  const x=mind?par.x+(pe?.offsetWidth||par.w)+90:par.x,y=mind?(kids.length?Math.max(...kids.map(k=>k.y+(k.h||54)))+22:par.y+((par.h||54)-hh)/2):par.y+(pe?.offsetHeight||par.h)+70;
  const fx=!mind&&kids.length?Math.max(...kids.map(k=>k.x+k.w))+40:x;
  batch(()=>{const n=addItem({type:'shape',kind:it.kind,c:mind?(par.kind==='mind'&&par.c===5?pick([1,2,3,4,6,7]):par.c):it.c,w,h:hh,text:''},fx,mind?y:y);addConn(par.id,n.id,'arrow')})}
function addShape(k){const d=k==='diamond'?[170,120]:k==='ellipse'?[170,90]:k==='mind'?[200,64]:[180,100];return addItem({type:'shape',kind:k,c:k==='mind'?5:3,w:d[0],h:d[1]},...spotNear(d[0]))}

/* ================= диаграммы ================= */
const CHARTS={bar:'Столбчатая',hbar:'Горизонтальная',line:'Линейная',area:'С областями',pie:'Круговая',donut:'Кольцевая',radar:'Радар',gauge:'Спидометр'};
const CSRC={manual:'Свои данные',status:'Задачи: готово / открыто',kanban:'Канбан по колонкам',who:'Открытые задачи по людям',deadline:'Задачи по срокам',progress:'Прогресс доски (%)'};
const PAL=['#7c6cff','#22d3ee','#34d399','#fbbf24','#f472b6','#f87171','#60a5fa','#a78bfa'];let G_OK='#34d399',G_BAD='#f87171';
function chartData(it,b=board()){const T=allTasks(b);switch(it.src||'manual'){
  case'status':return[{l:'Готово',v:T.filter(t=>t.done).length},{l:'Открыто',v:T.filter(t=>!t.done).length}];
  case'kanban':{const m=new Map();for(const k of live(b))if(k.type==='kanban')for(const c of k.cols)m.set(c.title,(m.get(c.title)||0)+c.tasks.length);return[...m].map(([l,v])=>({l,v}))}
  case'who':{const m=new Map();for(const t of T)if(!t.done){const w=t.who||'Без исполнителя';m.set(w,(m.get(w)||0)+1)}return[...m].map(([l,v])=>({l,v}))}
  case'deadline':{const g={'Просрочено':0,'До 3 дней':0,'Неделя':0,'Позже':0,'Без срока':0};for(const t of T){if(t.done)continue;if(!t.due){g['Без срока']++;continue}const d=daysTo(t.due);g[d<0?'Просрочено':d<=3?'До 3 дней':d<=7?'Неделя':'Позже']++}return Object.entries(g).map(([l,v])=>({l,v}))}
  case'progress':return[{l:'Готовность проекта',v:Math.round((boardProgress(b)?.p||0)*100)}];
  default:return it.data||[]}}
function chartSvg(kind,data){const W=320,H=kind==='hbar'?Math.max(110,data.length*28+16):190;const vals=data.map(d=>+d.v||0),mx=Math.max(1,...vals);let s='';
  const lab=(x,y,t,a='middle',c='')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${esc(String(t??'').slice(0,16))}</text>`;
  if(!data.length)return`<svg class="ch" viewBox="0 0 ${W} 60">${lab(W/2,34,'Нет данных')}</svg>`;
  switch(kind){
  case'bar':{const n=data.length,bw=(W-20)/n;data.forEach((d,i)=>{const hh=Math.max(1,(vals[i]/mx)*(H-48)),x=10+i*bw+bw*.16,w=bw*.68,y=H-24-hh;
    s+=`<rect class="grow" style="animation-delay:${i*60}ms" x="${x}" y="${y}" width="${w}" height="${hh}" rx="5" fill="${PAL[i%8]}"/>`+lab(x+w/2,y-5,vals[i],'middle','v fadein')+lab(x+w/2,H-8,d.l)});break}
  case'hbar':{const lw=96;data.forEach((d,i)=>{const w=(vals[i]/mx)*(W-lw-40),y=8+i*28;s+=lab(lw-6,y+15,d.l,'end')+`<rect class="growx" style="animation-delay:${i*60}ms" x="${lw}" y="${y+3}" width="${Math.max(2,w)}" height="18" rx="5" fill="${PAL[i%8]}"/>`+lab(lw+w+6,y+16,vals[i],'start','v fadein')});break}
  case'line':case'area':{const n=Math.max(1,data.length-1),pts=data.map((d,i)=>[18+i*(W-36)/n,H-26-(vals[i]/mx)*(H-52)]);const ln='M'+pts.map(p=>p.join(' ')).join('L');
    s+=`<line x1="10" y1="${H-26}" x2="${W-10}" y2="${H-26}" stroke="var(--line2)"/>`;if(kind==='area')s+=`<path class="fadein" d="${ln}L${pts[pts.length-1][0]} ${H-26}L${pts[0][0]} ${H-26}Z" fill="${PAL[0]}" opacity=".22"/>`;
    s+=`<path class="draw" pathLength="1" d="${ln}" fill="none" stroke="${PAL[0]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach((p,i)=>{s+=`<circle class="fadein" style="animation-delay:${300+i*60}ms" cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${PAL[0]}"/>`+lab(p[0],p[1]-8,vals[i],'middle','v fadein')+lab(p[0],H-8,data[i].l)});break}
  case'pie':case'donut':{const tot=vals.reduce((a,b)=>a+b,0)||1,cx=88,cy=H/2,r=72,ir=kind==='donut'?44:0;let a=-Math.PI/2;const P=(ang,rr)=>`${(cx+rr*Math.cos(ang)).toFixed(2)} ${(cy+rr*Math.sin(ang)).toFixed(2)}`;
    data.forEach((d,i)=>{const f=vals[i]/tot;if(!f)return;const a2=a+f*Math.PI*2-(f>=1?.0001:0),L=f>.5?1:0;
      const path=ir?`M${P(a,r)}A${r} ${r} 0 ${L} 1 ${P(a2,r)}L${P(a2,ir)}A${ir} ${ir} 0 ${L} 0 ${P(a,ir)}Z`:`M${cx} ${cy}L${P(a,r)}A${r} ${r} 0 ${L} 1 ${P(a2,r)}Z`;
      s+=`<path class="fadein" style="animation-delay:${i*80}ms;transform-origin:${cx}px ${cy}px" d="${path}" fill="${PAL[i%8]}" stroke="var(--card)" stroke-width="2"/>`;a=a2});
    if(ir)s+=`<text x="${cx}" y="${cy+6}" text-anchor="middle" class="v" style="font-size:18px">${Math.round(vals[0]/tot*100)}%</text>`;
    data.forEach((d,i)=>{const y=cy-data.length*10+i*20+12;s+=`<rect x="180" y="${y-9}" width="10" height="10" rx="3" fill="${PAL[i%8]}"/>`+lab(196,y,`${d.l} · ${vals[i]}`,'start')});break}
  case'radar':{const n=Math.max(3,data.length),cx=W/2,cy=H/2+4,r=68;const P=(i,k)=>[(cx+r*k*Math.cos(-Math.PI/2+i*2*Math.PI/n)).toFixed(1),(cy+r*k*Math.sin(-Math.PI/2+i*2*Math.PI/n)).toFixed(1)];
    for(const k of[.33,.66,1])s+=`<polygon points="${[...Array(n)].map((_,i)=>P(i,k).join(',')).join(' ')}" fill="none" stroke="var(--line2)"/>`;
    s+=`<polygon class="fadein" style="transform-origin:${cx}px ${cy}px" points="${[...Array(n)].map((_,i)=>P(i,(vals[i]||0)/mx).join(',')).join(' ')}" fill="${PAL[0]}" fill-opacity=".3" stroke="${PAL[0]}" stroke-width="2"/>`;
    for(let i=0;i<n;i++){const[x,y]=P(i,1.2);s+=lab(x,+y+3,data[i]?.l||'')}break}
  case'gauge':{const v=clamp(vals[0]||0,0,100),cx=W/2,cy=H-34,r=104;const P=ang=>`${(cx+r*Math.cos(ang)).toFixed(2)} ${(cy+r*Math.sin(ang)).toFixed(2)}`;
    s+=`<path d="M${P(Math.PI)}A${r} ${r} 0 0 1 ${P(0)}" fill="none" stroke="var(--line2)" stroke-width="18" stroke-linecap="round"/>`;
    if(v>0)s+=`<path class="draw" pathLength="1" d="M${P(Math.PI)}A${r} ${r} 0 0 1 ${P(Math.PI+v/100*Math.PI*.9999)}" fill="none" stroke="url(#gg)" stroke-width="18" stroke-linecap="round"/>`;
    s+=`<text x="${cx}" y="${cy-12}" text-anchor="middle" class="v" style="font-size:36px">${Math.round(v)}%</text>`+lab(cx,cy+18,data[0]?.l||'');break}}
  return`<svg class="ch" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="gg"><stop offset="0" stop-color="${PAL[0]}"/><stop offset="1" stop-color="${PAL[1]}"/></linearGradient></defs>${s}</svg>`}
function fillChart(it,el,bd,refill){const box=h('div',{className:'chbox'});const draw=(anim=true)=>{const d=chartData(it);el._sig=JSON.stringify(d)+it.kind;box.classList.toggle('noanim',!anim);box.innerHTML=chartSvg(it.kind||'bar',d)};draw();
  const kind=h('select',{title:'Тип диаграммы',onchange:e=>{edit(it,{kind:e.target.value});draw()}},...Object.entries(CHARTS).map(([k,v])=>h('option',{value:k},v)));kind.value=it.kind||'bar';
  const src=h('select',{title:'Источник данных',onchange:e=>{edit(it,{src:e.target.value});refill()}},...Object.entries(CSRC).map(([k,v])=>h('option',{value:k},v)));src.value=it.src||'manual';
  const ed=h('div',{className:'ced'},h('div',{className:'r'},kind,src));
  if((it.src||'manual')==='manual'){it.data??=[];it.data.forEach((d,i)=>ed.append(h('div',{className:'r'},h('input',{value:d.l,placeholder:'Подпись',oninput:e=>{edit(it,()=>d.l=e.target.value);draw(false)}}),
      h('input',{className:'n',type:'number',value:d.v,oninput:e=>{edit(it,()=>d.v=+e.target.value||0);draw(false)}}),ibtn('x','Убрать',()=>{edit(it,()=>it.data.splice(i,1));refill()}))));
    ed.append(h('button',{className:'addrow',onclick:()=>{edit(it,()=>it.data.push({l:'',v:0}));refill()}},'+ значение'))}
  bd.append(ttlInput(it,'Диаграмма'),box,ed)}
function ganttSvg(b,W){const T=allTasks(b).filter(t=>t.due).sort((a,c)=>a.due.localeCompare(c.due)).slice(0,60);
  if(!T.length)return'<div class="empty">Задайте задачам сроки (иконка 👤 у задачи) — они появятся здесь</div>';
  const day=864e5,today=new Date().setHours(0,0,0,0);const st=T.map(t=>Math.min(dateOf(t.due).getTime(),new Date(t.card.cat||t.card.at).setHours(0,0,0,0)));
  const t0=Math.min(today,...st)-day,t1=Math.max(today,...T.map(t=>dateOf(t.due).getTime()))+2*day;const LW=Math.min(170,W*.32),PW=W-LW-30,rowH=26,H=T.length*rowH+30;
  const X=t=>LW+(t-t0)/(t1-t0)*PW;let s='';const span=(t1-t0)/day,step=span>90?14:span>30?7:span>12?2:1;
  for(let t=t0;t<=t1;t+=day*step){const d=new Date(t);s+=`<line x1="${X(t)}" y1="18" x2="${X(t)}" y2="${H}" stroke="var(--line)"/><text x="${X(t)+2}" y="12" class="gt">${d.getDate()}.${String(d.getMonth()+1).padStart(2,'0')}</text>`}
  T.forEach((t,i)=>{const y=24+i*rowH,a=X(st[i]),z=X(dateOf(t.due).getTime()+day),over=!t.done&&daysTo(t.due)<0,col=t.done?G_OK:over?G_BAD:PAL[i%8];
    s+=`<text x="${LW-8}" y="${y+13}" text-anchor="end" class="gl${t.done?' gd':''}">${esc((t.text||'Без названия').slice(0,26))}</text><rect class="growx" style="animation-delay:${i*40}ms" x="${a}" y="${y+2}" width="${Math.max(6,z-a)}" height="17" rx="6" fill="${col}" opacity="${t.done?.55:.92}"/>`+(t.who?`<text x="${z+5}" y="${y+15}" class="gt">${esc(t.who)}</text>`:'')});
  const tx=X(today);s+=`<line x1="${tx}" y1="14" x2="${tx}" y2="${H}" stroke="var(--bad)" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${tx}" y="${H+12}" text-anchor="middle" class="gt" style="fill:var(--bad)">сегодня</text>`;
  return`<svg class="ch" viewBox="0 0 ${W} ${H+16}">${s}</svg>`}
function fillGantt(it,el,bd){const g=h('div',{className:'gbox'});g._s=ganttSvg(board(),Math.max(300,it.w-28));g.innerHTML=g._s;
  bd.append(ttlInput(it,'Таймлайн задач'),g,h('div',{className:'muted',style:'margin-top:6px'},'Строится сам из задач со сроками · зелёные — готово, красные — просрочено'))}
function refreshAuto(el,it){if(it.type==='gantt'){const g=el.querySelector('.gbox');if(g){const s=ganttSvg(board(),Math.max(300,it.w-28));if(g._s!==s){g._s=s;g.innerHTML=s}}return}
  const d=chartData(it),sig=JSON.stringify(d)+it.kind;if(el._sig===sig)return;el._sig=sig;const box=el.querySelector('.chbox');if(box){box.classList.remove('noanim');box.innerHTML=chartSvg(it.kind||'bar',d)}}
function newMind(){const[x,y]=spotNear(200);batch(()=>{const c=addItem({type:'shape',kind:'mind',c:5,w:220,h:70,text:'Главная идея',noFocus:true},x,y);setSel([c.id]);
  const t=elOf(c.id)?.querySelector('.txt');if(t){t.focus();placeEnd(t)}});toast('Tab — новая ветка, Enter — соседняя идея')}
function diagramMenu(btn){const r=btn.getBoundingClientRect();menu(r.left,r.top-8,[{head:'Майнд-карта'},{icon:'spark',label:'Новая майнд-карта',sub:'Tab — ветка, Enter — соседняя идея',fn:newMind},
  {head:'Блок-схема · Tab в фигуре — следующий шаг'},...['rect','round','ellipse','diamond','para','cyl','hex','doc','tri'].map(k=>({icon:'shapes',label:SHAPES[k],fn:()=>addShape(k)})),
  {head:'Диаграммы'},...Object.entries(CHARTS).map(([k,v])=>({icon:'chart',label:v,sub:k==='gauge'?'Прогресс проекта':k==='pie'||k==='donut'?'Задачи: готово / открыто':k==='hbar'?'Задачи по людям':'',
    fn:()=>addItem({type:'chart',kind:k,src:k==='gauge'?'progress':k==='pie'||k==='donut'?'status':k==='hbar'?'who':'manual',noFocus:true},...spotNear(360))})),
  {head:'Сортировка'},{icon:'check',label:'Сортировка по важности',sub:'Зоны «Необходимо», «Менее важно», «Не нужно»',fn:arrangeZones},
  {head:'Планирование'},{icon:'gantt',label:'Таймлайн задач (диаграмма Ганта)',sub:'Из задач со сроками',fn:()=>addItem({type:'gantt',noFocus:true},...spotNear(720))}],true)}
function linkPop(anchor,its){closePops();const r=anchor.getBoundingClientRect();const it=its[0];const inp=h('input',{placeholder:'https://…',value:it.link&&!it.link.startsWith('board:')?it.link:''});
  const set=v=>{const B=board();snap(its.map(x=>x.id),true);if(v?.startsWith('board:'))adopt(v.slice(6).split('#')[0],cur);for(const x of its){if(v)x.link=v;else delete x.link;if(x.type==='button'&&!x.text&&v?.startsWith('board:'))x.text=boards[v.slice(6).split('#')[0]]?.title||'';stamp(x);elOf(x.id)?.replaceWith(renderItem(x))}touch(B);closePops();buildSel();drawLinks()};
  const p=h('div',{className:'pop glass',style:'width:min(340px,94vw);padding:12px'},h('div',{className:'phd'},'Ссылка на сайт'),
    h('div',{className:'inrow'},inp,h('button',{className:'btn pri sm',onclick:()=>{const v=inp.value.trim();if(!/^https?:\/\//i.test(v))return toast('Нужна ссылка, начинающаяся с https://');set(v)}},'OK')),
    h('div',{className:'phd'},'Или на доску'),...Object.values(boards).filter(b=>!b.deleted&&b.id!==cur).map(b=>h('button',{className:'mi',onclick:()=>set('board:'+b.id),innerHTML:ic('menu',15)+'<span>'+esc(b.title||'Без названия')+'</span>'})),
    h('button',{className:'mi',onclick:()=>{const b=createBoard((itemText(it)||'').slice(0,40)||'Вложенная доска','empty');b.parent=cur;touch(b);set('board:'+b.id)},innerHTML:ic('plus',15)+'<span>Создать вложенную доску</span>'}),
    it.link?h('button',{className:'mi',style:'color:var(--bad)',onclick:()=>set(null),innerHTML:ic('x',15)+'<span>Убрать ссылку</span>'}):null);
  inp.onkeydown=e=>{if(e.key==='Enter')p.querySelector('.btn.pri').click()};document.body.append(p);posPop(p,r.left-140,r.bottom+8)}

/* ================= вдохновение ================= */
function topicOf(){const s=selItems()[0];return(s&&itemText(s).slice(0,60))||board()?.title||'проект'}
function placeGroup(title,stickies,{cols=4,w=210,gap=24,frameW,target}={}){return batch(()=>{
  const rows=Math.ceil(stickies.length/cols),fw=frameW||cols*(w+gap)+gap,fh=rows*(170+gap)+gap+60;
  const[x,y]=target?(()=>{const r=itemBox(target);return freeNear(r.x,r.y+r.h+100,fw,fh)})():freeSpot();
  const f=addItem({type:'frame',title,w:fw,h:fh,noFocus:true,noSelect:true},x,y);
  stickies.forEach((s,i)=>addItem({type:'sticky',w,noFocus:true,noSelect:true,...s},x+gap+(i%cols)*(w+gap),y+70+Math.floor(i/cols)*(170+gap)));
  if(target)addConn(target.id,f.id,'arrow');setSel([f.id]);setTimeout(()=>focusArea(f.id),50);return f})}
function focusArea(id){const el=elOf(id);if(!el)return;const W=vp.clientWidth,H=vp.clientHeight;const s=clamp(Math.min((W-80)/el.offsetWidth,(H-240)/el.offsetHeight),.2,1);
  animateTo({s,x:W/2-(el.offsetLeft+el.offsetWidth/2)*s,y:H/2-(el.offsetTop+el.offsetHeight/2)*s+20})}
const INSP={
  timer:m=>addItem({type:'timer',title:m===25?'Фокус (помидор)':'Таймер',dur:m*60000,noFocus:true},...spotNear(260))};
const REFS=[['Pinterest','https://www.pinterest.com/search/pins/?q='],['Behance','https://www.behance.net/search/projects?search='],['Dribbble','https://dribbble.com/search/'],
  ['Unsplash','https://unsplash.com/s/photos/'],['Are.na','https://www.are.na/search/'],['Google Картинки','https://www.google.com/search?tbm=isch&q=']];
function openInspire(){openWin('inspire','Референсы и таймер',renderInspire)}
function renderInspire(body){body.append(h('div',{className:'sec'},'Таймер для команды'),h('div',{className:'filters'},...[5,10,25].map(m=>h('button',{className:'chip',onclick:()=>INSP.timer(m)},m===25?'25 мин · помидор':m+' мин'))));
  const q=h('input',{value:topicOf(),placeholder:'Что ищем?'});
  body.append(h('div',{className:'sec'},'Найти референсы'),h('div',{className:'inrow'},q),h('div',{className:'filters'},...REFS.map(([n,u])=>h('button',{className:'chip',onclick:()=>window.open(u+encodeURIComponent(q.value.trim()),'_blank','noopener')},n+' ↗'))),
    h('div',{className:'muted',style:'padding:2px'},'Понравившиеся картинки перетаскивайте прямо на доску.'))}

/* ================= ИИ (Claude) ================= */
const AI_PROV={
  anthropic:{l:'Claude',hint:'Ключ: console.anthropic.com → API Keys. Хранится только на этом устройстве и уходит только в api.anthropic.com.',ph:'sk-ant-…',models:['claude-opus-5-5','claude-sonnet-5-5','claude-haiku-5-5'],img:true},
  openai:{l:'OpenAI',url:'https://api.openai.com/v1',hint:'Ключ: platform.openai.com → API keys. Хранится только на этом устройстве и уходит только в api.openai.com.',ph:'sk-…',models:['gpt-5','gpt-5-mini','gpt-4.1','gpt-4o'],img:true},
  gemini:{l:'Gemini',url:'https://generativelanguage.googleapis.com/v1beta/openai',hint:'Ключ: aistudio.google.com → Get API key. Хранится только на этом устройстве и уходит только в Google.',ph:'AIza…',models:['gemini-2.5-pro','gemini-2.5-flash','gemini-2.5-flash-lite'],img:true},
  groq:{l:'Groq',url:'https://api.groq.com/openai/v1',hint:'Ключ: console.groq.com → API Keys. Очень быстрые открытые модели. Картинки с доски не отправляются.',ph:'gsk_…',models:['llama-3.3-70b-versatile','openai/gpt-oss-120b','moonshotai/kimi-k2-instruct'],img:false},
  openrouter:{l:'OpenRouter',url:'https://openrouter.ai/api/v1',hint:'Один ключ — модели разных компаний. Ключ: openrouter.ai → Keys. Модель пишется как «компания/модель».',ph:'sk-or-…',models:['openrouter/auto','anthropic/claude-sonnet-5.5','openai/gpt-5','google/gemini-2.5-pro','deepseek/deepseek-chat'],img:true},
  local:{l:'Локальная',url:'http://localhost:11434/v1',hint:'Без ключа и интернета. Ollama: адрес http://localhost:11434/v1, запустите с OLLAMA_ORIGINS=* . LM Studio: http://localhost:1234/v1, включите CORS в настройках сервера.',models:['llama3.1','qwen2.5','gemma3','mistral'],img:false,nokey:true}};
function aiStore(){let s={};try{s=JSON.parse(localStorage.ai||'{}')}catch{}if(!s.prov){s={prov:'anthropic',keys:{anthropic:s.key||''},models:{anthropic:s.model||''},urls:{}}}s.keys??={};s.models??={};s.urls??={};return s}
const aiCfg=()=>{const s=aiStore(),p=AI_PROV[s.prov]?s.prov:'anthropic',P=AI_PROV[p];return{prov:p,P,key:P.nokey?'local':(s.keys[p]||''),model:s.models[p]||P.models[0],url:(s.urls[p]||P.url||'').replace(/\/+$/,'')}};
let sdkP=null;
async function aiClient(){const c=aiCfg();if(!c.key){openSettings();throw new Error('Добавьте ключ API в настройках')}
  sdkP??=import('https://esm.sh/@anthropic-ai/sdk');const{default:Anthropic}=await sdkP;return new Anthropic({apiKey:c.key,dangerouslyAllowBrowser:true})}
const SYS='Ты — помощник в приложении-доске для творческих проектов и управления задачами. Отвечай по-русски, конкретно и по делу, опираясь на содержимое доски пользователя. Без вступлений и общих слов. Пиши коротко: карточки на доске маленькие.';
async function aiCall(o){const c=aiCfg();if(c.prov!=='anthropic')return aiCallCompat(o,c);return aiCallClaude(o)}
async function aiCallClaude({text,images=[],schema,effort='medium'}){const client=await aiClient();const model=aiCfg().model||'claude-opus-5-5';
  const output_config={effort};if(schema)output_config.format={type:'json_schema',schema};
  const params={model,max_tokens:16000,system:SYS,messages:[{role:'user',content:[...images.map(im=>({type:'image',source:{type:'base64',media_type:im.type,data:im.data}})),{type:'text',text}]}],output_config};
  let res;try{res=model==='claude-haiku-5-5'?await client.messages.create(params):await client.beta.messages.create({...params,betas:['server-side-fallback-2026-07-01'],fallbacks:'default'})}
  catch(e){throw new Error(e?.status===401?'Ключ API не подходит':e?.status===429?'Слишком много запросов — попробуйте через минуту':e?.status===400&&/credit/i.test(e?.message||'')?'На аккаунте Anthropic закончились средства':(e?.message||'Ошибка соединения с ИИ'))}
  if(res.stop_reason==='refusal')throw new Error('ИИ отказался отвечать на этот запрос');
  const txt=res.content.filter(b=>b.type==='text').map(b=>b.text).join('\n');return schema?JSON.parse(txt):txt}
async function aiCallCompat({text,images=[],schema},c){if(!c.key){openSettings();throw new Error('Добавьте ключ API в настройках')}
  const imgs=c.P.img?images:[];const user=imgs.length?[...imgs.map(im=>({type:'image_url',image_url:{url:`data:${im.type};base64,${im.data}`}})),{type:'text',text}]:text;
  const sys=SYS+(schema?'\nОтветь только JSON-объектом строго по этой JSON-схеме, без пояснений и без markdown: '+JSON.stringify(schema):'');
  const body={model:c.model,messages:[{role:'system',content:sys},{role:'user',content:user}]};
  const hd={'Content-Type':'application/json'};if(!c.P.nokey)hd.Authorization='Bearer '+c.key;if(c.prov==='openrouter'){hd['HTTP-Referer']=location.origin;hd['X-Title']='Partitura'}
  const go=async b=>{let r;try{r=await fetch(c.url+'/chat/completions',{method:'POST',headers:hd,body:JSON.stringify(b)})}catch{throw new Error(c.prov==='local'?'Нет связи с локальным сервером — он запущен и разрешает запросы с этого сайта (CORS)?':'Ошибка соединения с '+c.P.l)}
    const j=await r.json().catch(()=>({}));if(!r.ok){const m=j.error?.message||j.message||('HTTP '+r.status);const e=new Error(r.status===401||r.status===403?'Ключ API не подходит':r.status===429?'Слишком много запросов — попробуйте через минуту':r.status===404?'Модель «'+c.model+'» не найдена':m);e.status=r.status;throw e}return j};
  let j;if(schema){try{j=await go({...body,response_format:{type:'json_schema',json_schema:{name:'answer',strict:true,schema}}})}catch(e){if(e.status!==400&&e.status!==422)throw e;
    try{j=await go({...body,response_format:{type:'json_object'}})}catch(e2){if(e2.status!==400&&e2.status!==422)throw e2;j=await go(body)}}}else j=await go(body);
  const txt=j.choices?.[0]?.message?.content;const s=Array.isArray(txt)?txt.map(p=>p.text||'').join(''):(txt||'');if(!s)throw new Error('ИИ вернул пустой ответ');
  if(!schema)return s;const m=s.replace(/```(?:json)?/g,'').match(/\{[\s\S]*\}/);try{return JSON.parse(m?m[0]:s)}catch{throw new Error('ИИ ответил не по формату — попробуйте другую модель')}}
const arr=(props)=>({type:'array',items:props});
const obj=(props)=>({type:'object',properties:props,required:Object.keys(props),additionalProperties:false});
const STR={type:'string'};
function outline(b,ids){const its=ids?ids.map(id=>b.items[id]).filter(i=>i&&!i.del):live(b);const lines=[`Проект: ${b.title||'Без названия'}`,`Сегодня: ${new Date().toISOString().slice(0,10)}`];
  const name=id=>{const t=b.items[id];return t?cardLabel(t).slice(0,50):'?'};
  for(const it of its){if(it.type==='draw'||it.type==='pin')continue;let s=`- [${TYPES[it.type]?.name||it.type}] `;
    switch(it.type){case'todo':s+=(it.title||'Чек-лист')+'\n'+(it.rows||[]).map(r=>`   ${r.done?'[x]':'[ ]'} ${r.text}${r.due?' (срок '+r.due+')':''}${r.who?' @'+r.who:''}`).join('\n');break;
      case'kanban':s+=(it.title||'Канбан')+'\n'+it.cols.map(c=>`   ${c.title}: `+(c.tasks.map(t=>t.text+(t.due?' (срок '+t.due+')':'')+(t.who?' @'+t.who:'')).join('; ')||'—')).join('\n');break;
      case'progress':s+=`${it.title||'Прогресс'}: ${Math.round(progressOf(it,b)*100)}%`;break;
      case'deadline':s+=`${it.title||'Дедлайн'}: ${it.date}`;break;
      case'embed':s+=`${it.svc}: ${it.url}`;break;
      case'timer':s+=it.title||'Таймер';break;
      default:s+=itemText(it)||'(пусто)'}
    const cm=hidden(b,'_cmt').filter(c=>c.item===it.id);if(cm.length)s+='\n   Комментарии: '+cm.map(c=>`${c.by}: ${c.text}`).join(' | ');
    const v=hidden(b,'_vote').filter(c=>c.item===it.id).length;if(v)s+=`\n   Голосов: ${v}`;lines.push(s)}
  for(const c of hidden(b,'_conn'))if(!ids||ids.includes(c.from)||ids.includes(c.to))lines.push(`Связь: ${name(c.from)} → ${name(c.to)}`);
  return lines.join('\n').slice(0,60000)}
async function boardImages(b,ids,max=4){const its=(ids?ids.map(i=>b.items[i]):live(b)).filter(i=>i?.type==='image'&&i.img&&!i.del).slice(0,max);const out=[];
  for(const it of its){const blob=await idb.get('images',it.img);if(blob)out.push({type:blob.type||'image/webp',data:b64(new Uint8Array(await blob.arrayBuffer()))})}return out}
async function aiRun(label,fn){openAI();const w=wins.ai;w._busy=label;w._out=null;renderWin('ai',true);
  try{w._out=await fn()}catch(e){w._out=h('div',{className:'empty',style:'color:var(--bad)'},e.message)}w._busy=null;if(wins.ai)renderWin('ai',true)}
function openAI(o={}){const w=openWin('ai','ИИ-помощник',renderAI);if(o.ids){w._ids=o.ids}else if(!w._ids)w._ids=null;renderWin('ai',true)}
function renderAI(body,w){if(!aiCfg().key){body.append(h('div',{className:'empty'},'Подключите ИИ: выберите сервис и добавьте ключ API. Подойдут Claude, OpenAI, Gemini, Groq, OpenRouter или локальная модель.'),
  h('div',{style:'text-align:center'},h('button',{className:'btn pri',onclick:()=>{closeWin('ai');openSettings()}},'Открыть настройки')));return}
  const ids=w._ids?.filter(id=>board()?.items[id]&&!board().items[id].del);
  body.append(h('div',{className:'ctx2',onclick:()=>{w._ids=null;renderWin('ai',true)},title:ids?.length?'Нажмите, чтобы анализировать всю доску':''},h('div',{className:'muted'},'Контекст'),
    h('div',{},ids?.length?`Выделено карточек: ${ids.length} · нажмите, чтобы взять всю доску`:'Вся доска «'+(board()?.title||'')+'»')));
  const tile=(icon,t,s,fn)=>h('button',{className:'tile',onclick:fn,innerHTML:`<span class="ti">${ic(icon,17)}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span>`});
  body.append(h('div',{className:'grid2',style:'margin-top:8px'},tile('activity','Анализ','Итог, риски, следующие шаги',()=>aiAnalyze(ids)),tile('bulb','Идеи','6 идей стикерами на доску',()=>aiIdeas(ids)),
    tile('check','Разбить на задачи','Чек-лист со сроками',()=>aiTasks(ids)),tile('spark','Что упущено?','Слепые зоны и вопросы',()=>aiGaps(ids))));
  const ta=h('textarea',{className:'ta',rows:2,placeholder:'Спросите что угодно о доске… (Enter — отправить)'});
  const ask=()=>{const q=ta.value.trim();if(!q)return;aiRun('Думаю…',async()=>{const t=await aiCall({text:`${outline(board(),ids)}\n\nВопрос пользователя: ${q}`,images:await boardImages(board(),ids,2)});return mdLite(t,q)})};
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask()}});
  body.append(h('div',{className:'cbox'},ta,h('button',{className:'btn pri',innerHTML:ic('send',16),onclick:ask})));
  if(w._busy)body.append(h('div',{className:'empty'},h('span',{className:'spin'}),' ',w._busy));else if(w._out)body.append(h('div',{className:'ai-out',style:'margin-top:12px'},w._out))}
function mdLite(t,q){const d=h('div');if(q)d.append(h('div',{className:'muted',style:'margin-bottom:6px'},'Вопрос: '+q));
  const html=esc(t).replace(/^#{1,4}\s*(.+)$/gm,'<h4>$1</h4>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^\s*[-*•]\s+(.+)$/gm,'<li>$1</li>').replace(/(<li>.*<\/li>\n?)+/g,m=>'<ul>'+m+'</ul>').replace(/\n/g,'<br>');
  d.append(h('div',{innerHTML:html}),h('div',{className:'filters',style:'margin-top:10px'},h('button',{className:'chip',onclick:()=>addItem({type:'note',html:clean(html),w:340,noFocus:true},...spotNear(340))},'+ Заметкой на доску')));return d}
function listBlock(title,items,addFn,addLabel){if(!items?.length)return null;return h('div',{},h('h4',{},title),h('ul',{},...items.map(x=>h('li',{},x))),
  addFn?h('div',{className:'filters'},h('button',{className:'chip',onclick:e=>{addFn();e.currentTarget.disabled=true;e.currentTarget.textContent='Добавлено ✓'}},addLabel)):null)}
function aiAnalyze(ids){aiRun('Изучаю доску…',async()=>{const b=board();
  const r=await aiCall({text:`Проанализируй доску проекта. Оцени состояние, найди риски и предложи конкретные следующие шаги.\n\n${outline(b,ids)}`,images:await boardImages(b,ids),
    schema:obj({summary:STR,risks:arr(STR),next_steps:arr(STR),ideas:arr(STR),questions:arr(STR)})});
  return h('div',{},h('h4',{},'Итог'),h('div',{},r.summary),
    listBlock('Следующие шаги',r.next_steps,()=>addItem({type:'todo',title:'Следующие шаги (ИИ)',rows:r.next_steps.map(t=>({id:uid(),text:t,done:false})),noFocus:true},...spotNear()),'+ Чек-листом на доску'),
    listBlock('Риски',r.risks,()=>addItem({type:'todo',title:'Риски (ИИ)',c:6,rows:r.risks.map(t=>({id:uid(),text:t,done:false})),noFocus:true},...spotNear()),'+ Чек-листом на доску'),
    listBlock('Идеи',r.ideas,()=>placeGroup('Идеи от ИИ',r.ideas.map(t=>({text:t,c:5}))),'+ Стикерами на доску'),
    listBlock('Вопросы, на которые стоит ответить',r.questions,()=>placeGroup('Открытые вопросы',r.questions.map(t=>({text:t,c:3}))),'+ Стикерами на доску'))})}
function aiIdeas(ids){aiRun('Придумываю идеи…',async()=>{const b=board();const tg=ids?.length===1?b.items[ids[0]]:null;
  const r=await aiCall({text:`Предложи 6 свежих, неочевидных и конкретных идей${ids?' для развития выделенных карточек':' для этого проекта'}. Каждая идея — короткий заголовок и одно предложение пояснения.\n\n${outline(b,ids)}`,images:await boardImages(b,ids,3),
    schema:obj({ideas:arr(obj({title:STR,text:STR}))}),effort:'medium'});
  placeGroup('Идеи от ИИ',r.ideas.map((x,i)=>({text:`${x.title}\n${x.text}`,c:[5,3,2,1,4,7][i%6]})),{cols:3,target:tg});
  return h('div',{},h('h4',{},'Добавлено на доску'),h('ul',{},...r.ideas.map(x=>h('li',{},h('b',{},x.title),' — ',x.text))))})}
function aiGaps(ids){aiRun('Ищу слепые зоны…',async()=>{const b=board();
  const r=await aiCall({text:`Что упущено в этом проекте? Найди слепые зоны: о чём не подумали, какие вопросы не заданы, чего не хватает для успеха. До 6 пунктов.\n\n${outline(b,ids)}`,
    schema:obj({gaps:arr(obj({title:STR,why:STR}))})});
  return h('div',{},listBlock('Слепые зоны',r.gaps.map(g=>g.title+' — '+g.why),()=>placeGroup('Что упущено (ИИ)',r.gaps.map(g=>({text:`${g.title}\n${g.why}`,c:6})),{cols:3}),'+ Стикерами на доску'))})}
function aiTasks(ids){aiRun('Составляю план…',async()=>{const b=board();
  const r=await aiCall({text:`Разбей ${ids?'выделенное':'проект'} на конкретные выполнимые задачи (5–10), по порядку. Для каждой оцени, через сколько дней от сегодня она должна быть готова.\n\n${outline(b,ids)}`,
    schema:obj({title:STR,tasks:arr(obj({text:STR,days:{type:'integer'}}))})});
  const rows=r.tasks.map(t=>({id:uid(),text:t.text,done:false,due:new Date(now()+Math.max(0,t.days)*864e5).toISOString().slice(0,10)}));
  const it=addItem({type:'todo',title:r.title,rows,noFocus:true},...spotNear());if(ids?.length===1)addConn(ids[0],it.id,'arrow');
  return h('div',{},h('h4',{},'Чек-лист добавлен на доску'),h('ul',{},...rows.map(x=>h('li',{},x.text+' · до '+fmtDate(x.due)))))})}
async function aiPalette(mood){if(!aiCfg().key){openSettings();return toast('Добавьте ключ API в настройках')}toast('Подбираю цвета…');
  try{const r=await aiCall({text:`Подбери гармоничную палитру из 5 цветов (HEX, формат #rrggbb) для настроения: «${mood}». Дай короткое название палитры.`,schema:obj({name:STR,colors:arr(STR)})});
    const cols=r.colors.filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,6);if(!cols.length)throw new Error('ИИ вернул неверные цвета');addItem({type:'palette',title:r.name,colors:cols,noFocus:true},...spotNear())}
  catch(e){toast(e.message)}}

/* ================= шаблоны ================= */
const PROMPTS=['Что можно убрать, чтобы стало лучше?','Какую проблему мы решаем на самом деле?','Какая одна деталь сделает проект запоминающимся?','Что сказал бы самый строгий критик?','Для кого это точно не предназначено?','Чего пользователь боится — и как это снять?'];
const iso=d=>new Date(now()+d*864e5).toISOString().slice(0,10);
const task=(text,o={})=>({id:uid(),text,...o});
const TEMPLATES={
 empty:{name:'Пустая доска',desc:'Чистый холст',icon:'plus',hue:'#64748b',make:()=>[]},
 mood:{name:'Мудборд',desc:'Референсы, палитра, музыка',icon:'image',hue:'#ec4899',make:()=>[
   {type:'heading',x:0,y:0,text:'Мудборд'},{type:'frame',x:0,y:80,w:760,h:520,title:'Референсы — вставьте картинки (Ctrl+V)'},
   {type:'palette',x:800,y:80,title:'Цвета',colors:randomPalette()},{type:'sticky',x:800,y:330,text:'Настроение в трёх словах:\n',c:1},
   {type:'note',x:1030,y:330,w:280,html:'<b>Берём:</b><ul><li><br></li></ul><b>Избегаем:</b><ul><li><br></li></ul>'}]},
 project:{name:'Управление проектом',desc:'Канбан, дедлайн, прогресс, риски',icon:'kanban',hue:'#7c6cff',make:()=>[
   {type:'heading',x:0,y:0,text:'План проекта'},
   {type:'kanban',x:0,y:80,title:'Задачи',cols:[{id:uid(),title:'Надо сделать',tasks:[task('Собрать требования',{due:iso(3)}),task('Сделать прототип',{due:iso(7)})]},{id:uid(),title:'В работе',tasks:[task('Исследование и референсы',{due:iso(1)})]},{id:uid(),title:'Готово',tasks:[task('Идея проекта')]}]},
   {type:'progress',x:700,y:80,title:'Готовность',mode:'all',c:3},{type:'deadline',x:700,y:300,title:'Сдача проекта',date:iso(21),c:6},
   {type:'todo',x:1000,y:80,title:'Риски',c:1,rows:[{id:uid(),text:'Не хватит времени на тесты',done:false}]},
   {type:'note',x:1000,y:300,html:'<b>Цель проекта</b><ul><li>Для кого?</li><li>Что считается успехом?</li></ul>'}]},
 research:{name:'Исследование',desc:'Детективная доска: пины и верёвки',icon:'rope',hue:'#ef4444',make:()=>{const a=uid(),b=uid(),c=uid(),d=uid(),pa=uid(),pb=uid(),pc=uid(),pd=uid();return[
   {type:'heading',x:0,y:0,text:'Исследование'},
   {id:a,type:'note',x:0,y:90,w:280,html:'<b>Гипотеза</b><br>Что мы предполагаем?'},{id:b,type:'sticky',x:420,y:40,text:'Факт 1\nЧто подтверждает?',c:1},
   {id:c,type:'sticky',x:420,y:320,text:'Факт 2\nЧто опровергает?',c:4},{id:d,type:'note',x:780,y:180,w:280,html:'<b>Вывод</b><br>Что из этого следует?'},
   {id:pa,type:'pin',x:140,y:104,on:a,dx:140,dy:14,color:'#ef4444'},{id:pb,type:'pin',x:525,y:54,on:b,dx:105,dy:14,color:'#ef4444'},
   {id:pc,type:'pin',x:525,y:334,on:c,dx:105,dy:14,color:'#ef4444'},{id:pd,type:'pin',x:920,y:194,on:d,dx:140,dy:14,color:'#ef4444'},
   {type:'_conn',from:pa,to:pb,style:'rope',color:'#ef4444'},{type:'_conn',from:pa,to:pc,style:'rope',color:'#ef4444'},
   {type:'_conn',from:pb,to:pd,style:'rope',color:'#ef4444'},{type:'_conn',from:pc,to:pd,style:'rope',color:'#ef4444'}]}},
 mind:{name:'Майнд-карта',desc:'Tab — ветка, Enter — соседняя идея',icon:'spark',hue:'#8b5cf6',make:()=>{const c=uid(),k=[uid(),uid(),uid(),uid()];const t=['Цели','Аудитория','Идеи','Риски'];return[
   {id:c,type:'shape',kind:'mind',c:5,x:0,y:170,w:230,h:74,text:'Главная идея',fs:20},
   ...k.map((id,i)=>({id,type:'shape',kind:'mind',c:[1,2,3,6][i],x:340,y:i*95+40,w:170,h:56,text:t[i]})),...k.map(id=>({type:'_conn',from:c,to:id,style:'arrow'}))]}},
 flow:{name:'Блок-схема',desc:'Процесс, решения, данные',icon:'shapes',hue:'#0ea5e9',make:()=>{const a=uid(),b=uid(),c=uid(),d=uid(),e=uid(),f=uid();return[
   {type:'heading',x:0,y:-90,text:'Процесс'},
   {id:a,type:'shape',kind:'ellipse',c:2,x:0,y:0,w:170,h:80,text:'Старт'},{id:b,type:'shape',kind:'para',c:3,x:250,y:0,w:190,h:80,text:'Получить заявку'},
   {id:c,type:'shape',kind:'diamond',c:1,x:520,y:-20,w:180,h:120,text:'Всё понятно?'},{id:d,type:'shape',kind:'rect',c:3,x:800,y:0,w:180,h:80,text:'Сделать задачу'},
   {id:e,type:'shape',kind:'rect',c:4,x:520,y:190,w:180,h:80,text:'Уточнить детали'},{id:f,type:'shape',kind:'ellipse',c:2,x:1060,y:0,w:170,h:80,text:'Готово'},
   {type:'_conn',from:a,to:b,style:'arrow'},{type:'_conn',from:b,to:c,style:'arrow'},{type:'_conn',from:c,to:d,style:'arrow',label:'Да'},
   {type:'_conn',from:c,to:e,style:'arrow',label:'Нет'},{type:'_conn',from:e,to:b,style:'arrow',bend:{x:0,y:110}},{type:'_conn',from:d,to:f,style:'arrow'}]}},
 brain:{name:'Мозговой штурм',desc:'Вопросы, стикеры, голосование',icon:'bulb',hue:'#f59e0b',make:()=>{const ps=[...PROMPTS].sort(()=>Math.random()-.5).slice(0,3);return[
   {type:'heading',x:0,y:0,text:'Мозговой штурм'},{type:'sticky',x:0,y:80,c:3,text:'Правила: без критики, количество важнее качества, потом голосуем 👍'},
   ...ps.map((p,i)=>({type:'sticky',x:240+i*230,y:80,c:5,text:p})),{type:'timer',x:940,y:80,title:'Штурм',dur:600000},
   {type:'frame',x:0,y:330,w:920,h:360,title:'Идеи'},{type:'frame',x:960,y:330,w:420,h:360,title:'Лучшее (по голосам)'}]}},
 launch:{name:'Запуск / спринт',desc:'Этапы, чек-листы, команда',icon:'clock',hue:'#10b981',make:()=>[
   {type:'heading',x:0,y:0,text:'Спринт'},{type:'deadline',x:0,y:80,title:'Конец спринта',date:iso(14),c:2},
   {type:'todo',x:280,y:80,title:'Подготовка',rows:[{id:uid(),text:'Цели спринта',done:false,due:iso(1)},{id:uid(),text:'Распределить задачи',done:false,due:iso(2)}]},
   {type:'todo',x:610,y:80,title:'Запуск',rows:[{id:uid(),text:'Тестирование',done:false,due:iso(12)},{id:uid(),text:'Релиз',done:false,due:iso(14)}]},
   {type:'progress',x:0,y:330,title:'Общий прогресс',mode:'all',c:3},{type:'sticky',x:940,y:80,text:'Ретро: что прошло хорошо?',c:2},{type:'sticky',x:940,y:330,text:'Ретро: что улучшить?',c:6}]},
};
createBoard=function(title,tplKey){const b={id:uid(),title,titleAt:now(),deleted:false,delAt:0,items:{},rev:0};boards[b.id]=b;
  for(const d of(TEMPLATES[tplKey]?.make()||[])){const it=d.type[0]==='_'?{...d,id:d.id||uid(),at:now()}:mk(d,d.x,d.y);b.items[it.id]=it}touch(b);return b};
function showTemplates(){const l=$('#tplList');l.textContent='';
  for(const[k,t]of Object.entries(TEMPLATES)){const i=h('span',{className:'ti',innerHTML:ic(t.icon,18)});i.style.background=t.hue;
    l.append(h('button',{className:'tpl',onclick:()=>{$('#tpl').close();const b=createBoard(k==='empty'?'Новый проект':t.name,k);openBoard(b.id);if(k==='empty')setTimeout(()=>{titleIn.focus();titleIn.select()},50)}},i,h('b',{},t.name),h('small',{},t.desc)))}
  $('#tpl').showModal()}

/* ================= совместная работа в реальном времени (P2P) ================= */
const RT={id:uid(),peers:new Map(),key:null,topic:null,es:null,on:false,q:new Map(),qt:0,curs:{}};
const liveOn=()=>localStorage.live!=='0';
async function zip(u8){if(!window.CompressionStream)return u8;return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())}
async function unzip(u8){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
async function seal(o){const iv=crypto.getRandomValues(new Uint8Array(12));const z=!!window.CompressionStream;const data=await zip(enc(JSON.stringify(o)));
  return(z?'z':'r')+b64(iv)+'.'+b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},RT.key,data)))}
async function unseal(s){const[a,c]=s.slice(1).split('.');let pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(a)},RT.key,unb64(c)));if(s[0]==='z')pt=await unzip(pt);return JSON.parse(new TextDecoder().decode(pt))}
async function rtKey(retry=0){const r=await gh('realtime.json',{raw:true});
  if(r.ok){const j=await r.json();return crypto.subtle.importKey('raw',unb64(j.key),'AES-GCM',true,['encrypt','decrypt'])}
  if(r.status!==404||retry>1)throw new Error('realtime key '+r.status);
  const k=b64(crypto.getRandomValues(new Uint8Array(32)));const p=await gh('realtime.json',{method:'PUT',body:JSON.stringify({message:'Ключ для совместной работы',content:b64(enc(JSON.stringify({key:k})))})});
  if(!p.ok&&p.status!==422)throw new Error('realtime key save '+p.status);return rtKey(retry+1)}
/* Знакомство участников идёт через ваш же репозиторий: ветка live, у каждого открытого приложения свой зашифрованный файл
   с «привет» и предложениями соединиться. Публичный ntfy.sh больше не принимает сообщения из браузера (403 blocked). */
const LIVE_BR='live';
function ghRepo(path,opt={}){return fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}${path?'/'+path:''}`,
  {cache:'no-store',...opt,headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(opt.headers||{})}})}
async function liveBranch(){if(RT.br)return;const r=await ghRepo('git/ref/heads/'+LIVE_BR);if(r.ok){RT.br=true;return}if(r.status!==404)throw new Error('ветка live: '+r.status);
  const repo=await ghRepo('');if(!repo.ok)throw new Error('репозиторий '+repo.status);const def=(await repo.json()).default_branch||'main';
  const h=await ghRepo('git/ref/heads/'+encodeURIComponent(def));if(!h.ok)throw new Error('ветка '+def+': '+h.status);const sha=(await h.json()).object.sha;
  const c=await ghRepo('git/refs',{method:'POST',body:JSON.stringify({ref:'refs/heads/'+LIVE_BR,sha})});if(!c.ok&&c.status!==422)throw new Error('создать ветку live: '+c.status);RT.br=true}
Object.assign(RT,{out:{},n:0,mySha:null,wt:0,wAt:0,seen:{},fsha:{},etag:null,retry:{},pt:0,lastPoll:0});
const liveFile=()=>`live/${RT.id}.json`;
function liveWrite(force){clearTimeout(RT.wt);RT.wt=setTimeout(()=>liveFlush(),force?150:400)}
async function liveFlush(retry=0){if(!RT.on&&!RT.starting)return;const body={message:'live',branch:LIVE_BR,content:b64(enc(await seal({name:me(),at:Date.now(),out:RT.out})))};if(RT.mySha)body.sha=RT.mySha;
  let r;try{r=await gh(liveFile(),{method:'PUT',body:JSON.stringify(body)})}catch{return}
  if(r.ok){RT.mySha=(await r.json()).content.sha;RT.wAt=Date.now();return}
  if((r.status===409||r.status===422)&&retry<2){const g=await gh(liveFile()+'?ref='+LIVE_BR);RT.mySha=g.ok?(await g.json()).sha:null;return liveFlush(retry+1)}
  rtNote('не удалось записать приветствие: '+r.status)}
/* «привет» = обновить свой файл, не чаще раза в 2 минуты; предложения и ответы — сразу */
const rtPost=async o=>{if(!RT.on)return;if(o.t==='hello'){if(Date.now()-RT.wAt>12e4)liveWrite();return}if(!o.to)return;RT.out[o.to]={t:o.t,sdp:o.sdp,n:++RT.n};liveWrite(true)};
function liveHandle(pid,s){const fresh=Math.abs(Date.now()-(s.at||0))<5*60e3;
  if(fresh){const p=RT.peers.get(pid);if(!p&&RT.id<pid&&!((RT.retry[pid]||0)>Date.now())){RT.retry[pid]=Date.now()+30000;rtConnect(pid,s.name)}}
  const m=s.out?.[RT.id];if(m&&m.n>(RT.seen[pid]||0)){RT.seen[pid]=m.n;
    if(m.t==='offer')rtAnswer({from:pid,name:s.name,sdp:m.sdp});
    else if(m.t==='answer'){const p=RT.peers.get(pid);if(p&&p.pc.signalingState==='have-local-offer')p.pc.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>{})}}}
async function livePoll(){if(!RT.on||RT.polling)return;RT.polling=true;RT.lastPoll=Date.now();try{
    const r=await gh('live?ref='+LIVE_BR,{headers:RT.etag?{'If-None-Match':RT.etag}:{}});if(!r.ok)return;RT.etag=r.headers.get('ETag');
    let gone=0;for(const f of await r.json()){if(!f.name?.endsWith('.json'))continue;const pid=f.name.slice(0,-5);if(pid===RT.id||RT.fsha[pid]===f.sha)continue;
      const g=await gh(`live/${f.name}?ref=${LIVE_BR}`,{raw:true});if(!g.ok)continue;let s;try{s=await unseal(await g.text())}catch{RT.fsha[pid]=f.sha;continue}RT.fsha[pid]=f.sha;
      /* файл закрытой день назад вкладки — убираем, по одному за раз */
      if(Date.now()-(s.at||0)>864e5&&!gone){gone=1;gh(`live/${f.name}`,{method:'DELETE',body:JSON.stringify({message:'live: cleanup',sha:f.sha,branch:LIVE_BR})}).catch(()=>{});continue}
      liveHandle(pid,s)}}catch(e){console.warn('live poll',e)}finally{RT.polling=false}}
/* опрос: каждые 3 с, пока кто-то подключается; раз в 15 с, когда все на связи */
function liveTick(){if(!RT.on)return;if(Date.now()-RT.wAt>12e4)liveWrite();if(document.visibilityState!=='visible'&&!RT.peers.size&&Date.now()-RT.lastPoll<15000)return;
  const pending=[...RT.peers.values()].some(p=>p.pending);if(!pending&&openPeers().length&&Date.now()-RT.lastPoll<15000)return;livePoll();
  if(Date.now()-RT.wAt>12e4)liveWrite()}
async function rtStart(){if(RT.on||RT.starting||!cfg.token||!liveOn()||!window.RTCPeerConnection)return;RT.starting=true;
  try{RT.key=await rtKey();await liveBranch();RT.on=true;await liveFlush();clearInterval(RT.pt);RT.pt=setInterval(liveTick,3000);livePoll();rtNote('знакомство через ветку live в репозитории')}
  catch(e){console.warn('realtime off:',e);rtNote('живая работа недоступна: '+e.message)}RT.starting=false}
function rtStop(){clearInterval(RT.pt);RT.on=false;for(const id of[...RT.peers.keys()])rtDrop(id);RT.fsha={};RT.etag=null;RT.seen={}}
addEventListener('pagehide',()=>{if(!RT.on||!RT.mySha||!cfg.token)return;try{gh(liveFile(),{method:'DELETE',keepalive:true,body:JSON.stringify({message:'live: bye',sha:RT.mySha,branch:LIVE_BR})})}catch{}});
const openPeers=()=>[...RT.peers.values()].filter(p=>p.dc?.readyState==='open');
function rtHello(reply){if(RT.on&&document.visibilityState==='visible')rtPost({t:'hello',name:me(),reply})}
async function rtSignal(data){let m;try{m=JSON.parse(data)}catch{return}if(m.event!=='message')return;let txt=m.message;
  try{if(m.attachment?.url)txt=await(await fetch(m.attachment.url)).text();var s=await unseal(txt)}catch{return}
  if(!s||s.from===RT.id||(s.to&&s.to!==RT.id))return;
  if(s.t==='hello'){const p=RT.peers.get(s.from);if(p&&(p.dc?.readyState==='open'||p.pending))return;if(!s.reply)rtHello(true);if(RT.id<s.from)rtConnect(s.from,s.name)}
  else if(s.t==='offer')rtAnswer(s);
  else if(s.t==='answer'){const p=RT.peers.get(s.from);if(p&&p.pc.signalingState==='have-local-offer')try{await p.pc.setRemoteDescription({type:'answer',sdp:s.sdp})}catch{}}}
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
async function rtConnect(pid,name){rtDrop(pid);const pc=new RTCPeerConnection(ICE);const p={pc,name,pending:true};RT.peers.set(pid,p);rtWire(pid,p,pc.createDataChannel('b',{ordered:true}));
  try{await pc.setLocalDescription(await pc.createOffer());await gathered(pc);rtPost({t:'offer',to:pid,name:me(),sdp:pc.localDescription.sdp})}catch{rtDrop(pid)}
  p.timer=setTimeout(()=>{if(p.dc?.readyState!=='open')rtDrop(pid)},25000)}
async function rtAnswer(s){rtDrop(s.from);const pc=new RTCPeerConnection(ICE);const p={pc,name:s.name,pending:true};RT.peers.set(s.from,p);pc.ondatachannel=e=>rtWire(s.from,p,e.channel);
  try{await pc.setRemoteDescription({type:'offer',sdp:s.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);rtPost({t:'answer',to:s.from,sdp:pc.localDescription.sdp})}catch{rtDrop(s.from)}
  p.timer=setTimeout(()=>{if(p.dc?.readyState!=='open')rtDrop(s.from)},25000)}
function rtWire(pid,p,dc){p.dc=dc;dc.onopen=()=>{p.pending=false;clearTimeout(p.timer);dcSend(dc,{t:'hi',name:me()});for(const b of Object.values(boards))dcSend(dc,{t:'board',board:ser(b)});
    updatePeople();setSync(setSync.last||'ok');toast(`${p.name||'Участник'} на связи — правки видны мгновенно`)};
  dc.onmessage=e=>{try{rtData(pid,p,JSON.parse(e.data))}catch(err){console.warn(err)}};dc.onclose=()=>rtDrop(pid);
  p.pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(p.pc.connectionState))rtDrop(pid)}}
function rtDrop(pid){const p=RT.peers.get(pid);if(!p)return;RT.peers.delete(pid);clearTimeout(p.timer);try{p.dc?.close();p.pc.close()}catch{}RT.curs[pid]?.el.remove();delete RT.curs[pid];updatePeople();setSync(setSync.last||'ok')}
function dcSend(dc,o){const s=JSON.stringify(o);if(dc.readyState==='open'&&s.length<240000)dc.send(s)}
function rtBroadcast(o){for(const p of openPeers())dcSend(p.dc,o)}
function rtQueue(bid,id){if(!RT.peers.size||!bid)return;RT.q.set(bid+'|'+id,[bid,id]);if(!RT.qt)RT.qt=setTimeout(rtFlush,40)}
function rtFlush(){RT.qt=0;const out={};for(const[bid,id]of RT.q.values()){const it=boards[bid]?.items[id];if(it)(out[bid]??=[]).push(it)}RT.q.clear();for(const[b,items]of Object.entries(out))rtBroadcast({t:'items',b,items})}
function rtLive(items){if(!RT.peers.size)return;rtBroadcast({t:'live',b:cur,items:items.map(i=>({id:i.id,x:i.x,y:i.y,w:i.w,h:i.h,pts:i.type==='draw'?i.pts:undefined}))})}
function rtData(pid,p,m){
  if(m.t==='hi'){p.name=m.name;updatePeople()}
  else if(m.t==='board'){const rb=m.board,had=!!boards[rb.id];boards[rb.id]=mergeBoard(boards[rb.id],rb);persist(boards[rb.id]);{const c=mergeCh[rb.id];delete mergeCh[rb.id];if(rb.id===cur&&c&&(c==='all'||c.length))c==='all'?renderBoard(true):refreshItems(c)}if(!had&&!$('#drawer').hidden)renderBoardList()}
  else if(m.t==='items'){const b=boards[m.b];if(!b)return;const ch=[];
    for(const ri of m.items){const li=b.items[ri.id];if(!li||(ri.at||0)>(li.at||0)){if(li){for(const k of Object.keys(li))delete li[k];Object.assign(li,ri)}else b.items[ri.id]=ri;ch.push(ri.id)}}
    if(!ch.length)return;persist(b);if(m.b===cur)refreshItems(ch)}
  else if(m.t==='live'){if(m.b!==cur)return;const b=board();for(const ri of m.items){const li=b.items[ri.id],el=elOf(ri.id);if(!li||!el)continue;
    Object.assign(li,{x:ri.x,y:ri.y,w:ri.w,h:ri.h});if(ri.pts){li.pts=ri.pts;el.replaceChildren(drawSvg(li))}place(el,li);if(typeof cmSnap==='function')cmSnap(li)}drawLinks()}
  else if(m.t==='cur')showCursor(pid,p.name,m);
  else if(m.t==='title'){const b=boards[m.b];if(b&&(m.titleAt||0)>(b.titleAt||0)){b.title=m.title;b.titleAt=m.titleAt;persist(b);if(m.b===cur&&document.activeElement!==titleIn)titleIn.value=m.title}}}
function refreshItems(ids){const b=board();const ae=document.activeElement?.closest?.('.card');let meta_=false;
  for(const id of ids){const it=b.items[id];if(!it)continue;if(it.type?.[0]==='_'){meta_=true;if(it.type==='_conn')delete spring[id];continue}const el=elOf(id);
    if(it.del||!it.type){if(el){leaveRemove(el);meta_=true}continue}if(el&&el===ae){place(el,it);el.dataset.stale=1;continue}
    const n=renderItem(it);if(el)el.replaceWith(n);else{n.classList.add('enter');cardsEl.append(n)}}
  maxZ=Math.max(maxZ,...live(b).map(i=>i.z||1));paintAll();if(selSet.size)buildSel();if(meta_)buildCtx()}
let curT=0;
vp.addEventListener('pointermove',e=>{if(!RT.peers.size||e.pointerType==='touch'||now()-curT<50)return;curT=now();const p=toWorld(e.clientX,e.clientY);rtBroadcast({t:'cur',b:cur,x:Math.round(p.x),y:Math.round(p.y)})});
function showCursor(pid,name,m){let c=RT.curs[pid];if(m.b!==cur){if(c)c.el.style.opacity=0;return}
  if(!c){const col=`hsl(${hashHue((name||'?').toLowerCase())} 70% 55%)`;const el=h('div',{className:'rcur'});
    el.innerHTML=`<div><svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 2l13 6.5-6 1.5-2.5 6z" fill="${col}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span style="background:${col}">${esc(name||'Гость')}</span></div>`;
    $('#curs').append(el);c=RT.curs[pid]={el}}
  c.el.style.opacity=1;c.el.style.transform=`translate(${m.x}px,${m.y}px)`;clearTimeout(c.t);c.t=setTimeout(()=>c.el.style.opacity=0,8000)}
function rtCursorsClear(){for(const c of Object.values(RT.curs))c.el.style.opacity=0}

/* ================= настройки, импорт/экспорт, верхняя панель ================= */
function openSettings(){$('#sCrt').checked=localStorage.crt==='1';$('#sPlate').checked=localStorage.imgPlate==='1';$('#sKinds').checked=localStorage.kinds!=='0';$('#sName').value=me();if($('#sLang'))$('#sLang').value=localStorage.lang==='en'?'en':'ru';$('#sOwner').value=cfg.owner||'';$('#sRepo').value=cfg.repo||'';$('#sToken').value=cfg.token||'';$('#sLive').checked=liveOn();
  {const st=aiStore();aiSetUI(st.prov||'anthropic',st)}$('#setMsg').textContent='';$('#settings').showModal()}
$('#sClose').onclick=()=>$('#settings').close();
let aiDraft=null,aiCur='anthropic';
function aiSetUI(p,st){aiDraft=st;aiCur=p;const P=AI_PROV[p];$('#sAiProv').value=p;$('#sAiHint').textContent=P.hint;$('#sAiKeyRow').hidden=!!P.nokey;$('#sAiUrlRow').hidden=p!=='local';
  $('#sAiKey').value=st.keys[p]||'';$('#sAiKey').placeholder=P.ph||'';$('#sAiUrl').value=st.urls[p]||'';$('#sAiModel').value=st.models[p]||'';$('#sAiModel').placeholder=P.models[0];
  $('#sAiModels').replaceChildren(...P.models.map(m=>h('option',{value:m})))}
function aiGrab(){const p=aiCur,st=aiDraft||aiStore();st.keys[p]=$('#sAiKey').value.trim();st.models[p]=$('#sAiModel').value.trim();if(p==='local')st.urls[p]=$('#sAiUrl').value.trim();return st}
$('#sAiProv').addEventListener('change',e=>aiSetUI(e.target.value,aiGrab()));
function aiSaveUI(){const st=aiGrab();st.prov=$('#sAiProv').value;delete st.key;delete st.model;localStorage.ai=JSON.stringify(st)}
$('#sOff').onclick=()=>{cfg={};localStorage.cfg='{}';rtStop();setSync('off');$('#settings').close();toast('Синхронизация отключена')};
$('#sSave').onclick=async()=>{const name=$('#sName').value.trim();if(name!==me()){localStorage.myName=name;updatePeople();paintMeta()}
  localStorage.crt=$('#sCrt')?.checked?'1':'0';setTheme(localStorage.theme);
  localStorage.imgPlate=$('#sPlate').checked?'1':'0';localStorage.kinds=$('#sKinds').checked?'1':'0';document.body.classList.toggle('nokinds',localStorage.kinds==='0');
  aiSaveUI();
  {const lg=$('#sLang')?.value;if(lg&&!window.DEMO&&lg!==(localStorage.lang==='en'?'en':'ru')){localStorage.lang=lg;location.reload();return}}
  const lv=$('#sLive').checked;localStorage.live=lv?'1':'0';if(!lv)rtStop();
  const c={owner:$('#sOwner').value.trim(),repo:$('#sRepo').value.trim(),token:$('#sToken').value.trim()};const m=$('#setMsg');
  if(!c.owner&&!c.repo&&!c.token){$('#settings').close();toast('Сохранено');return}
  if(!c.owner||!c.repo||!c.token){m.textContent='Для синхронизации заполните владельца, репозиторий и токен';m.style.color='var(--bad)';return}
  if(c.owner===c.token||/\s/.test(c.owner)){m.textContent='Во «Владельце» должен быть логин GitHub (например ivan-petrov), а не имя';m.style.color='var(--bad)';return}
  m.style.color='var(--mut)';m.textContent='Проверяю…';
  try{const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`,{cache:'no-store',headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'}});
    if(!r.ok){let hint='';if(r.status===404){const u=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+c.token}}).then(x=>x.ok?x.json():null).catch(()=>null);
        if(u?.login&&u.login.toLowerCase()!==c.owner.toLowerCase())hint=` Ваш логин по токену — «${u.login}». Его и укажите во «Владельце», если репозиторий ваш.`}
      throw new Error((r.status===401?'Токен не подходит.':r.status===404?'Репозиторий не найден или у токена нет к нему доступа.':'Ошибка '+r.status)+hint)}
    const j=await r.json();if(j.permissions&&!j.permissions.push)throw new Error('У токена нет права записи (Contents: Read and write)');
    if(cfg.owner!==c.owner||cfg.repo!==c.repo){meta.sha={};meta.pushed={};meta.uploaded={};saveMeta();rtStop()}
    cfg=c;localStorage.cfg=JSON.stringify(c);m.style.color='var(--ok)';m.textContent=j.private?'Готово! Репозиторий приватный.':'Готово. Внимание: репозиторий публичный — лучше сделать его приватным.';
    sync();setTimeout(()=>$('#settings').close(),j.private?900:3500)}
  catch(e){m.style.color='var(--bad)';m.textContent=e.message}};
$('#exportBtn').onclick=async()=>{const images={};for(const k of await idb.keys('images'))images[k]=await blobToDataURL(await idb.get('images',k));
  const data=JSON.stringify({app:'boards',v:3,boards:Object.values(boards).map(ser),images});
  h('a',{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:`boards-backup-${new Date().toISOString().slice(0,10)}.json`}).click()};
$('#importBtn').onclick=()=>$('#importPick').click();
$('#importPick').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text());closeDrawer();
  if(d.records||d.tldrawFileFormatVersion)return importTldraw(d,f.name.replace(/\.(tldr|json)$/i,''));
  for(const[k,u]of Object.entries(d.images||{}))await idb.put('images',k,await(await fetch(u)).blob());
  for(const rb of d.boards||[]){boards[rb.id]=mergeBoard(boards[rb.id],rb);touch(boards[rb.id])}renderBoardList();renderBoard(true);toast('Импортировано')}catch(err){console.error(err);toast('Ошибка импорта: файл не похож на резервную копию или tldraw')}};
$('#tplX').onclick=()=>$('#tpl').close();
$('#newBoard').onclick=()=>{closeDrawer();showTemplates()};
$('#openSet').onclick=()=>{closeDrawer();openSettings()};
$('#menuBtn').onclick=openDrawer;$('#scrim').onclick=closeDrawer;
$('#backBtn').innerHTML=ic('back');$('#treeBtn').innerHTML=ic('tree');$('#treeBtn').onclick=()=>wins.tree?closeWin('tree'):openWin('tree','Структура досок',renderTree);
$('#inviteBtn').onclick=()=>{$('#settings').close();inviteFlow()};
$('#subsBtn').onclick=()=>{localStorage.hideSubs=localStorage.hideSubs==='1'?'0':'1';renderBoardList()};$('#backBtn').onclick=()=>{const id=navStack.pop();if(id&&boards[id])openBoard(id);$('#backBtn').hidden=!navStack.length};
$('#searchBtn').onclick=openSearch;$('#tasksBtn').onclick=()=>wins.tasks?closeWin('tasks'):openWin('tasks','Задачи',renderTasks);
$('#actBtn').onclick=()=>wins.activity?closeWin('activity'):openWin('activity','Активность',renderActivity);
$('#themeBtn').onclick=()=>{const t=THEMES[(THEMES.indexOf(document.documentElement.dataset.theme)+1)%3];setTheme(t);toast('Тема: '+THN[t])};
sEl.onclick=()=>cfg.token?sync():openSettings();
$('#q').addEventListener('input',runSearch);
$('#q').addEventListener('keydown',e=>{const rs=$('#qres')._res||[],els=$('#qres').children;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();els[qSel]?.classList.remove('on');qSel=clamp(qSel+(e.key==='ArrowDown'?1:-1),0,Math.min(rs.length,40)-1);els[qSel]?.classList.add('on');els[qSel]?.scrollIntoView({block:'nearest'})}
  if(e.key==='Enter'&&rs[qSel])goRes(rs[qSel])});
titleIn.addEventListener('input',e=>{const b=board();if(!b)return;b.title=e.target.value;b.titleAt=now();touch(b);rtBroadcast({t:'title',b:b.id,title:b.title,titleAt:b.titleAt})});
titleIn.addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('#zi').onclick=()=>zoomAt(vp.clientWidth/2,vp.clientHeight/2,1.3);$('#zo').onclick=()=>zoomAt(vp.clientWidth/2,vp.clientHeight/2,1/1.3);
$('#zl').onclick=()=>zoomAt(vp.clientWidth/2,vp.clientHeight/2,1/view.s);$('#zf').onclick=()=>fitView(true,true);
for(const[k,i]of[['#menuBtn','menu'],['#searchBtn','search'],['#tasksBtn','check'],['#actBtn','activity'],['#zi','plus'],['#zo','minus'],['#zf','fit']])$(k).innerHTML=ic(i,k[1]==='z'?16:18);
sEl.insertAdjacentHTML('afterbegin',ic('sync'));

/* ================= клавиатура ================= */
document.addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey,dlg=document.querySelector('dialog[open]');
  if(mod&&e.code==='KeyK'){e.preventDefault();openSearch();return}
  if(e.key==='Escape'){if(op){cancelOp();return}if(document.querySelector('.pop')){closePops();return}if(dlg)return;
    if(isEditing()){document.activeElement.blur();return}if(tool!=='select'){setTool('select');return}const w=Object.keys(wins).pop();if(w&&!selSet.size){closeWin(w);return}setSel([]);return}
  if(isEditing()||dlg)return;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat){spaceDown=true;document.body.classList.add('space')}return}
  if(mod&&e.code==='KeyZ'){e.preventDefault();e.shiftKey?redo():undo();return}
  if(mod&&e.code==='KeyY'){e.preventDefault();redo();return}
  if(mod&&e.code==='KeyD'){e.preventDefault();dupSel();return}
  if(mod&&e.code==='KeyA'){e.preventDefault();setSel(live(board()).map(i=>i.id));return}
  if(mod&&e.code==='KeyG'){e.preventDefault();groupSel();return}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deleteSel();return}
  if(e.key.startsWith('Arrow')&&selSet.size){e.preventDefault();const s=e.shiftKey?10:1;nudge(e.key==='ArrowLeft'?-s:e.key==='ArrowRight'?s:0,e.key==='ArrowUp'?-s:e.key==='ArrowDown'?s:0);return}
  if(e.key==='Enter'&&selSet.size===1){const el=elOf([...selSet][0]);const f=el?.querySelector('.txt,.rt,.ttl');if(f){e.preventDefault();f.focus();if(f.isContentEditable)placeEnd(f)}return}
  if(mod||e.altKey)return;
  if(!e.shiftKey&&['Digit1','Digit2','Digit3','Digit0'].includes(e.code)&&selSet.size){setPrio(selItems(),{Digit1:'must',Digit2:'should',Digit3:'nope',Digit0:null}[e.code]);return}
  const T={KeyV:'select',KeyH:'hand',KeyP:'pen',KeyA:'arrow',KeyI:'pin',KeyR:'rope'}[e.code];if(T){setTool(T);return}
  if(e.code==='KeyN')addOfType('sticky');else if(e.code==='KeyT')addOfType('text');else if(e.code==='KeyD'){const b=[...dock.children].find(x=>x.dataset.tip?.startsWith('Фигуры'));if(b)diagramMenu(b)}else if(e.code==='KeyF')addOfType('frame');
  else if(e.key==='='||e.key==='+')zoomAt(vp.clientWidth/2,vp.clientHeight/2,1.3);else if(e.key==='-')zoomAt(vp.clientWidth/2,vp.clientHeight/2,1/1.3);
  else if(e.shiftKey&&e.code==='Digit1')fitView(true,true);else if(e.shiftKey&&e.code==='Digit2'&&selSet.size){const r=bounds(selItems());const W=vp.clientWidth,H=vp.clientHeight,s=clamp(Math.min((W-120)/r.w,(H-260)/r.h),.2,2);animateTo({s,x:W/2-(r.x+r.w/2)*s,y:H/2-(r.y+r.h/2)*s})}});
document.addEventListener('keyup',e=>{if(e.code==='Space'){spaceDown=false;document.body.classList.remove('space')}});
addEventListener('blur',()=>{spaceDown=false;document.body.classList.remove('space')});
addEventListener('resize',()=>updateSelUI());


/* ================= музыка с эквалайзером ================= */
const EQB=[60,230,910,3600,14000],EQL=['60','230','910','3.6к','14к'];
const EQP={'Ровно':[0,0,0,0,0],'Бас':[8,5,0,-1,-2],'Вокал':[-2,-1,4,3,1],'Рок':[5,2,-2,3,5],'Электроника':[6,3,-1,2,5],'Акустика':[2,1,2,3,2],'Ночью тихо':[-3,-1,1,0,-4]};
const players={};let actx=null;
function player(it){let p=players[it.id];if(p)return p;const a=new Audio();a.preload='metadata';p=players[it.id]={a};
  for(const ev of['play','pause','timeupdate','loadedmetadata','ended'])a.addEventListener(ev,()=>{p.ui?.();if(ev==='play')vizKick()});
  imgURL(it.img).then(u=>{if(u)a.src=u;else toast('Файл трека ещё не загружен на это устройство')});a.volume=it.vol??.9;return p}
function graph(it,p){actx??=new(window.AudioContext||window.webkitAudioContext)();if(p.f)return;const src=actx.createMediaElementSource(p.a);
  p.f=EQB.map((fr,i)=>{const b=actx.createBiquadFilter();b.type=i===0?'lowshelf':i===4?'highshelf':'peaking';b.frequency.value=fr;b.Q.value=1.1;b.gain.value=(it.eq||[])[i]||0;return b});
  p.an=actx.createAnalyser();p.an.fftSize=256;p.an.smoothingTimeConstant=.8;let n=src;for(const b of p.f){n.connect(b);n=b}n.connect(p.an);p.an.connect(actx.destination)}
const fmtS=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
function fillAudio(it,el,bd){const p=player(it);const cv=h('canvas',{className:'viz',width:640,height:128});
  const pp=h('button',{className:'pp',title:'Играть / пауза'});const seek=h('input',{type:'range',className:'live',min:0,max:1000,value:0,title:'Перемотка'});const tm=h('span',{className:'atime'},'0:00');
  const vol=h('input',{type:'range',className:'live',min:0,max:100,value:Math.round((it.vol??.9)*100),style:'max-width:64px;flex:none',title:'Громкость',oninput:e=>p.a.volume=e.target.value/100,onchange:e=>edit(it,{vol:e.target.value/100})});
  p.ui=()=>{pp.innerHTML=ic(p.a.paused?'play':'pause',18);tm.textContent=fmtS(p.a.currentTime)+' / '+fmtS(p.a.duration);if(!seek._d&&p.a.duration)seek.value=p.a.currentTime/p.a.duration*1000};
  pp.onclick=async e=>{e.stopPropagation();graph(it,p);if(actx.state==='suspended')await actx.resume();
    if(p.a.paused){for(const o of Object.values(players))if(o!==p)o.a.pause();p.a.play().catch(()=>toast('Не удалось воспроизвести файл'))}else p.a.pause()};
  seek.oninput=()=>{seek._d=1;if(p.a.duration)p.a.currentTime=seek.value/1000*p.a.duration};seek.onchange=()=>seek._d=0;
  const setG=(i,v)=>{graph(it,p);p.f[i].gain.setTargetAtTime(v,actx.currentTime,.06)};
  const sl=EQB.map((_,i)=>h('input',{type:'range',className:'live',min:-12,max:12,step:1,value:(it.eq||[])[i]||0,title:EQL[i]+' Гц',oninput:e=>{const v=+e.target.value;(it.eq??=[0,0,0,0,0])[i]=v;setG(i,v)},onchange:()=>edit(it,{eq:it.eq})}));
  const eq=h('div',{className:'eqp'},h('div',{className:'eqb'},...sl.map((s,i)=>h('label',{},s,EQL[i]))),
    h('div',{className:'filters',style:'margin:8px 0 0'},...Object.entries(EQP).map(([n,v])=>h('button',{className:'chip',onclick:e=>{e.stopPropagation();edit(it,{eq:[...v]});v.forEach((g,i)=>{setG(i,g);sl[i].value=g})}},n))));
  eq.hidden=!!it.eqOff;const eqb=h('button',{className:'chip'+(it.eqOff?'':' on'),onclick:e=>{e.stopPropagation();edit(it,{eqOff:!it.eqOff});eq.hidden=!!it.eqOff;eqb.classList.toggle('on',!it.eqOff)}},'Эквалайзер');
  bd.append(ttlInput(it,'Трек'),cv,h('div',{className:'actl'},pp,seek,tm),h('div',{className:'eqv'},h('span',{innerHTML:ic('music',14)}),'Громкость',vol,h('span',{className:'sp'}),eqb),eq);
  p.ui();setTimeout(vizKick,30)}
let vizR=0;function vizKick(){if(!vizR)vizR=requestAnimationFrame(vizFrame)}
function vizFrame(){vizR=0;let any=false;const t=performance.now();
  for(const[id,p]of Object.entries(players)){const cv=elOf(id)?.querySelector('canvas.viz');if(!cv)continue;const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);
    let d=null;if(p.an&&!p.a.paused){d=new Uint8Array(p.an.frequencyBinCount);p.an.getByteFrequencyData(d);any=true}const n=44;
    for(let i=0;i<n;i++){const v=d?d[Math.floor(i*d.length*.7/n)]/255:.05+.035*Math.sin(i/2.5+t/700);const bh=Math.max(4,v*H*.94),bw=W/n*.6,x=i*W/n+(W/n-bw)/2;
      const gr=g.createLinearGradient(0,H,0,H-bh);gr.addColorStop(0,'#7c6cff');gr.addColorStop(1,'#ec4899');g.fillStyle=gr;g.beginPath();if(g.roundRect)g.roundRect(x,H-bh,bw,bh,4);else g.rect(x,H-bh,bw,bh);g.fill()}}
  if(any)vizR=requestAnimationFrame(vizFrame)}
async function addAudioFile(f,x,y){if(f.size>30e6)return toast('Файл больше 30 МБ — выберите трек поменьше');
  const ext=(f.name.match(/\.(mp3|m4a|ogg|wav|flac|aac)$/i)?.[1]||(f.type.split('/')[1]||'mp3')).toLowerCase().replace('mpeg','mp3');
  const hash=hex(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())).slice(0,32)+'.'+ext;await idb.put('images',hash,new Blob([f],{type:mimeOf(hash)}));
  if(x==null)[x,y]=spotNear(340);return addItem({type:'audio',img:hash,title:f.name.replace(/\.[^.]+$/,''),noFocus:true},x,y)}
function pickAudio(){const i=h('input',{type:'file',accept:'audio/*,.mp3,.m4a,.ogg,.wav,.flac'});i.onchange=()=>[...i.files].forEach(f=>addAudioFile(f));i.click()}

/* ================= сортировка по важности ================= */
const zonesOf=B=>live(B).filter(f=>f.type==='frame'&&(f.prio||f.inbox));
function makeZones(){const[x,y]=freeSpot();return[['inbox','Разобрать',3],['must','Необходимо',2],['should','Менее важно',1],['nope','Не нужно',0]]
  .map(([p,t,c],i)=>addItem({type:'frame',title:t,c,...(p==='inbox'?{inbox:true}:{prio:p}),w:400,h:560,noFocus:true,noSelect:true},x+i*440,y))}
function arrangeZones(){const B=board();batch(()=>{const fresh=!zonesOf(B).length;const zs=fresh?makeZones():zonesOf(B);
  const set=new Set();for(const z of zs)for(const k of frameKids(z))if(isSortable(k))set.add(k);for(const s of selItems())if(isSortable(s))set.add(s);for(const c of live(B))if(isSortable(c)&&c.prio)set.add(c);
  const cards=[...set];
  if(cards.length){const old=new Map(cards.map(c=>[c.id,elOf(c.id)?.getBoundingClientRect()]));snap([...cards.map(c=>c.id),...zs.map(z=>z.id)],true);
    for(const z of zs){const key=z.inbox?'inbox':z.prio;let cy=z.y+70,mw=0;for(const c of cards.filter(c=>(c.prio||'inbox')===key).sort((a,b)=>a.y-b.y||a.x-b.x)){c.x=z.x+20;c.y=Math.round(cy);const r=itemBox(c);cy+=r.h+16;mw=Math.max(mw,r.w);place(elOf(c.id),c);stamp(c)}
      z.w=Math.max(400,mw+40);z.h=Math.max(300,cy-z.y+20);place(elOf(z.id),z);stamp(z)}
    const sz=[...zs].sort((a,b)=>a.x-b.x);for(let i=1;i<sz.length;i++){const nx=sz[i-1].x+sz[i-1].w+40,z=sz[i];if(z.x<nx){const dx=nx-z.x,key=z.inbox?'inbox':z.prio;z.x=nx;place(elOf(z.id),z);for(const c of cards)if((c.prio||'inbox')===key){c.x+=dx;place(elOf(c.id),c)}}}
    touch(B);for(const c of cards)flip(elOf(c.id),old.get(c.id))}
  drawLinks();zoneCounts();setSel([]);
  const r=bounds(zs),W=vp.clientWidth,H=vp.clientHeight,s=clamp(Math.min((W-80)/r.w,(H-220)/r.h),.15,1);animateTo({s,x:W/2-(r.x+r.w/2)*s,y:Math.max(90,(H-r.h*s)/2)-r.y*s});
  toast(cards.length?'Разложено карточек: '+cards.length+' · перетаскивайте между зонами':fresh?'Зоны готовы — перетаскивайте в них карточки или жмите 1, 2, 3 на выделенных':'Выделите карточки или отметьте важность клавишами 1, 2, 3')})}
function toggleNope(){const on=!document.body.classList.contains('hide-nope');document.body.classList.toggle('hide-nope',on);localStorage.hideNope=on?'1':'0';toast(on?'Карточки «Не нужно» скрыты':'Карточки «Не нужно» снова видны')}
document.body.classList.toggle('nokinds',localStorage.kinds==='0');document.body.classList.toggle('hide-nope',localStorage.hideNope==='1');


/* ================= шрифты и форматирование текста ================= */
const FONTS={sys:{l:'Обычный',css:''},draw:{l:'Рукописный',css:'"Shantell Sans","Segoe Print","Comic Sans MS",cursive',g:'Shantell+Sans:ital,wght@0,300..800;1,300..800'},
  serif:{l:'С засечками',css:'"PT Serif",Georgia,"Times New Roman",serif',g:'PT+Serif:ital,wght@0,400;0,700;1,400;1,700'},mono:{l:'Моноширинный',css:'"JetBrains Mono","Cascadia Code",Consolas,monospace',g:'JetBrains+Mono:ital,wght@0,400;0,700;1,400'},
  round:{l:'Округлый',css:'Nunito,"Segoe UI",sans-serif',g:'Nunito:ital,wght@0,400;0,800;1,400;1,800'},accent:{l:'Акцентный',css:'Unbounded,"Segoe UI",sans-serif',g:'Unbounded:wght@400;800'},
  cond:{l:'Узкий',css:'Oswald,"Arial Narrow",sans-serif',g:'Oswald:wght@400;600'},hand:{l:'Каллиграфия',css:'"Marck Script","Segoe Script",cursive',g:'Marck+Script'}};
const fontsLoaded=new Set();
function ensureFont(k){const f=FONTS[k];if(!f?.g||fontsLoaded.has(k))return;fontsLoaded.add(k);document.head.append(h('link',{rel:'stylesheet',href:`https://fonts.googleapis.com/css2?family=${f.g}&display=swap`}))}
function applyText(t,it){const s=t.style;if(it.ff&&FONTS[it.ff]){ensureFont(it.ff);s.fontFamily=FONTS[it.ff].css}if(it.fs)s.fontSize=it.fs+'px';if(it.fw)s.fontWeight='750';if(it.fi)s.fontStyle='italic';
  const dec=[it.fu&&'underline',it.fst&&'line-through'].filter(Boolean).join(' ');if(dec)s.textDecoration=dec;if(it.ta)s.textAlign=it.ta;if(it.tc&&it.tc!=='auto')s.color=it.tc;if(it.lh)s.lineHeight=it.lh;if(it.nw)s.whiteSpace='pre'}
const TXT_T=new Set(['note','sticky','heading','shape']);
function textPop(a,its){closePops();const r=a.getBoundingClientRect();const card=elOf(its[0].id);
  const sel=()=>{const s=getSelection();return its[0].type==='note'&&s&&!s.isCollapsed&&card?.contains(s.anchorNode)?s:null};
  const apply=f=>{snap(its.map(x=>x.id),true);for(const x of its){f(x);for(const k of Object.keys(x))if(x[k]===undefined)delete x[k];stamp(x);const el=elOf(x.id);const t=el?.querySelector('.txt');if(t){t.removeAttribute('style');applyText(t,x)}if(x.type==='shape'){refreshShape(el,x);const bd=el.querySelector('.bd');if(bd)bd.style.alignItems={top:'flex-start',bottom:'flex-end'}[x.va]||''}}
    touch(board());updateSelUI();drawLinks();render()};
  const inline=(cmd,val)=>{document.execCommand('styleWithCSS',false,true);document.execCommand(cmd,false,val);const t=card.querySelector('.txt');edit(its[0],{html:t.innerHTML})};
  const B=(icon,title,on,fn)=>h('button',{className:'cb'+(on?' on':''),title,innerHTML:ic(icon,16),onmousedown:e=>e.preventDefault(),onclick:fn});
  const chip=(label,on,fn)=>h('button',{className:'chip'+(on?' on':''),onmousedown:e=>e.preventDefault(),onclick:fn},label);
  const p=h('div',{className:'pop glass tpop'});
  function render(){p.textContent='';const it=its[0];const fs=it.fs||(it.type==='sticky'?17:it.type==='heading'?34:15);
    p.append(h('div',{className:'phd'},'Шрифт'),h('div',{className:'fonts'},...Object.entries(FONTS).map(([k,f])=>{ensureFont(k);const b=h('button',{className:'fbtn'+((it.ff||'sys')===k?' on':''),onmousedown:e=>e.preventDefault(),onclick:()=>apply(x=>x.ff=k==='sys'?undefined:k)},f.l);if(f.css)b.style.fontFamily=f.css;return b})),
      h('div',{className:'phd'},'Размер'),h('div',{className:'tline'},B('minus','Меньше',0,()=>apply(x=>x.fs=Math.max(8,(x.fs||fs)-2))),h('span',{className:'fsv'},fs+' px'),B('plus','Больше',0,()=>apply(x=>x.fs=Math.min(240,(x.fs||fs)+2))),
        ...[12,16,22,30,44,64,96].map(v=>chip(v,fs===v,()=>apply(x=>x.fs=v)))),
      h('div',{className:'phd'},'Стиль и выравнивание'),h('div',{className:'tline'},
        B('bold','Жирный',it.fw,()=>sel()?inline('bold'):apply(x=>x.fw=x.fw?undefined:1)),B('italic','Курсив',it.fi,()=>sel()?inline('italic'):apply(x=>x.fi=x.fi?undefined:1)),
        B('underline','Подчёркнутый',it.fu,()=>sel()?inline('underline'):apply(x=>x.fu=x.fu?undefined:1)),B('strike','Зачёркнутый',it.fst,()=>sel()?inline('strikeThrough'):apply(x=>x.fst=x.fst?undefined:1)),h('span',{className:'vs'}),
        ...[['al','left','По левому краю'],['ac','center','По центру'],['ar','right','По правому краю'],['aj','justify','По ширине']].map(([i,v,t])=>B(i,t,(it.ta||(it.type==='shape'?'center':'left'))===v,()=>apply(x=>x.ta=v)))),
      h('div',{className:'tline'},h('span',{className:'muted tl'},'Цвет'),...INKS.map(c=>{const b=h('button',{className:'sw2'+((it.tc||'auto')===c?' on':''),title:c==='auto'?'Как у темы':c,onmousedown:e=>e.preventDefault(),
        onclick:()=>sel()?inline('foreColor',c==='auto'?getComputedStyle(card).color:c):apply(x=>x.tc=c==='auto'?undefined:c)});b.style.background=c==='auto'?'var(--tx)':c;return b}),
        h('label',{className:'sw2 cp',title:'Любой цвет',onmousedown:e=>e.stopPropagation()},h('input',{type:'color',className:'cpick',onchange:e=>sel()?inline('foreColor',e.target.value):apply(x=>x.tc=e.target.value)}))),
      h('div',{className:'tline'},h('span',{className:'muted tl'},'Строки'),...[[1.1,'Плотно'],[undefined,'Обычно'],[1.6,'Свободно']].map(([v,l])=>chip(l,it.lh===v,()=>apply(x=>x.lh=v)))));
    if(it.type==='shape')p.append(h('div',{className:'tline'},h('span',{className:'muted tl'},'Высота'),...[['top','Сверху'],[undefined,'По центру'],['bottom','Снизу']].map(([v,l])=>chip(l,it.va===v,()=>apply(x=>x.va=v)))));
    if(it.type==='note')p.append(h('div',{className:'muted',style:'padding:6px 4px 0;line-height:1.35'},sel()?'Жирный, курсив, подчёркивание и цвет применятся к выделенному фрагменту':'Выделите часть текста — и стиль применится только к ней'))}
  render();document.body.append(p);posPop(p,r.left-140,r.bottom+8)}

/* ================= обрезка картинок ================= */
function startCrop(it){const el=elOf(it.id);if(!el||el.classList.contains('cropping'))return;closePops();const bd=el.querySelector('.bd');let c={...(it.crop||{x:0,y:0,w:1,h:1})};
  el.classList.add('cropping');const box=h('div',{className:'imw'});box.style.aspectRatio=String(1/(it.ar||1));
  const im=h('img',{className:'im',draggable:false,alt:''});(it.src?Promise.resolve(it.src):imgURL(it.img)).then(u=>{if(u)im.src=u});
  const cb=h('div',{className:'cropbox'},...['nw','ne','se','sw','n','e','s','w'].map(d=>{const x=h('div',{className:'crh'});x.dataset.d=d;return x}));box.append(im,cb);
  const pos=()=>Object.assign(cb.style,{left:c.x*100+'%',top:c.y*100+'%',width:c.w*100+'%',height:c.h*100+'%'});pos();
  const finish=ok=>{el.classList.remove('cropping');if(ok){const full=c.w>.995&&c.h>.995,oc=it.crop||{x:0,y:0,w:1,h:1},ow=it.w;
      edit(it,()=>{if(full)delete it.crop;else it.crop={x:+c.x.toFixed(4),y:+c.y.toFixed(4),w:+c.w.toFixed(4),h:+c.h.toFixed(4)};it.w=Math.max(40,Math.round(ow*(c.w/oc.w)))})}
    rerenderCard(it.id);buildSel()};
  const bar=h('div',{className:'cropbar'},h('button',{className:'btn sm',onclick:e=>{e.stopPropagation();c={x:0,y:0,w:1,h:1};pos()}},'Сбросить'),
    h('button',{className:'btn sm',onclick:e=>{e.stopPropagation();finish(false)}},'Отмена'),h('button',{className:'btn pri sm',onclick:e=>{e.stopPropagation();finish(true)}},'Готово'));
  bd.replaceChildren(box,bar);
  cb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const d=e.target.dataset.d||'move',R=box.getBoundingClientRect(),s={...c},sx=e.clientX,sy=e.clientY;
    beginOp(e.pointerId,ev=>{const dx=(ev.clientX-sx)/R.width,dy=(ev.clientY-sy)/R.height;let{x,y,w,h:hh}=s;
      if(d==='move'){x=clamp(s.x+dx,0,1-s.w);y=clamp(s.y+dy,0,1-s.h)}
      else{if(d.includes('w')){x=clamp(s.x+dx,0,s.x+s.w-.04);w=s.x+s.w-x}if(d.includes('e'))w=clamp(s.w+dx,.04,1-s.x);if(d.includes('n')){y=clamp(s.y+dy,0,s.y+s.h-.04);hh=s.y+s.h-y}if(d.includes('s'))hh=clamp(s.h+dy,.04,1-s.y)}
      c={x,y,w,h:hh};pos()},()=>{},()=>{})});
  toast('Тяните рамку и её углы · «Готово» — сохранить')}

/* лупа удалена: старые карточки-лупы просто не показываются */
function fillLens(it,el){el.replaceChildren()}function updateLens(){}function lensTick(){}

/* ================= кнопки-ссылки ================= */
function fillButton(it,el){const col=COLORS[it.c]||'#7c6cff';const tgt=it.link?linkLabel(it.link):'Выберите, куда ведёт';
  const b=h('div',{className:'bt',style:`--bc:${col}`,title:'Нажмите — перейти · тяните — переместить · правый клик — изменить'},h('span',{className:'btx'},it.text||(it.link?linkLabel(it.link).replace(/^→ /,''):'Кнопка')),h('span',{innerHTML:ic(it.link?.startsWith('board:')?'right':'ext',16)}));
  const t=h('div',{className:'btx2'});applyText(t,it);b.firstChild.style.cssText=t.style.cssText;el.append(b,h('div',{className:'bsub'},tgt))}
function addButton(at){const x=at?.x,y=at?.y;const it=addItem({type:'button',text:'',noFocus:true},x,y);setTimeout(()=>{const el=elOf(it.id);if(el)linkPop(el,[it])},60)}

/* ================= поворот, замок, выравнивание ================= */
function alignSel(mode){const its=selItems().filter(i=>!i.locked&&i.type!=='pin');if(its.length<2)return;const bs=its.map(i=>({i,r:itemBox(i)})),R=bounds(its);
  const old=new Map(its.map(i=>[i.id,elOf(i.id)?.getBoundingClientRect()]));snap(its.map(i=>i.id),true);
  if(mode==='dh'||mode==='dv'){const k=mode==='dh'?'x':'y',s=mode==='dh'?'w':'h';bs.sort((a,b)=>a.r[k]-b.r[k]);const gap=(R[s]-bs.reduce((a,b)=>a+b.r[s],0))/(bs.length-1);let p=R[k];for(const b of bs){b.i[k]=Math.round(p+(b.i[k]-b.r[k]));p+=b.r[s]+gap}}
  else for(const{i,r}of bs){if(mode==='l')i.x+=R.x-r.x;if(mode==='c')i.x+=Math.round(R.x+R.w/2-(r.x+r.w/2));if(mode==='r')i.x+=R.x+R.w-(r.x+r.w);if(mode==='t')i.y+=R.y-r.y;if(mode==='m')i.y+=Math.round(R.y+R.h/2-(r.y+r.h/2));if(mode==='b')i.y+=R.y+R.h-(r.y+r.h)}
  for(const i of its){place(elOf(i.id),i);stamp(i);flip(elOf(i.id),old.get(i.id))}touch(board());drawLinks();updateSelUI();lensTick()}
function alignMenu(a){const r=a.getBoundingClientRect();menu(r.left,r.bottom+6,[{head:'Выровнять'},{icon:'al',label:'По левому краю',fn:()=>alignSel('l')},{icon:'ac',label:'По центру (горизонтально)',fn:()=>alignSel('c')},
  {icon:'ar',label:'По правому краю',fn:()=>alignSel('r')},{icon:'alignv',label:'По верхнему краю',fn:()=>alignSel('t')},{icon:'alignv',label:'По середине (вертикально)',fn:()=>alignSel('m')},{icon:'alignv',label:'По нижнему краю',fn:()=>alignSel('b')},
  {head:'Распределить'},{icon:'aj',label:'Равные промежутки по горизонтали',fn:()=>alignSel('dh')},{icon:'aj',label:'Равные промежутки по вертикали',fn:()=>alignSel('dv')}])}

/* ================= дерево досок: родители и поддоски ================= */
function isAnc(a,b){let x=boards[b],g=0;while(x&&g++<60){if(x.id===a)return true;x=boards[x.parent]}return false}
function setParent(child,parent){const c=boards[child];if(!c||child===parent||(parent&&isAnc(child,parent)))return false;if(parent)c.parent=parent;else delete c.parent;c.parentAt=now();touch(c);return true}
function adopt(child,parent){const c=boards[child];if(!c||c.parent||child===parent||isAnc(child,parent)||chain(parent)[0]?.id===child)return;if(setParent(child,parent)){toast(`«${c.title}» теперь поддоска «${boards[parent]?.title}»`);renderCrumbs()}}
function adoptFromLinks(b){for(const it of live(b)){const l=it.link||(it.type==='link'?it.url:'');if(l?.startsWith('board:'))adopt(l.slice(6).split('#')[0],b.id)}}
function chain(id){const out=[];let b=boards[id],g=0;while(b&&g++<30){out.unshift(b);const p=b.parent&&boards[b.parent];b=p&&!p.deleted?p:null}return out}
const kidsOf=id=>Object.values(boards).filter(b=>!b.deleted&&b.parent===id).sort(bOrder);
function renderCrumbs(){const c=$('#crumbs');if(!c)return;c.textContent='';const ch=chain(cur);
  for(const b of ch.slice(0,-1))c.append(h('button',{className:'crumb',title:'Перейти к родительской доске',onclick:()=>{navStack.push(cur);openBoard(b.id);$('#backBtn').hidden=false}},b.title||'Без названия'),h('span',{className:'csep'},'›'))}
function renderTree(body){const root=chain(cur)[0];if(!root)return;const showAll=renderTree.all;
  const row=(b,d)=>{const k=kidsOf(b.id),p=boardProgress(b);const r=h('div',{className:'trow tree'+(b.id===cur?' on':''),style:`padding-left:${8+d*20}px`},
    h('span',{innerHTML:ic(k.length?'tree':'menu',15),className:'muted'}),h('div',{className:'tx',onclick:()=>{if(b.id!==cur){navStack.push(cur);openBoard(b.id);$('#backBtn').hidden=false}}},
      h('div',{},b.title||'Без названия'),h('small',{},(k.length?k.length+' '+plural(k.length,'поддоска','поддоски','поддосок')+' · ':'')+(p?Math.round(p.p*100)+'% задач':live(b).length+' карточек'))),
    ibtn('plus','Создать поддоску',()=>{const n=createBoard('Новая поддоска','empty');setParent(n.id,b.id);navStack.push(cur);openBoard(n.id);$('#backBtn').hidden=false;setTimeout(()=>{titleIn.focus();titleIn.select()},60)}));
    body.append(r);for(const c of k)row(c,d+1)};
  body.append(h('div',{className:'filters'},h('button',{className:'chip'+(showAll?'':' on'),onclick:()=>{renderTree.all=false;renderWin('tree',true)}},'Эта ветка'),h('button',{className:'chip'+(showAll?' on':''),onclick:()=>{renderTree.all=true;renderWin('tree',true)}},'Все доски')));
  if(showAll){for(const b of Object.values(boards).filter(b=>!b.deleted&&(!b.parent||!boards[b.parent]||boards[b.parent].deleted)).sort(bOrder))row(b,0)}else row(root,0);
  body.append(h('div',{className:'muted',style:'padding:10px 4px 0;line-height:1.4'},'Ссылка или кнопка на доску без родителя делает её поддоской текущей. Родителя можно сменить в списке проектов (☰ → ⋯).'))}
function boardMenu(x,y,b){menu(x,y,[{icon:'edit',label:'Переименовать',fn:()=>{const t=prompt('Название доски:',b.title);if(t?.trim()){b.title=t.trim();b.titleAt=now();touch(b);renderBoardList();if(b.id===cur){titleIn.value=b.title}renderCrumbs()}}},
  {icon:'tree',label:'Сделать поддоской…',sub:'Выбрать родительскую доску',fn:()=>{const opts=Object.values(boards).filter(o=>!o.deleted&&o.id!==b.id&&!isAnc(b.id,o.id));
    menu(x,y,[{head:'Родитель для «'+b.title+'»'},...opts.map(o=>({icon:'menu',label:o.title||'Без названия',fn:()=>{setParent(b.id,o.id);renderBoardList();renderCrumbs()}}))])}},
  ...(b.parent?[{icon:'back',label:'Сделать главной (без родителя)',fn:()=>{setParent(b.id,null);renderBoardList();renderCrumbs()}}]:[]),
  {icon:'plus',label:'Создать поддоску',fn:()=>{const n=createBoard('Новая поддоска','empty');setParent(n.id,b.id);openBoard(n.id);setTimeout(()=>{titleIn.focus();titleIn.select()},60)}},'-',
  {icon:'trash',label:'Удалить доску',danger:true,fn:()=>{if(!confirm(`Удалить доску «${b.title}»? Поддоски станут главными.`))return;b.deleted=true;b.delAt=now();touch(b);
    if(b.id===cur){const n=Object.values(boards).find(o=>!o.deleted);openBoard(n?n.id:createBoard('Новый проект').id)}renderBoardList()}}])}


/* ================= перетаскивание досок в списке ================= */
const bOrder=(a,b)=>(a.order??1e9)-(b.order??1e9)||(a.title||'').localeCompare(b.title||'');
let blistSuppress=false;
function placeBoard(id,tgt,mode){const t=boards[tgt],par=t.parent&&boards[t.parent]&&!boards[t.parent].deleted?t.parent:null;
  const sib=Object.values(boards).filter(b=>!b.deleted&&b.id!==id&&((b.parent&&boards[b.parent]&&!boards[b.parent].deleted?b.parent:null)===par)).sort(bOrder);
  sib.splice(sib.indexOf(t)+(mode==='after'?1:0),0,boards[id]);
  if(boards[id].parent!==par&&!setParent(id,par))return;sib.forEach((b,i)=>{if(b.order!==i*10){b.order=i*10;b.parentAt=now();touch(b)}})}
$('#blist').addEventListener('pointerdown',e=>{const row=e.target.closest('.bi');if(!row||e.button!==0||e.target.closest('button'))return;const id=row.dataset.bid;if(!id)return;
  const sx=e.clientX,sy=e.clientY,touchP=e.pointerType==='touch';let ready=!touchP,drag=false,ghost=null,mode=null,tgt=null;const dr=$('#drawer');
  const lt=touchP?setTimeout(()=>{ready=true;navigator.vibrate?.(15);row.classList.add('lifted');$('#blist').style.touchAction='none'},380):0;
  const clear=()=>{for(const x of document.querySelectorAll('.bi.drop-inside,.bi.drop-before,.bi.drop-after'))x.classList.remove('drop-inside','drop-before','drop-after');$('#rootDrop').classList.remove('on')};
  const end=()=>{clearTimeout(lt);ghost?.remove();row.classList.remove('dragsrc','lifted');dr.classList.remove('dnd');clear();$('#blist').style.touchAction=''};
  beginOp(e.pointerId,ev=>{if(!ready){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){clearTimeout(lt);end();endOp()}return}
    if(!drag){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6)return;drag=true;row.classList.add('dragsrc');dr.classList.add('dnd');ghost=h('div',{className:'bghost glass'},boards[id]?.title||'Доска');document.body.append(ghost)}
    ghost.style.left=ev.clientX+14+'px';ghost.style.top=ev.clientY+10+'px';clear();
    const el=document.elementFromPoint(ev.clientX,ev.clientY),r2=el?.closest('.bi');mode=null;tgt=null;
    if(r2&&r2.dataset.bid&&r2.dataset.bid!==id&&!isAnc(id,r2.dataset.bid)){const rr=r2.getBoundingClientRect(),f=(ev.clientY-rr.top)/rr.height;mode=f<.25?'before':f>.75?'after':'inside';tgt=r2.dataset.bid;r2.classList.add('drop-'+mode)}
    else if(el?.closest('#rootDrop')){mode='root';$('#rootDrop').classList.add('on')}
    else if(el?.closest('#scrim')||!el?.closest('#drawer'))mode='canvas';
    const lb=$('#blist').getBoundingClientRect();if(ev.clientY<lb.top+30)$('#blist').scrollTop-=10;else if(ev.clientY>lb.bottom-30)$('#blist').scrollTop+=10;
    ghost.dataset.hint={inside:'↳ сделать поддоской «'+(boards[tgt]?.title||'')+'»',before:'↑ поставить выше',after:'↓ поставить ниже',root:'⇱ сделать главной доской',canvas:'Отпустите — кнопка-ссылка на эту доску'}[mode]||''},
  ev=>{const m=mode,t=tgt;end();if(!drag)return;blistSuppress=true;setTimeout(()=>blistSuppress=false,50);
    if(m==='inside'){if(setParent(id,t)){const col=new Set(JSON.parse(localStorage.collapsed||'[]'));col.delete(t);localStorage.collapsed=JSON.stringify([...col]);localStorage.hideSubs='0';toast(`«${boards[id].title}» — теперь поддоска «${boards[t].title}»`)}}
    else if(m==='before'||m==='after')placeBoard(id,t,m);
    else if(m==='root'){setParent(id,null);toast(`«${boards[id].title}» — теперь главная доска`)}
    else if(m==='canvas'&&id!==cur){closeDrawer();const p=toWorld(ev.clientX,ev.clientY);batch(()=>addItem({type:'button',text:boards[id].title,link:'board:'+id,noFocus:true},p.x-110,p.y-26));adopt(id,cur)}
    renderBoardList();renderCrumbs();if(wins.tree)renderWin('tree',true)},end)});

/* ================= мини-карта ================= */
const mmBox=$('#minimap'),mmCv=mmBox.querySelector('canvas');let mmR=0;
const mmOn=()=>localStorage.minimap!=='0'&&innerWidth>700;
function scheduleMinimap(){if(!mmR)mmR=requestAnimationFrame(drawMinimap)}
function mmGeom(){const b=board();const its=b?live(b):[];const W=vp.clientWidth,H=vp.clientHeight;const v={x:-view.x/view.s,y:-view.y/view.s,w:W/view.s,h:H/view.s};
  let r=its.length?bounds(its):{x:v.x,y:v.y,w:v.w,h:v.h};const x0=Math.min(r.x,v.x),y0=Math.min(r.y,v.y),x1=Math.max(r.x+r.w,v.x+v.w),y1=Math.max(r.y+r.h,v.y+v.h);
  const CW=mmCv.width,CH=mmCv.height,pad=8,k=Math.min((CW-2*pad)/(x1-x0||1),(CH-2*pad)/(y1-y0||1));return{its,v,k,ox:pad-x0*k+((CW-2*pad)-(x1-x0)*k)/2,oy:pad-y0*k+((CH-2*pad)-(y1-y0)*k)/2}}
function drawMinimap(){mmR=0;mmBox.hidden=!mmOn()||!board();if(mmBox.hidden)return;const g=mmCv.getContext('2d'),{its,v,k,ox,oy}=mmGeom();g.clearRect(0,0,mmCv.width,mmCv.height);
  const tx=getComputedStyle(document.body).color;
  for(const it of its){const r=itemBox(it);const x=ox+r.x*k,y=oy+r.y*k,w=Math.max(2,r.w*k),hh=Math.max(2,r.h*k);
    if(it.type==='frame'){g.strokeStyle=COLORS[it.c]||'#8b90a0';g.globalAlpha=.7;g.lineWidth=1;g.strokeRect(x,y,w,hh)}
    else{g.fillStyle=it.type==='sticky'?(COLORS[it.c]||'#fbbf24'):it.type==='image'?'#94a3b8':it.type==='draw'?(it.color&&it.color!=='auto'?it.color:tx):(COLORS[it.c]||tx);g.globalAlpha=it.type==='draw'?.5:.55;g.fillRect(x,y,w,hh)}}
  g.globalAlpha=1;const ac=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#7c6cff';g.strokeStyle=ac;g.lineWidth=2;g.fillStyle=ac+'22';g.fillRect(ox+v.x*k,oy+v.y*k,v.w*k,v.h*k);g.strokeRect(ox+v.x*k,oy+v.y*k,v.w*k,v.h*k)}
mmCv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const go=ev=>{const R=mmCv.getBoundingClientRect(),{k,ox,oy}=mmGeom();const wx=((ev.clientX-R.left)*mmCv.width/R.width-ox)/k,wy=((ev.clientY-R.top)*mmCv.height/R.height-oy)/k;
    tv=null;view.x=vp.clientWidth/2-wx*view.s;view.y=vp.clientHeight/2-wy*view.s;applyView()};go(e);beginOp(e.pointerId,go,()=>{},()=>{})});
$('#mmBtn').onclick=()=>{localStorage.minimap=mmOn()?'0':'1';scheduleMinimap();if(!mmOn())mmBox.hidden=true};
addEventListener('resize',scheduleMinimap);

/* ================= показ разделов как слайдов ================= */
let pres=null;
function startPresent(){const fr=live(board()).filter(i=>i.type==='frame').sort((a,b)=>Math.round(a.y/300)-Math.round(b.y/300)||a.x-b.x);
  if(!fr.length)return toast('Создайте разделы (F) — каждый станет слайдом');setSel([]);closePops();document.body.classList.add('presenting');pres={fr,i:0};
  const hud=h('div',{id:'phud',className:'glass'},ibtn('left','Назад (←)',()=>presGo(-1)),h('span',{id:'pnum'}),ibtn('right','Дальше (→, пробел)',()=>presGo(1)),h('span',{className:'vs'}),ibtn('x','Выйти (Esc)',stopPresent));document.body.append(hud);presGo(0)}
function presGo(d){if(!pres)return;pres.i=clamp(pres.i+d,0,pres.fr.length-1);const f=pres.fr[pres.i];const W=innerWidth,H=innerHeight,s=clamp(Math.min((W-60)/f.w,(H-110)/(f.h||400)),.1,3);
  animateTo({s,x:W/2-(f.x+f.w/2)*s,y:(H-50)/2-(f.y+(f.h||400)/2)*s});$('#pnum').textContent=`${pres.i+1} / ${pres.fr.length} · ${f.title||'Раздел'}`}
function stopPresent(){document.body.classList.remove('presenting');$('#phud')?.remove();pres=null}
document.addEventListener('keydown',e=>{if(!pres)return;if(['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();presGo(1)}
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();presGo(-1)}else if(e.key==='Escape'){e.stopImmediatePropagation();stopPresent()}},true);

/* ================= приглашение друга ================= */
const appURL=()=>location.origin+location.pathname;
function inviteText(){if(!cfg.owner||!cfg.repo)return null;return`Привет! Присоединяйся к моим доскам в Partitura.
1) Прими приглашение от GitHub (придёт на почту или на github.com/notifications).
2) Создай токен: https://github.com/settings/tokens/new?scopes=repo&description=%D0%94%D0%BE%D1%81%D0%BA%D0%B8 — срок на твой выбор, галочка «repo» уже стоит, нажми «Generate token» и скопируй его.
3) Открой ${appURL()}?join=${encodeURIComponent(cfg.owner+'/'+cfg.repo)} — вставь токен и своё имя.`}
function inviteFlow(){if(!cfg.owner)return toast('Сначала настройте синхронизацию с GitHub');const t=inviteText();
  openWin('invite','Пригласить друга',body=>{body.append(
    h('div',{className:'sec'},'Шаг 1 — дать доступ к хранилищу'),h('div',{className:'muted',style:'line-height:1.45'},'Откройте настройки доступа репозитория, нажмите «Add people» и введите логин или почту друга на GitHub (если аккаунта нет — пусть создаст на github.com, это бесплатно).'),
    h('div',{className:'filters',style:'margin-top:8px'},h('button',{className:'btn pri sm',onclick:()=>window.open(`https://github.com/${cfg.owner}/${cfg.repo}/settings/access`,'_blank','noopener')},'Открыть доступы репозитория ↗')),
    h('div',{className:'sec'},'Шаг 2 — отправить приглашение'),h('div',{className:'muted',style:'line-height:1.45'},'Скопируйте текст и отправьте другу в мессенджер — в нём ссылка, по которой у него сразу заполнятся настройки.'),
    h('textarea',{className:'ta',rows:7,readOnly:true,value:t,style:'margin-top:8px;font-size:12.5px'}),
    h('div',{className:'filters',style:'margin-top:8px'},h('button',{className:'btn pri sm',onclick:()=>{navigator.clipboard?.writeText(t);toast('Приглашение скопировано')}},'Скопировать приглашение'),
      navigator.share?h('button',{className:'btn sm',onclick:()=>navigator.share({title:'Доски',text:t}).catch(()=>{})},'Поделиться…'):null),
    h('div',{className:'muted',style:'margin-top:10px;line-height:1.45'},'Когда друг подключится, вы увидите его курсор и правки в реальном времени, а его имя — в шапке доски.'))})}
(()=>{const j=new URLSearchParams(location.search).get('join');if(!j)return;history.replaceState(null,'',location.pathname);const[o,r]=j.split('/');
  setTimeout(()=>{openSettings();if(!cfg.token){$('#sOwner').value=o||'';$('#sRepo').value=r||''}const m=$('#setMsg');m.style.color='var(--acc)';
    m.innerHTML=`Вас пригласили в доски <b>${esc(o)}/${esc(r)}</b>. Вставьте свой токен (<a href="https://github.com/settings/tokens/new?scopes=repo&description=%D0%94%D0%BE%D1%81%D0%BA%D0%B8" target="_blank" rel="noopener" style="color:var(--acc)">создать</a>) и имя, затем «Сохранить».`},400)})();


/* ================= тема «Терминал», бренд, ASCII ================= */
const THEMES=['term','dark','light'],THN={term:'Терминал',dark:'Тёмная',light:'Светлая'};
if(localStorage.themeV!=='2'){localStorage.theme='term';localStorage.themeV='2'}
setTheme=function(t){if(!THEMES.includes(t))t='term';document.documentElement.dataset.theme=t;localStorage.theme=t;const nx=THEMES[(THEMES.indexOf(t)+1)%3];
  $('#themeBtn').innerHTML=ic(nx==='light'?'sun':nx==='dark'?'moon':'term');$('#themeBtn').title=`Тема: ${THN[t]} → ${THN[nx]}`;
  document.querySelector('meta[name=theme-color]').content={term:'#040804',dark:'#0d0e12',light:'#f2f3f7'}[t];if(t==='term')ensureFont('mono');
  document.body.classList.toggle('crt',t==='term'&&localStorage.crt==='1');drawLinks();if(typeof scheduleMinimap==='function')scheduleMinimap()};
ICONS.term=P('m4 17 6-6-6-6|M12 19h8');
const LOGO_SVG=(s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="3" width="20" height="18" rx="2.5"/><path d="M5 8h14M5 11h14M5 14h14M5 17h14" opacity=".28"/><path d="m6.5 9.5 3 2.5-3 2.5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 15.5h5" stroke-width="2.4" stroke-linecap="round"/></svg>`;
(()=>{const b=h('div',{id:'brand',title:'Partitura'});b.innerHTML=LOGO_SVG()+'<span>partitura<i class="cur"></i></span>';$('#menuBtn').after(b)})();
const FONT6={P:['██████╗ ','██╔══██╗','██████╔╝','██╔═══╝ ','██║     ','╚═╝     '],A:[' █████╗ ','██╔══██╗','███████║','██╔══██║','██║  ██║','╚═╝  ╚═╝'],
  R:['██████╗ ','██╔══██╗','██████╔╝','██╔══██╗','██║  ██║','╚═╝  ╚═╝'],T:['████████╗','╚══██╔══╝','   ██║   ','   ██║   ','   ██║   ','   ╚═╝   '],
  I:['██╗','██║','██║','██║','██║','╚═╝'],U:['██╗   ██╗','██║   ██║','██║   ██║','██║   ██║','╚██████╔╝',' ╚═════╝ ']};
const banner=w=>[0,1,2,3,4,5].map(r=>[...w].map(c=>FONT6[c][r]).join('')).join('\n');
function asciiBox(lines){const w=Math.max(...lines.map(l=>l.length));return['┌'+'─'.repeat(w+2)+'┐',...lines.map(l=>'│ '+l.padEnd(w)+' │'),'└'+'─'.repeat(w+2)+'┘'].join('\n')}
function bootScreen(){if(sessionStorage.booted||localStorage.theme!=='term')return;sessionStorage.booted=1;
  const nB=Object.values(boards).filter(b=>!b.deleted).length,nI=Object.values(boards).reduce((a,b)=>a+live(b).length,0);
  const lines=[['ok',`[  OK  ] монтирую ~/boards ............. ${nB} ${plural(nB,'доска','доски','досок')}, ${nI} ${plural(nI,'карточка','карточки','карточек')}`],
    ['ok',`[  OK  ] синхронизация ................ ${cfg.owner?'github://'+cfg.owner+'/'+cfg.repo:'локально (не настроена)'}`],
    ['ok',`[  OK  ] p2p-канал .................... ${cfg.token&&localStorage.live!=='0'?'слушаю пиров':'выключен'}`],
    ['ok','[  OK  ] шрифты, палитры, вдохновение . загружено'],['ok',`[  OK  ] оператор ..................... ${me()||'гость'}`],
    ['dim','partitura v2026.11 :: нажмите любую клавишу']];
  const el=h('div',{id:'boot'});el.append(h('pre',{},banner('PARTITURA')),h('div',{className:'sub'},'ДОСКИ · ИДЕИ · КОМАНДА'));const log=h('div',{className:'log'});el.append(log);document.body.append(el);
  let i=0,done=false;const close=()=>{if(done)return;done=true;el.classList.add('hide');setTimeout(()=>el.remove(),500);removeEventListener('keydown',close,true)};
  const step=()=>{if(done)return;if(i<lines.length){const[c,t]=lines[i++];log.append(h('div',{className:c},t));setTimeout(step,i===lines.length?450:130)}else setTimeout(close,650)};
  setTimeout(step,250);el.addEventListener('click',close);addEventListener('keydown',close,true)}
function emptyHint(){let e=$('#emptyHint');const b=board();const show=b&&!live(b).length;if(!show){e?.remove();return}if(e)return;
  e=h('pre',{id:'emptyHint'});e.innerHTML=esc(asciiBox(['> доска пуста_','','[N] стикер   [T] текст   [F] раздел','[D] фигуры и диаграммы   [I] пин','двойной клик — добавить что угодно','Ctrl+V — картинка, ссылка, видео','колесо — зум, зажатое колесо — камера'])).replace('пуста_','пуста<i class="cur"></i>');document.body.append(e)}


/* ================= арт: остался только точечный ================= */
const isAscii=()=>false;function applyAsc(){}
function asciiMenu(){const img=selItems().find(i=>i.type==='image');openDot({src:img?{type:'img',img:img.img,src:img.src,crop:img.crop}:{type:'emoji',v:'🌸'},origin:img})}

/* ================= точечный арт (dot-matrix), как в референсах ================= */
const DOT_PAL={moon:{l:'Лунный',a:'#f2f2f2',b:'#5b5bf0'},clouds:{l:'Облака',a:'#f4f4ff',b:'#2b2f7a'},pink:{l:'Неон-розовый',a:'#ffb3ec',b:'#ff4fc4',glow:1},
  phosphor:{l:'Фосфор',a:'#d8ff8a',b:'#7fd13b',glow:1},amber:{l:'Янтарь',a:'#ffb347',b:'#ff6a00',glow:1},atari:{l:'Atari',a:'#ffd21f',b:'#e8262b'},
  ice:{l:'Лёд',a:'#d9f6ff',b:'#3fb8ff',glow:1},mono:{l:'Белый',a:'#ffffff',b:'#9a9a9a'},ink:{l:'Чёрный',a:'#111111',b:'#555555'},orig:{l:'Цвета оригинала',a:null,b:null}};
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]].map(r=>r.map(v=>(v+.5)/16));
const DOT_DEF={cols:96,cell:7,shape:'square',mode:'dither',pal:'moon',duo:true,glow:false,bg:'none',contrast:1.25,invert:false};
function dotSource(src){return new Promise(async res=>{const c=document.createElement('canvas'),g=c.getContext('2d');
  if(src.type==='text'){const fs=120,font=`900 ${fs}px "Segoe UI","Arial Black",Arial,sans-serif`;g.font=font;const lines=String(src.v).toUpperCase().split('\n');
    c.width=Math.ceil(Math.max(...lines.map(l=>g.measureText(l).width)))+20;c.height=Math.ceil(lines.length*fs*1.05)+20;g.font=font;g.textBaseline='top';g.fillStyle='#fff';lines.forEach((l,i)=>g.fillText(l,10,10+i*fs*1.05));return res(c)}
  if(src.type==='emoji'){c.width=c.height=320;g.font='262px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(src.v,160,172);return res(c)}
  const u=src.src||await imgURL(src.img);if(!u)return res(null);const im=new Image();im.crossOrigin='anonymous';im.src=u;try{await im.decode()}catch{return res(null)}
  const cr=src.crop||{x:0,y:0,w:1,h:1};const sw=im.naturalWidth*cr.w,sh=im.naturalHeight*cr.h,k=Math.min(1,900/Math.max(sw,sh));c.width=Math.round(sw*k);c.height=Math.round(sh*k);
  g.drawImage(im,im.naturalWidth*cr.x,im.naturalHeight*cr.y,sw,sh,0,0,c.width,c.height);res(c)})}
function dotRender(srcC,o){o={...DOT_DEF,...o};const P=DOT_PAL[o.pal]||DOT_PAL.moon;const cols=o.cols,rows=Math.max(1,Math.round(cols*srcC.height/srcC.width));
  const sm=document.createElement('canvas');sm.width=cols;sm.height=rows;const sg=sm.getContext('2d');sg.imageSmoothingQuality='high';sg.drawImage(srcC,0,0,cols,rows);const d=sg.getImageData(0,0,cols,rows).data;
  const isTxt=o.isText;const L=new Float32Array(cols*rows),A=new Float32Array(cols*rows);let lo=1,hi=0;
  for(let i=0;i<cols*rows;i++){const a=d[i*4+3]/255;A[i]=a;const l=isTxt?a:(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255;L[i]=l;if(a>.1){lo=Math.min(lo,l);hi=Math.max(hi,l)}}
  const C=o.cell,out=document.createElement('canvas');out.width=cols*C;out.height=rows*C;const g=out.getContext('2d');
  if(o.bg==='dark'){g.fillStyle='#070707';g.fillRect(0,0,out.width,out.height)}
  const lay=document.createElement('canvas');lay.width=out.width;lay.height=out.height;const lg=lay.getContext('2d');
  const dot=(x,y,s,col)=>{lg.fillStyle=col;const px=x*C+(C-s)/2,py=y*C+(C-s)/2;if(o.shape==='round'){lg.beginPath();lg.arc(x*C+C/2,y*C+C/2,s/2,0,7);lg.fill()}else lg.fillRect(px,py,s,s)};
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=y*cols+x;if(A[i]<.1){if(o.bg==='dark'&&o.grid)dot(x,y,C*.28,'rgba(255,255,255,.07)');continue}
    let v=(L[i]-lo)/((hi-lo)||1);v=clamp((v-.5)*o.contrast+.5,0,1);if(o.invert)v=1-v;v*=A[i];
    const col=o.pal==='orig'?`rgb(${d[i*4]},${d[i*4+1]},${d[i*4+2]})`:(o.duo&&v<.4?P.b:P.a);
    if(o.mode==='halftone'){const s=C*.95*Math.sqrt(v);if(s>.6)dot(x,y,s,col)}
    else if(o.mode==='threshold'){if(v>.5)dot(x,y,C*.62,col)}
    else{if(v>BAYER[y%4][x%4])dot(x,y,C*.62,col);else if(o.bg==='dark'&&o.grid)dot(x,y,C*.28,'rgba(255,255,255,.07)')}}
  if(o.glow||P.glow&&o.glow!==false){g.save();g.filter=`blur(${Math.max(2,C*.9)}px)`;g.globalAlpha=.85;g.drawImage(lay,0,0);g.restore();g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(lay,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1}
  g.drawImage(lay,0,0);return out}
async function dotToItem(canvas,meta,x,y,replace){const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const st=await storeImage(new File([blob],'dot.png',{type:'image/png'}));
  if(replace){edit(replace,()=>{replace.img=st.img;replace.ar=st.ar;delete replace.src;delete replace.crop;replace.dot=meta});rerenderCard(replace.id);return replace}
  return addItem({type:'image',img:st.img,ar:st.ar,w:Math.min(560,Math.round(canvas.width/1.6)),bare:true,cap:'',dot:meta,noFocus:true},x,y)}
function openDot(init={}){openWin('dot','Точечный арт',renderDot,{props:{_st:{src:init.src||null,o:{...DOT_DEF,...(init.o||{})},target:init.target||null,origin:init.origin||null}}})}
function renderDot(body,w){const st=w._st;const o=st.o;const prev=h('canvas',{className:'dotprev'});let tm=0;
  const redraw=async()=>{if(!st.src){prev.width=prev.height=1;return}const sc=await dotSource(st.src);if(!sc)return toast('Не удалось прочитать источник');const c=dotRender(sc,{...o,isText:st.src.type==='text'});
    prev.width=c.width;prev.height=c.height;prev.getContext('2d').drawImage(c,0,0);w._last=c};
  const upd=(k,v)=>{o[k]=v;clearTimeout(tm);tm=setTimeout(()=>{renderWin('dot',true)},40)};
  const chip=(lab,on,fn)=>h('button',{className:'chip'+(on?' on':''),onclick:fn},lab);
  const sel=selItems().find(i=>i.type==='image');
  body.append(h('div',{className:'sec'},'Источник'),h('div',{className:'filters'},
    chip('Выделенная картинка',st.src?.type==='img',()=>{if(!sel)return toast('Выделите картинку на доске');st.src={type:'img',img:sel.img,src:sel.src,crop:sel.crop};st.origin=sel;o.isText=false;renderWin('dot',true)}),
    chip('Текст',st.src?.type==='text',()=>{const t=prompt('Текст (лучше коротко и заглавными):',st.src?.type==='text'?st.src.v:'PARTITURA');if(t){st.src={type:'text',v:t};if(o.cols>80)o.cols=Math.min(160,Math.max(60,t.length*14));renderWin('dot',true)}}),
    chip('Эмодзи…',st.src?.type==='emoji',()=>{const e=prompt('Эмодзи:',st.src?.type==='emoji'?st.src.v:'🌸');if(e?.trim()){st.src={type:'emoji',v:e.trim()};renderWin('dot',true)}})),
    h('div',{className:'filters'},...['🌸','🌹','☁️','👁️','🌙','🪐','🚀','🐱','🦋','💀','🌵','🔥','🌊','⚡'].map(e=>chip(e,st.src?.v===e,()=>{st.src={type:'emoji',v:e};renderWin('dot',true)}))));
  body.append(h('div',{className:'dotwrap'},st.src?prev:h('div',{className:'empty'},'Выберите картинку, текст или эмодзи')));
  body.append(h('div',{className:'sec'},'Палитра'),h('div',{className:'filters'},...Object.entries(DOT_PAL).map(([k,p])=>{const b=chip(p.l,o.pal===k,()=>upd('pal',k));if(p.a)b.style.boxShadow=`inset 3px 0 0 ${p.a}, inset 6px 0 0 ${p.b}`;return b})),
    h('div',{className:'sec'},'Стиль'),h('div',{className:'filters'},chip('Дизеринг',o.mode==='dither',()=>upd('mode','dither')),chip('Полутон',o.mode==='halftone',()=>upd('mode','halftone')),chip('Силуэт',o.mode==='threshold',()=>upd('mode','threshold')),
      h('span',{className:'vs'}),chip('Квадраты',o.shape==='square',()=>upd('shape','square')),chip('Круги',o.shape==='round',()=>upd('shape','round'))),
    h('div',{className:'filters'},chip('Два тона',o.duo,()=>upd('duo',!o.duo)),chip('Свечение',o.glow||(DOT_PAL[o.pal]?.glow&&o.glow!==false),()=>upd('glow',!(o.glow||(DOT_PAL[o.pal]?.glow&&o.glow!==false)))),chip('Инверсия',o.invert,()=>upd('invert',!o.invert)),
      chip('Тёмный фон',o.bg==='dark',()=>upd('bg',o.bg==='dark'?'none':'dark')),chip('Фоновые точки',!!o.grid,()=>{o.bg='dark';upd('grid',!o.grid)})),
    h('div',{className:'tline'},h('span',{className:'muted tl'},'Детали'),h('input',{type:'range',min:30,max:180,value:o.cols,style:'flex:1',onchange:e=>upd('cols',+e.target.value)}),h('span',{className:'muted'},o.cols)),
    h('div',{className:'tline'},h('span',{className:'muted tl'},'Контраст'),h('input',{type:'range',min:60,max:250,value:o.contrast*100,style:'flex:1',onchange:e=>upd('contrast',e.target.value/100)})),
    h('div',{className:'tline'},h('span',{className:'muted tl'},'Точка'),...[[4,'S'],[7,'M'],[10,'L'],[14,'XL']].map(([v,l])=>chip(l,o.cell===v,()=>upd('cell',v)))),
    h('div',{className:'row',style:'display:flex;gap:6px;justify-content:flex-end;margin-top:10px'},
      st.target?h('button',{className:'btn',onclick:async()=>{if(!w._last)return;await dotToItem(w._last,{src:st.src.type==='img'?{type:'img',img:st.src.img,src:st.src.src,crop:st.src.crop}:st.src,o:{...o}},0,0,board().items[st.target]);toast('Обновлено')}},'Обновить картинку'):null,
      h('button',{className:'btn pri',onclick:async()=>{if(!w._last)return;const org=st.origin&&board().items[st.origin.id];const el=org&&elOf(org.id);
        const x=org?org.x+(el?.offsetWidth||org.w)+40:undefined,y=org?.y;const it=await dotToItem(w._last,{src:st.src.type==='img'?{type:'img',img:st.src.img,src:st.src.src,crop:st.src.crop}:st.src,o:{...o}},x,y);if(it){st.target=it.id;renderWin('dot',true)}}},'На доску')));
  redraw()}

/* ================= HUD: акценты, часы, быстрый точечный арт ================= */
ICONS.dots=P('ccx="5" cy="5" r="1.6"|ccx="12" cy="5" r="1.6"|ccx="19" cy="5" r="1.6"|ccx="5" cy="12" r="1.6"|ccx="12" cy="12" r="1.6"|ccx="19" cy="12" r="1.6"|ccx="5" cy="19" r="1.6"|ccx="12" cy="19" r="1.6"|ccx="19" cy="19" r="1.6"');
const HUD_ACC={amber:['#ff8a1f','#ffd166','Янтарь'],phosphor:['#8dff5a','#e6ff9e','Фосфор'],signal:['#ff3b3b','#ffd21f','Сигнал'],ice:['#5ad1ff','#c9f3ff','Лёд'],pink:['#ff6ad5','#ffc2ef','Неон']};
function applyHud(){const a=HUD_ACC[localStorage.hudAcc]||HUD_ACC.amber;const r=document.documentElement.style;r.setProperty('--hud',a[0]);r.setProperty('--hud2',a[1])}
applyHud();THN.term='HUD';
(()=>{const ck=h('span',{id:'hudclock'});$('#brand').after(ck);const sid=Math.random().toString(16).slice(2,6).toUpperCase();
  const tick=()=>{const d=new Date();ck.textContent=`SESSION ${sid} // ${d.toLocaleTimeString('ru',{hour12:false})}`};tick();setInterval(tick,1000)})();
(()=>{return;const host=$('#sCrt').closest('label');const box=h('div',{},h('label',{},'Цвет интерфейса в теме HUD'),h('div',{className:'hudsw'},...Object.entries(HUD_ACC).map(([k,[c,c2,l]])=>{
  const b=h('button',{type:'button',className:(localStorage.hudAcc||'amber')===k?'on':'',onclick:()=>{localStorage.hudAcc=k;applyHud();box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawLinks()}},h('i',{style:`background:linear-gradient(135deg,${c} 50%,${c2} 50%)`}),l);return b})));host.after(box)})();
async function addDotQuick(src,o={},x,y){const sc=await dotSource(src);if(!sc)return toast('Не удалось прочитать источник');const opt={...DOT_DEF,...o,isText:src.type==='text'};
  const c=dotRender(sc,opt);if(x==null)[x,y]=spotNear(Math.min(560,c.width/1.6));const it=await dotToItem(c,{src,o:opt},x,y);if(it)setSel([it.id]);return it}
function startRotate(e,it){e.preventDefault();e.stopPropagation();if(it.locked)return;const el=elOf(it.id);const r=itemBox(it),c={x:r.x+r.w/2,y:r.y+r.h/2};
  const p0=toWorld(e.clientX,e.clientY),a0=Math.atan2(p0.y-c.y,p0.x-c.x),r0=it.rot||0;let moved=false;const tip=h('div',{className:'rottip'});document.body.append(tip);
  const fin=()=>{tip.remove();document.body.classList.remove('dragging')};
  beginOp(e.pointerId,ev=>{const p=toWorld(ev.clientX,ev.clientY);let a=r0+Math.atan2(p.y-c.y,p.x-c.x)-a0;a=Math.atan2(Math.sin(a),Math.cos(a));
    if(!moved){moved=true;snap([it.id],true);document.body.classList.add('dragging')}
    if(ev.shiftKey)a=Math.round(a/(Math.PI/12))*(Math.PI/12);else{const q=Math.round(a/(Math.PI/2))*(Math.PI/2);if(Math.abs(a-q)<.06)a=q}
    if(Math.abs(a)<1e-3)delete it.rot;else it.rot=+a.toFixed(4);place(el,it);updateSelUI();drawLinks();lensTick();
    tip.textContent=Math.round((a*180/Math.PI+360)%360)+'°'+(ev.shiftKey?' · шаг 15°':'');tip.style.left=ev.clientX+16+'px';tip.style.top=ev.clientY+18+'px'},
  ()=>{fin();if(moved){stamp(it);touch(board())}},fin)}


/* ================= 90s Japan × cyberpunk: кана, звуки, терминал, анимации ================= */
const JP={'Задачи':'タスク','Активность':'活動記録','Обсуждение':'議論','Вдохновение':'霊感','ИИ-помощник':'人工知能','Структура досок':'構造図','Точечный арт':'ドット絵','Пригласить друга':'招待',
  'Терминал':'端末','Проекты':'プロジェクト','Настройки':'設定','Новый проект':'新規','Добавить':'追加','Палитры':'パレット','Точечный арт':'ドット絵','ASCII-арт':'アスキー','Выровнять':'整列','Распределить':'分配',
  'Сортировка':'分類','Диаграммы':'図表','Майнд-карта':'マインドマップ','Планирование':'計画','Галерея — точечные картинки':'ギャラリー','Стиль':'様式','Источник':'入力','Палитра':'色彩','Шрифт':'書体',
  'Размер':'寸法','Стиль и выравнивание':'整形','Градиент':'グラデ','Анимация':'動画','Сплошной цвет':'単色','Важность':'重要度','Рамки, разделители, схемы':'枠','Блок-схема · Tab в фигуре — следующий шаг':'流れ図'};
const jpOn=()=>localStorage.jp!=='0';
const KANA='アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ0123456789';
function kanaRain(cv,{speed=1,alpha=.85,fs=16}={}){const g=cv.getContext('2d');let cols,drops,raf,last=0;
  const size=()=>{cv.width=cv.clientWidth||innerWidth;cv.height=cv.clientHeight||innerHeight;cols=Math.ceil(cv.width/fs);drops=Array.from({length:cols},()=>Math.random()*-60)};size();
  const ac=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#33ff88';
  const step=t=>{raf=requestAnimationFrame(step);if(t-last<55/speed)return;last=t;g.fillStyle='rgba(3,3,3,.09)';g.fillRect(0,0,cv.width,cv.height);g.font=`${fs}px "MS Gothic","Yu Gothic","Noto Sans JP",monospace`;
    for(let i=0;i<cols;i++){const y=drops[i]*fs;g.globalAlpha=alpha;g.fillStyle=Math.random()<.05?'#fff':ac;g.fillText(KANA[Math.random()*KANA.length|0],i*fs,y);if(y>cv.height&&Math.random()>.97)drops[i]=0;drops[i]++}g.globalAlpha=1};
  raf=requestAnimationFrame(step);addEventListener('resize',size);return()=>{cancelAnimationFrame(raf);removeEventListener('resize',size)}}
let sfxCtx=null;
function sfx(k){if(localStorage.sfx!=='1')return;try{sfxCtx??=new AudioContext();const a=sfxCtx,o=a.createOscillator(),g=a.createGain();o.type='square';
  const T={tick:[1500,1500,.022],open:[260,980,.1],ok:[880,1320,.07],err:[230,120,.16],key:[2200,2200,.01]}[k]||[1000,1000,.03];
  o.frequency.setValueAtTime(T[0],a.currentTime);o.frequency.exponentialRampToValueAtTime(T[1],a.currentTime+T[2]);g.gain.setValueAtTime(.03,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+T[2]);
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+T[2]+.01)}catch{}}
{const _openWin=openWin;openWin=function(id,title,render,o){const isNew=!wins[id];const w=_openWin(id,title,render,o);const b=w.querySelector('.win-h b');if(jpOn()&&JP[title])b.dataset.jp=JP[title];else delete b.dataset.jp;if(isNew)sfx('open');return w}}
{const _menu=menu;menu=function(...a){const m=_menu.apply(this,a);if(jpOn())m.querySelectorAll('.phd').forEach(x=>{const j=JP[x.textContent.trim()];if(j)x.dataset.jp=j});sfx('tick');return m}}
{const _toast=toast;toast=function(t,act){_toast(t,act);if(document.documentElement.dataset.theme!=='term')return;const sp=$('#toast span');if(!sp)return;const full=sp.textContent;sp.textContent='';let i=0;
  clearInterval(toast.tw);toast.tw=setInterval(()=>{i+=2;sp.textContent=full.slice(0,i);if(i>=full.length)clearInterval(toast.tw)},14);sfx('ok')}}
{const _add=addItem;addItem=function(...a){sfx('tick');return _add.apply(this,a)}}
{const _eh=emptyHint;emptyHint=function(){_eh();const e=$('#emptyHint');if(e&&!e.querySelector('.kanji'))e.prepend(h('span',{className:'kanji'},'空'))}}
function decorateJP(){const on=jpOn();document.body.classList.toggle('jp',on);
  const set=(el,j)=>{if(!el)return;if(on)el.dataset.jp=j;else delete el.dataset.jp};set($('.dh b'),'プロジェクト');set($('#settings h3'),'設定');set($('#tpl h3'),'新規');
  const br=$('#brand');if(br&&!br.querySelector('.jp'))br.append(h('em',{className:'jp'},'パルティトゥーラ'))}
decorateJP();
bootScreen=function(){if(sessionStorage.booted||localStorage.theme!=='term')return;sessionStorage.booted=1;
  const nB=Object.values(boards).filter(b=>!b.deleted).length,nI=Object.values(boards).reduce((a,b)=>a+live(b).length,0);
  const lines=[['ok',`[ 起動 ] монтирую ~/boards ........ ${nB} ${plural(nB,'доска','доски','досок')} · ${nI} ${plural(nI,'карточка','карточки','карточек')}`],
    ['ok',`[ 同期 ] синхронизация ............ ${cfg.owner?'github://'+cfg.owner+'/'+cfg.repo:'локально'}`],['ok',`[ 通信 ] p2p-канал ................ ${cfg.token&&localStorage.live!=='0'?'слушаю пиров':'выключен'}`],
    ['ok','[ 準備 ] шрифты · палитры · кана .. ок'],['ok',`[ 認証 ] оператор ................. ${me()||'гость'}`],['dim','パルティトゥーラ v2026.11 :: нажмите любую клавишу']];
  const el=h('div',{id:'boot'});const cv=h('canvas',{className:'rain'});el.append(cv,h('pre',{},banner('PARTITURA')),h('div',{className:'sub'},'パルティトゥーラ · ДОСКИ · ИДЕИ · КОМАНДА'));const log=h('div',{className:'log'});el.append(log);document.body.append(el);
  const stop=kanaRain(cv,{alpha:.55,fs:15});let i=0,done=false;const close=()=>{if(done)return;done=true;el.classList.add('hide');setTimeout(()=>{stop();el.remove()},500);removeEventListener('keydown',close,true)};
  const step=()=>{if(done)return;if(i<lines.length){const[c,t]=lines[i++];log.append(h('div',{className:c},t));sfx('key');setTimeout(step,i===lines.length?450:130)}else setTimeout(close,800)};
  setTimeout(step,300);el.addEventListener('click',close);addEventListener('keydown',close,true)};
function kanaScreensaver(){const el=h('div',{id:'kanaSS'});const cv=h('canvas');el.append(cv,h('div',{className:'kcap'},'端末 // ЛЮБАЯ КЛАВИША — ВЫХОД'));document.body.append(el);const stop=kanaRain(cv,{alpha:.95,fs:18,speed:1.2});
  const close=()=>{stop();el.remove();removeEventListener('keydown',close,true)};setTimeout(()=>{el.addEventListener('click',close);addEventListener('keydown',close,true)},200)}

/* ================= командная строка ================= */
const CLI={hist:JSON.parse(localStorage.cliHist||'[]'),hi:-1,res:[]};
const CMDS={help:'список команд',ls:'доски (дерево)',cd:'перейти: cd <название> | cd .. | cd /',pwd:'где я',new:'new <тип> [текст] — sticky, note, text, todo, kanban, frame, shape, timer, chart',
  todo:'todo <текст> — добавить задачу',find:'find <текст> — поиск по всем доскам',open:'open <N> — открыть результат поиска',art:'art <текст> — точечный арт',
  theme:'theme hud|dark|light',accent:'accent amber|phosphor|signal|ice|pink',zoom:'zoom <процент>',fit:'показать всё',stats:'статистика доски',kana:'заставка «дождь каны»',
  undo:'отменить',redo:'вернуть',sync:'синхронизировать',whoami:'кто я',date:'дата и время',echo:'echo <текст>',clear:'очистить экран',exit:'закрыть терминал'};
function cliPrint(t,cls){const o=$('#cli .cli-out');if(!o)return;o.append(h('div',{className:cls||''},t));o.scrollTop=o.scrollHeight}
const findBoard=q=>{q=q.toLowerCase();const all=Object.values(boards).filter(b=>!b.deleted);return all.find(b=>(b.title||'').toLowerCase()===q)||all.find(b=>(b.title||'').toLowerCase().startsWith(q))||all.find(b=>(b.title||'').toLowerCase().includes(q))};
function cliRun(line){const raw=line.trim();if(!raw)return;CLI.hist.unshift(raw);CLI.hist=CLI.hist.slice(0,60);localStorage.cliHist=JSON.stringify(CLI.hist);CLI.hi=-1;
  cliPrint(cliPs()+' '+raw,'m');const[cmd,...rest]=raw.split(/\s+/);const arg=rest.join(' ');const c=cmd.toLowerCase();
  const out=(t,cls)=>cliPrint(t,cls);
  try{switch(c){
    case'help':case'?':out('КОМАНДЫ ／ コマンド','a');for(const[k,v]of Object.entries(CMDS))out(`  ${k.padEnd(8)} ${v}`);out('Tab — дополнение, ↑↓ — история, ` (Ё) — открыть/закрыть терминал','m');break;
    case'ls':{const walk=(b,d)=>{out(`${'  '.repeat(d)}${b.id===cur?'▶':'·'} ${b.title||'Без названия'}  [${live(b).length}]`,b.id===cur?'a':'');for(const k of kidsOf(b.id))walk(k,d+1)};
      for(const b of Object.values(boards).filter(b=>!b.deleted&&(!b.parent||!boards[b.parent]||boards[b.parent].deleted)).sort(bOrder))walk(b,0);break}
    case'cd':{if(!arg||arg==='/'){const r=chain(cur)[0];if(r&&r.id!==cur)openBoard(r.id);out('→ '+(r?.title||''),'a');break}
      if(arg==='..'){const p=board()?.parent&&boards[board().parent];if(!p){out('уже на верхнем уровне','e');break}openBoard(p.id);out('→ '+p.title,'a');break}
      const b=findBoard(arg);if(!b){out('доска не найдена: '+arg,'e');sfx('err');break}navStack.push(cur);openBoard(b.id);out('→ '+b.title,'a');break}
    case'pwd':out('/'+chain(cur).map(b=>b.title).join('/'),'a');break;
    case'new':{const[t,...tx]=rest;const T=(t||'').toLowerCase();const text=tx.join(' ');const map={sticky:'sticky',стикер:'sticky',note:'note',заметка:'note',text:'text',текст:'text',todo:'todo',kanban:'kanban',frame:'frame',раздел:'frame',shape:'shape',timer:'timer',chart:'chart',heading:'heading'};
      const k=map[T];if(!k){out('тип? '+Object.keys(map).filter(x=>/^[a-z]/.test(x)).join(', '),'e');break}
      if(k==='text')addItem({type:'note',bare:true,fs:22,w:320,html:esc(text),noFocus:true});else if(k==='sticky')addItem({type:'sticky',text,noFocus:true});else if(k==='note')addItem({type:'note',html:esc(text),noFocus:true});
      else if(k==='heading')addItem({type:'heading',text,noFocus:true});else if(k==='frame')addItem({type:'frame',title:text,noFocus:true});else if(k==='todo')addItem({type:'todo',title:text,rows:[{id:uid(),text:'',done:false}],noFocus:true});else addItem({type:k,noFocus:true});out('+ '+k+(text?': '+text:''),'a');break}
    case'todo':{if(!arg){out('todo <текст>','e');break}let t=live(board()).find(i=>i.type==='todo');if(!t)t=addItem({type:'todo',title:'Задачи',rows:[],noFocus:true});
      edit(t,()=>t.rows.push({id:uid(),text:arg,done:false}));rerenderCard(t.id);out('✓ задача добавлена в «'+(t.title||'Чек-лист')+'»','a');break}
    case'find':{if(!arg){out('find <текст>','e');break}CLI.res=[];const q=arg.toLowerCase();for(const b of Object.values(boards)){if(b.deleted)continue;for(const i of live(b)){const t=itemText(i);if(t.toLowerCase().includes(q))CLI.res.push({b,i,t})}}
      if(!CLI.res.length){out('ничего не найдено','e');break}CLI.res.slice(0,20).forEach((r,n)=>out(`  [${n+1}] ${r.b.title} · ${TYPES[r.i.type]?.name||r.i.type}: ${r.t.slice(0,60)}`));out('open <N> — перейти','m');break}
    case'open':{const r=CLI.res[(+arg||1)-1];if(!r){out('нет такого результата','e');break}if(r.b.id!==cur)openBoard(r.b.id);setTimeout(()=>focusCard(r.i.id),60);out('→ '+r.t.slice(0,50),'a');break}
    case'art':{if(!arg){out('art <текст>','e');break}const pal={amber:'amber',phosphor:'phosphor',signal:'atari',ice:'ice',pink:'pink'}[localStorage.hudAcc||'amber']||'amber';addDotQuick({type:'text',v:arg},{pal,cols:Math.min(180,Math.max(60,arg.length*14)),cell:6});out('▦ точечный арт: '+arg,'a');break}
    case'theme':{if(!['hud','dark','light','term'].includes(arg)){out('theme hud|dark|light','e');break}setTheme(arg==='hud'?'term':arg);out('тема: '+arg,'a');break}
    case'accent':{if(!HUD_ACC[arg]){out('accent '+Object.keys(HUD_ACC).join('|'),'e');break}localStorage.hudAcc=arg;applyHud();drawLinks();out('акцент: '+HUD_ACC[arg][2],'a');break}
    case'zoom':{const z=parseFloat(arg);if(!z){out('zoom <процент>','e');break}zoomAt(vp.clientWidth/2,vp.clientHeight/2,z/100/view.s);out('масштаб '+z+'%','a');break}
    case'fit':fitView(true,true);out('показываю всё','a');break;
    case'stats':{const b=board();const its=live(b);const t=allTasks(b);const by={};for(const i of its)by[i.type]=(by[i.type]||0)+1;
      out(`доска «${b.title}» · карточек ${its.length} · задач ${t.length} (готово ${t.filter(x=>x.done).length})`,'a');out('  '+Object.entries(by).map(([k,v])=>`${TYPES[k]?.name||k}: ${v}`).join(' · '));break}
    case'kana':case'matrix':kanaScreensaver();break;
    case'undo':undo();out('отменено','a');break;case'redo':redo();out('возвращено','a');break;
    case'sync':sync();out(cfg.token?'синхронизирую…':'синхронизация не настроена','a');break;
    case'whoami':out((me()||'гость')+(cfg.owner?` @ github://${cfg.owner}/${cfg.repo}`:''),'a');break;
    case'date':{const d=new Date();out(d.toLocaleString('ru')+'  ·  '+d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日','a');break}
    case'echo':out(arg);break;
    case'clear':case'cls':$('#cli .cli-out').textContent='';break;
    case'exit':case'q':$('#cli').hidden=true;break;
    case'sudo':out('у вас и так все права, оператор ;)','k');break;
    default:out(`команда не найдена: ${cmd} — help`,'e');sfx('err')}}catch(err){out('ошибка: '+err.message,'e')}}
const cliPs=()=>`${(me()||'guest').toLowerCase().replace(/\s+/g,'_')}@partitura:~/${(board()?.title||'').toLowerCase().replace(/\s+/g,'_').slice(0,20)}$`;
function openCli(){let w=$('#cli');if(w){w.hidden=!w.hidden;if(!w.hidden){w.querySelector('.ps').textContent=cliPs();w.querySelector('input').focus()}return}
  const inp=h('input',{spellcheck:false,autocomplete:'off',placeholder:'help'});const ps=h('span',{className:'ps'},cliPs());
  w=h('div',{id:'cli',className:'glass'},h('div',{className:'cli-h'},h('span',{},'■ TERMINAL'),h('span',{className:'jpx'},'／ 端末'),h('span',{className:'sp'}),ibtn('x','Закрыть (`)',()=>w.hidden=true)),h('div',{className:'cli-out'}),h('div',{className:'cli-row'},ps,inp));
  document.body.append(w);cliPrint('PARTITURA SHELL v2026.11 — パルティトゥーラ','a');cliPrint('help — список команд · ls — доски · new sticky Идея — создать стикер','m');
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){cliRun(inp.value);inp.value='';ps.textContent=cliPs()}
    else if(e.key==='ArrowUp'){e.preventDefault();CLI.hi=Math.min(CLI.hist.length-1,CLI.hi+1);inp.value=CLI.hist[CLI.hi]||''}
    else if(e.key==='ArrowDown'){e.preventDefault();CLI.hi=Math.max(-1,CLI.hi-1);inp.value=CLI.hist[CLI.hi]||''}
    else if(e.key==='Tab'){e.preventDefault();const v=inp.value;const parts=v.split(' ');if(parts.length===1){const m=Object.keys(CMDS).filter(k=>k.startsWith(v));if(m.length===1)inp.value=m[0]+' ';else if(m.length)cliPrint(m.join('  '),'m')}
      else if(['cd'].includes(parts[0])){const q=parts.slice(1).join(' ').toLowerCase();const m=Object.values(boards).filter(b=>!b.deleted&&(b.title||'').toLowerCase().startsWith(q));if(m.length===1)inp.value='cd '+m[0].title;else if(m.length)cliPrint(m.map(b=>b.title).join('  '),'m')}}
    else if(e.key==='Escape'){w.hidden=true;inp.blur()}else sfx('key')});
  inp.focus()}
document.addEventListener('keydown',e=>{if(e.code==='Backquote'&&!e.ctrlKey&&!e.metaKey&&!isEditing()&&!document.querySelector('dialog[open]')){e.preventDefault();openCli()}});
(()=>{const b=h('button',{className:'ib',id:'cliBtn',title:'Терминал (` или Ё)',innerHTML:ic('term'),onclick:openCli});$('#searchBtn').before(b)})();
(()=>{const host=$('#sCrt').closest('label');host.after(h('label',{className:'cbx'},h('input',{type:'checkbox',id:'sSfx',checked:localStorage.sfx==='1',onchange:e=>{localStorage.sfx=e.target.checked?'1':'0';sfx('ok')}}),' Звуки интерфейса в стиле 90-х'))})();


/* ================= скины HUD по референсам ================= */
const BASE_COLORS=[...COLORS];
const SKINS={orange:{l:'Оранж',d:'Индастриал-бирки: оранжевый, бумага, крупные цифры',pv:['#ff5a1f','#e9e7e2','#151515','#0d0d0d'],colors:['','#ff5a1f','#e9e7e2','#9a9a9a','#ff8a5c','#cfcac0','#ff3d00','#5a5a5a']},
  retro:{l:'Ретро',d:'Киберпанк-карточки: терракота, песок, шалфей',pv:['#d0604f','#e3a45f','#7fa070','#a8a8a8'],colors:['','#e3a45f','#86a877','#93adc2','#d0604f','#b391c6','#df7d6f','#a3b8a1']},
  crt:{l:'ЭЛТ',d:'Синий люминофор, пиксельный шрифт, свечение',pv:['#8fd3ff','#d9f2ff','#061019','#03060a'],colors:['','#8fd3ff','#7dffcf','#5aa9ff','#c49bff','#ff8fd6','#ff6b6b','#ffd37a']},
  dash:{l:'Дашборд',d:'Спокойный тёмный: графит, бирюза, тонкий шрифт',pv:['#3ecf9b','#f0a35b','#1b1e20','#131516'],colors:['','#f0a35b','#3ecf9b','#5aa9ff','#e86f8a','#a78bfa','#ef5b5b','#2dd4bf']},
  hud:{l:'Классика HUD',d:'Тонкие рамки и акцент на выбор',pv:['#ff8a1f','#ffd166','#0d0d0d','#070707'],colors:null}};
function applySkin(re){const k=SKINS[localStorage.skin]?localStorage.skin:'orange';const term=document.documentElement.dataset.theme==='term';
  document.documentElement.dataset.skin=k;const S=SKINS[k];
  if(k==='hud')applyHud();else{const r=document.documentElement.style;r.setProperty('--hud',S.pv[0]);r.setProperty('--hud2',S.pv[1])}
  const cols=term&&S.colors?S.colors:BASE_COLORS;COLORS.splice(0,COLORS.length,...cols);
  document.body.classList.toggle('crt',term&&(localStorage.crt==='1'||k==='crt'&&localStorage.crt!=='0'));
  const acc=$('.hudsw')?.parentElement;if(acc)acc.hidden=k!=='hud';
  document.querySelectorAll('.skinsw button').forEach(x=>x.classList.toggle('on',x.dataset.k===k));
  if(re&&board()){renderBoard();drawLinks();scheduleMinimap()}}
if(!localStorage.skin)localStorage.skin='orange';
{const _st=setTheme;setTheme=function(t){_st(t);applySkin(true)}}
applySkin(false);
(()=>{const bc=h('span',{id:'barcode',title:'EAN-13 // PARTITURA'});$('#hudclock')?.after(bc)})();
(()=>{const host=$('.hudsw')?.parentElement||$('#sCrt').closest('label');const box=h('div',{},h('label',{},'Стиль темы HUD'),h('div',{className:'skinsw'},...Object.entries(SKINS).map(([k,s])=>{
  const b=h('button',{type:'button',className:(localStorage.skin||'orange')===k?'on':'',onclick:()=>{localStorage.skin=k;if(document.documentElement.dataset.theme!=='term')setTheme('term');else applySkin(true);
    box.querySelectorAll('.skinsw button').forEach(x=>x.classList.toggle('on',x===b));toast('Стиль: '+s.l)}},h('div',{className:'pv'},...s.pv.map(c=>h('i',{style:`background:${c}`}))),h('b',{},s.l),h('small',{},s.d));b.dataset.k=k;return b})));
  host.before(box);applySkin(false)})();
CMDS.skin='skin orange|retro|crt|dash|hud — стиль темы';
{const _run=cliRun;cliRun=function(line){const[c,a]=line.trim().split(/\s+/);if(c?.toLowerCase()==='skin'){cliPrint(cliPs()+' '+line.trim(),'m');if(!SKINS[a]){cliPrint('skin '+Object.keys(SKINS).join('|'),'e');return}
  localStorage.skin=a;if(document.documentElement.dataset.theme!=='term')setTheme('term');else applySkin(true);cliPrint('стиль: '+SKINS[a].l,'a');return}return _run(line)}}


/* ================= единый стиль «Сакура» ================= */
{const S={sakura:{l:'Сакура',d:'Фирменный: Япония × киберпанк × терминал, падающие лепестки',pv:['#ff7eb6','#5ef2ff','#c9b6ff','#0b0710'],colors:['','#ffb7d0','#9ff3ff','#c9b6ff','#ffc9a8','#b8f5d0','#ff6b9a','#f3e8ee']}};
  const rest={...SKINS};for(const k in SKINS)delete SKINS[k];Object.assign(SKINS,S,rest)}
if(localStorage.skinV!=='2'){localStorage.skinV='2';localStorage.skin='sakura'}
CMDS.skin='skin sakura|orange|retro|crt|dash|hud — стиль темы';
(()=>{const box=$('.skinsw');if(!box)return;const s=SKINS.sakura;
  const b=h('button',{type:'button',onclick:()=>{localStorage.skin='sakura';if(document.documentElement.dataset.theme!=='term')setTheme('term');else applySkin(true);toast('Стиль: '+s.l)}},
    h('div',{className:'pv'},...s.pv.map(c=>h('i',{style:`background:${c}`}))),h('b',{},s.l),h('small',{},s.d));b.dataset.k='sakura';b.style.gridColumn='1/-1';box.prepend(b)})();
/* падающие лепестки */
const sakuraFx=(()=>{const wrap=h('div',{id:'sakuraFx'}),cv=h('canvas'),kj=h('div',{className:'kj'},'桜'),vt=h('div',{className:'vt'},'サクラ // NETRUNNER // パルティトゥーラ');
  wrap.append(cv,kj,vt);document.body.prepend(wrap);const ctx=cv.getContext('2d');let P=[],raf=0,W=0,H=0,dpr=1;
  const mkP=top=>({x:Math.random()*W,y:top?-20-Math.random()*H*.3:Math.random()*H,s:5+Math.random()*7,vy:.35+Math.random()*.6,vx:-.25+Math.random()*.5,a:Math.random()*6.28,va:-.02+Math.random()*.04,ph:Math.random()*6.28,c:Math.random()<.85?'255,170,205':'94,242,255',o:.35+Math.random()*.45});
  function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const n=Math.round(Math.min(34,W*H/42000));while(P.length<n)P.push(mkP(false));P.length=n}
  function petal(p){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.scale(1,.55+.45*Math.sin(p.ph));ctx.fillStyle=`rgba(${p.c},${p.o})`;ctx.beginPath();const s=p.s;
    ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.9,-s*.8,s*.9,s*.6,0,s);ctx.bezierCurveTo(-s*.9,s*.6,-s*.9,-s*.8,0,-s);ctx.fill();
    ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.moveTo(-s*.18,-s);ctx.lineTo(0,-s*.72);ctx.lineTo(s*.18,-s);ctx.fill();ctx.restore()}
  let t=0;function tick(){t+=.01;ctx.clearRect(0,0,W,H);for(const p of P){p.y+=p.vy;p.x+=p.vx+Math.sin(t*2+p.ph)*.35;p.a+=p.va;p.ph+=.03;if(p.y>H+20||p.x<-30||p.x>W+30)Object.assign(p,mkP(true));petal(p)}raf=requestAnimationFrame(tick)}
  function on(){const want=document.documentElement.dataset.theme==='term'&&document.documentElement.dataset.skin==='sakura'&&!document.hidden&&localStorage.petals!=='0'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(want&&!raf){size();tick()}else if(!want&&raf){cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,W,H)}}
  addEventListener('resize',()=>{if(raf)size()});document.addEventListener('visibilitychange',on);return on})();
{const _a=applySkin;applySkin=function(re){_a(re);sakuraFx()}}
applySkin(true);
(()=>{const host=$('.skinsw')?.parentElement;if(!host)return;const l=h('label',{className:'cbx'},h('input',{type:'checkbox',checked:localStorage.petals!=='0',onchange:e=>{localStorage.petals=e.target.checked?'1':'0';sakuraFx()}}),' Падающие лепестки сакуры (стиль «Сакура»)');host.after(l)})();


/* ================= ТОКИЙСКИЙ ПЛАКАТ — единый дизайн ================= */
const TK_COLORS=['','#f2c14e','#e8341c','#9fc3e7','#f4b6a6','#c9d6a3','#141210','#ffffff'];
const tkBg=h('div',{id:'tkBg'});tkBg.innerHTML='<div class="grid"></div><div class="sun"></div><div class="kj">譜面</div><div class="vol"></div><div class="grain"></div>';document.body.prepend(tkBg);
const tkMq=h('div',{id:'tkMq',title:'Статус доски'});document.body.append(tkMq);
let tkLast='';
function tkStatus(){const b=board();if(!b)return;const all=allTasks(b),done=all.filter(t=>t.done).length,p=all.length?Math.round(done/all.length*100):0;
  const today=new Date(new Date().toDateString());let dl=null;
  for(const it of live(b)){if(it.type==='deadline'&&it.date){const d=Math.round((new Date(it.date)-today)/864e5);if(d>=0&&(dl==null||d<dl))dl=d}}
  for(const t of all)if(!t.done&&t.due){const d=Math.round((new Date(t.due)-today)/864e5);if(d>=0&&(dl==null||d<dl))dl=d}
  const dt=new Date(),parts=[(b.title||'Без названия'),'譜面',all.length?`задачи ${done}/${all.length}`:'задач нет',`готово ${p}%`,dl!=null?`дедлайн через ${dl} дн`:'без дедлайна','締切',
    dt.toLocaleDateString('ru-RU',{day:'2-digit',month:'long'}),'パルティトゥーラ',`досок ${Object.values(boards).filter(x=>!x.deleted).length}`];
  const key=parts.join('|');
  tkBg.querySelector('.sun').style.transform=`translateY(${Math.round((1-p/100)*48)}px)`;
  tkBg.querySelector('.vol').textContent=`PARTITURA — 東京 — VOL.${String(Object.values(boards).filter(x=>!x.deleted).length).padStart(2,'0')}`;
  if(key===tkLast)return;tkLast=key;
  const seq=parts.map(s=>`<span>${esc(String(s))}</span><b>●</b>`).join('');
  tkMq.innerHTML=`<div class="tr">${seq.repeat(3)}${seq.repeat(3)}</div>`}
let tkT=0;{const _pa=paintAll;paintAll=function(){_pa();clearTimeout(tkT);tkT=setTimeout(tkStatus,250)}}
/* номера карточек 01 / 02 … */
let tkNum={rev:-1,id:null,m:new Map()};
function tkN(it){const b=board();if(!b)return'';if(tkNum.id!==b.id||tkNum.rev!==b.rev){tkNum={id:b.id,rev:b.rev,m:new Map()};let i=0;for(const x of live(b))if(!x.type.startsWith('_'))tkNum.m.set(x.id,++i)}
  const n=tkNum.m.get(it.id);return n?String(n).padStart(2,'0'):'—'}
{const _kl=kindLabel;kindLabel=function(it,T){const k=_kl(it,T);k.dataset.n=tkN(it);return k}}
/* тема: дневной / ночной плакат */
applySkin=function(){};
setTheme=function(t){if(t!=='ink')t='poster';const r=document.documentElement;r.dataset.theme=t;r.classList.add('tk');delete r.dataset.skin;localStorage.theme=t;
  r.classList.toggle('nosun',localStorage.sun==='0');COLORS.splice(0,COLORS.length,...TK_COLORS);
  const tb=$('#themeBtn');tb.innerHTML=ic(t==='poster'?'moon':'sun');tb.title=t==='poster'?'Ночной плакат':'Дневной плакат';
  document.querySelector('meta[name=theme-color]').content=t==='poster'?'#ece5d8':'#131211';document.body.classList.remove('crt');
  if(typeof sakuraFx==='function')sakuraFx();if(board()){renderBoard();drawLinks();scheduleMinimap()}tkLast='';tkStatus()};
$('#themeBtn').onclick=()=>{const t=localStorage.theme==='poster'?'ink':'poster';setTheme(t);toast(t==='poster'?'Дневной плакат':'Ночной плакат')};
if(localStorage.themeV!=='3'){localStorage.themeV='3';localStorage.theme='poster'}
/* настройки: убираем скины, добавляем фон */
(()=>{for(const el of[$('.skinsw')?.parentElement,$('.hudsw')?.parentElement])el?.remove();{const l=$('#sCrt')?.closest('label');if(l)l.hidden=true}
  for(const l of document.querySelectorAll('#settings label'))if(/лепестки/i.test(l.textContent))l.remove();
  const host=$('#sPlate')?.closest('label');if(!host)return;
  const l=h('label',{className:'cbx'},h('input',{type:'checkbox',checked:localStorage.sun!=='0',onchange:e=>{localStorage.sun=e.target.checked?'1':'0';document.documentElement.classList.toggle('nosun',!e.target.checked)}}),' Красное солнце и 譜面 на фоне (солнце поднимается вместе с прогрессом доски)');
  host.before(l)})();
delete CMDS.skin;CMDS.theme='theme poster|ink — дневной или ночной плакат';
{const _run=cliRun;cliRun=function(line){const[c,a]=line.trim().split(/\s+/);const lc=c?.toLowerCase();
  if(lc==='theme'||lc==='skin'){cliPrint(cliPs()+' '+line.trim(),'m');const t=a==='ink'||a==='night'||a==='dark'?'ink':'poster';setTheme(t);cliPrint('тема: '+(t==='ink'?'ночной плакат':'дневной плакат'),'a');return}
  return _run(line)}}


/* ================= LIQUID — тёмная доска, градиент, матовое стекло ================= */
const MOODS={aurora:{l:'Аврора',pv:['#7b5cff','#00c2ff','#ff4fd8']},ember:{l:'Закат',pv:['#ff5a36','#ff2e7e','#ffb347']},toxic:{l:'Кислота',pv:['#9dff3b','#00ffa3','#00a3ff']},ocean:{l:'Океан',pv:['#0047ff','#00e0ff','#4b2bd6']}};
const LQ_COLORS=['','#ffb86b','#ff6fb5','#a593ff','#5fd8ff','#5cf2b0','#ffe36e','#ff6b6b'];
const lqBg=h('div',{id:'lqBg'});lqBg.innerHTML='<i></i><i></i><i></i><i></i>';document.body.prepend(lqBg);
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="lqGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--acc)"/><stop offset="1" stop-color="var(--acc2)"/></linearGradient></defs></svg>');
(()=>{const b=$('#brand');if(b&&!b.querySelector('.asc'))b.append(h('pre',{className:'asc'},banner('PARTITURA')))})();
if(localStorage.themeV!=='4'){localStorage.themeV='4';localStorage.theme='liquid';localStorage.mood=localStorage.mood||'aurora'}
setTheme=function(){const r=document.documentElement,m=MOODS[localStorage.mood]?localStorage.mood:'aurora';
  r.dataset.theme='liquid';r.dataset.mood=m;r.classList.remove('tk','nosun');r.classList.add('lq');delete r.dataset.skin;localStorage.theme='liquid';
  r.classList.toggle('calm',localStorage.lqMove==='0');COLORS.splice(0,COLORS.length,...LQ_COLORS);
  const tb=$('#themeBtn');tb.innerHTML=ic('palette');tb.title='Настроение фона: '+MOODS[m].l;
  document.querySelector('meta[name=theme-color]').content='#06070b';document.body.classList.remove('crt');
  document.querySelectorAll('.lqmood button').forEach(x=>x.classList.toggle('on',x.dataset.k===m));
  if(board()){renderBoard();drawLinks();scheduleMinimap()}};
function setMood(m){localStorage.mood=m;setTheme('liquid');toast('Фон: '+MOODS[m].l)}
$('#themeBtn').onclick=()=>{const ks=Object.keys(MOODS);setMood(ks[(ks.indexOf(localStorage.mood)+1)%ks.length])};
/* загрузка приложения — как в хакерской версии */
{const _bs=bootScreen;bootScreen=function(){if(localStorage.bootOff==='1'){sessionStorage.booted=1;return}const t=localStorage.theme;localStorage.theme='term';try{_bs()}finally{localStorage.theme=t}}}
/* загрузка доски */
let lqBootDone=false,lqLoadT=0;
{const _ob=openBoard;openBoard=function(id){const first=!lqBootDone;lqBootDone=true;_ob(id);if(first||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const b=boards[id];if(!b)return;const n=live(b).filter(x=>!x.type.startsWith('_')).length;$('#bload')?.remove();clearTimeout(lqLoadT);
  const el=h('div',{id:'bload'});document.body.append(el);const cards=$('#cards');cards.classList.add('loading');
  const W=18,t0=performance.now(),dur=420,name=(b.title||'без названия').slice(0,28);
  const tick=()=>{const p=Math.min(1,(performance.now()-t0)/dur),f=Math.round(p*W);
    el.innerHTML=`<b>&gt;</b> cd ~/boards/${esc(name)}\n<span class="p">[${'█'.repeat(f)}${'░'.repeat(W-f)}]</span> ${String(Math.round(p*100)).padStart(3)}%  ${n} ${plural(n,'карточка','карточки','карточек')}`;
    if(p<1)requestAnimationFrame(tick);else{cards.classList.remove('loading');lqLoadT=setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),260)},120)}};tick();setTimeout(()=>{cards.classList.remove('loading');el.remove()},1500)}}
/* настройки */
(()=>{for(const l of document.querySelectorAll('#settings label'))if(/солнце/i.test(l.textContent))l.remove();
  const host=$('#sPlate')?.closest('label');if(!host)return;
  const moods=h('div',{className:'lqmood'},...Object.entries(MOODS).map(([k,s])=>{const b=h('button',{type:'button',title:s.l,onclick:()=>setMood(k)},h('i',{style:`background:linear-gradient(135deg,${s.pv.join(',')})`}),h('span',{},s.l));b.dataset.k=k;return b}));
  const mv=h('label',{className:'cbx'},h('input',{type:'checkbox',checked:localStorage.lqMove!=='0',onchange:e=>{localStorage.lqMove=e.target.checked?'1':'0';document.documentElement.classList.toggle('calm',!e.target.checked)}}),' Плавное движение градиента на фоне');
  const bt=h('label',{className:'cbx'},h('input',{type:'checkbox',checked:localStorage.bootOff!=='1',onchange:e=>{localStorage.bootOff=e.target.checked?'0':'1'}}),' ASCII-заставка при запуске');
  host.before(bt)})();
CMDS.theme='theme aurora|ember|toxic|ocean — настроение фона';
{const _run=cliRun;cliRun=function(line){const[c,a]=line.trim().split(/\s+/);const lc=c?.toLowerCase();
  if(lc==='theme'||lc==='mood'){cliPrint(cliPs()+' '+line.trim(),'m');if(!MOODS[a]){cliPrint('theme '+Object.keys(MOODS).join('|'),'e');return}setMood(a);cliPrint('фон: '+MOODS[a].l,'a');return}
  if(lc==='boot'){cliPrint(cliPs()+' boot','m');sessionStorage.removeItem('booted');const o=localStorage.bootOff;localStorage.bootOff='0';bootScreen();localStorage.bootOff=o;return}
  return _run(line)}}
CMDS.boot='boot — показать заставку загрузки';


/* ================= эффект стекла: мягкое / матовое / жидкое ================= */
const GLASS={concrete:{l:'Бетон',d:'Этикетки на тёмном бетоне, тихий рельеф'}};
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lqRefract" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.01" numOctaves="2" seed="7" result="t"/><feGaussianBlur in="t" stdDeviation="3" result="tb"/><feDisplacementMap in="SourceGraphic" in2="tb" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
function setGlass(k,quiet){if(!GLASS[k])k='concrete';localStorage.glass=k;document.documentElement.dataset.glass=k;
  document.querySelectorAll('.gsel button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));if(!quiet)toast('Стекло: '+GLASS[k].l)}
setGlass('concrete',true);
(()=>{const host=$('.lqmood')?.parentElement;if(!host)return;
  const sel=h('div',{className:'gsel'},...Object.entries(GLASS).map(([k,g])=>{const b=h('button',{type:'button',onclick:()=>setGlass(k)},h('div',{className:'pv'}),h('b',{},g.l),h('small',{},g.d));b.dataset.k=k;return b}));
  host.before(h('div',{hidden:true},h('label',{},'Эффект стекла'),sel));setGlass('concrete',true)})();

{const _run=cliRun;cliRun=function(line){const[c,a]=line.trim().split(/\s+/);if(c?.toLowerCase()==='glass'){cliPrint(cliPs()+' '+line.trim(),'m');
  if(!GLASS[a]){cliPrint('glass '+Object.keys(GLASS).join('|'),'e');return}setGlass(a);cliPrint('стекло: '+GLASS[a].l,'a');return}return _run(line)}}


/* ================= иконки вместо текстовых кнопок ================= */
Object.assign(ICONS,{
  sliders:P('M4 21v-7|M4 10V3|M12 21v-9|M12 8V3|M20 21v-5|M20 12V3|M1 14h6|M9 8h6|M17 16h6'),
  download:P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|m7 10 5 5 5-5|M12 15V3'),
  upload:P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|m17 8-5-5-5 5|M12 3v12'),
  userplus:P('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|ccx="9" cy="7" r="4"|M19 8v6|M22 11h-6'),
  unlink:P('m18.84 12.25 1.72-1.71a5 5 0 0 0-7.07-7.07l-1.72 1.71|m5.17 11.75-1.71 1.71a5 5 0 0 0 7.07 7.07l1.71-1.71|M8 2v3|M2 8h3|M16 22v-3|M22 16h-3'),
  map:P('M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3|M9 3v15|M15 6v15'),
  save:P('M20 6 9 17l-5-5')
});
function iconBtn(sel,icon,title,pri){const b=$(sel);if(!b)return;b.className='ibx'+(pri?' pri':'');b.removeAttribute('style');b.innerHTML=ic(icon,18);b.title=title;b.setAttribute('aria-label',title)}
iconBtn('#newBoard','plus','Новый проект',true);
iconBtn('#openSet','sliders','Настройки');
iconBtn('#exportBtn','download','Экспорт — резервная копия всех досок (.json)');
iconBtn('#importBtn','upload','Импорт — резервная копия .json или файл tldraw .tldr');
iconBtn('#inviteBtn','userplus','Пригласить друга',true);
iconBtn('#sOff','unlink','Отключить синхронизацию');
iconBtn('#sSave','save','Сохранить',true);
iconBtn('#mmBtn','map','Мини-карта');
for(const [sel,dlg] of [['#sClose','#settings'],['#tplX','#tpl']]){const b=$(sel);if(!b)continue;iconBtn(sel,'x','Закрыть');b.classList.add('xcorner');$(dlg)?.prepend(b)}
/* подписи в нижней панели — компактно рядом с иконками */
(()=>{const df=$('#drawer .df');if(df&&!df.querySelector('.dfl')){df.prepend(h('span',{className:'dfl'},'PARTITURA'))}})();
/* поддоски: иконка-переключатель */
{const _rbl=renderBoardList;renderBoardList=function(){_rbl.apply(this,arguments);const sb=$('#subsBtn');if(!sb)return;const hide=localStorage.hideSubs==='1';
  sb.className='ibx'+(hide?'':' on');sb.removeAttribute('style');sb.innerHTML=ic('tree',18);const t=hide?'Показать поддоски':'Скрыть поддоски';sb.title=t;sb.setAttribute('aria-label',t)}}
if(typeof renderBoardList==='function')renderBoardList();

/* ================= звуки: стеклянные тона + анимации появления/исчезновения ================= */
if(localStorage.sfxV!=='2'){localStorage.sfxV='2';localStorage.sfx='1';localStorage.sfxVol=localStorage.sfxVol||'0.6'}
let sfxBus=null,sfxLast=0;
function sfxInit(){if(sfxBus)return sfxBus;sfxCtx??=new(window.AudioContext||window.webkitAudioContext)();const a=sfxCtx;
  const out=a.createGain(),dly=a.createDelay(),fb=a.createGain(),lp=a.createBiquadFilter(),wet=a.createGain();
  dly.delayTime.value=.13;fb.gain.value=.28;lp.type='lowpass';lp.frequency.value=3200;wet.gain.value=.22;
  out.connect(a.destination);out.connect(dly);dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(wet);wet.connect(a.destination);
  return sfxBus={a,out}}
function tone(f,d,{type='sine',vol=.5,at=0,to=null,atk=.006}={}){const{a,out}=sfxBus,t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;
  o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}
function swoosh(d,f0,f1,{vol=.35,at=0}={}){const{a,out}=sfxBus,t=a.currentTime+at,n=Math.ceil(a.sampleRate*d),buf=a.createBuffer(1,n,a.sampleRate),c=buf.getChannelData(0);
  for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource(),bp=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;bp.type='bandpass';bp.Q.value=1.4;
  bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+d*.35);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(bp);bp.connect(g);g.connect(out);s.start(t);s.stop(t+d)}
const SFX={
  tick:()=>tone(1900,.035,{vol:.18}),
  key:()=>tone(2600,.02,{vol:.07,type:'triangle'}),
  tool:()=>tone(1320,.05,{vol:.18,type:'triangle'}),
  open:()=>{tone(660,.16,{vol:.28});tone(990,.22,{vol:.22,at:.05});swoosh(.18,900,3200,{vol:.12})},
  close:()=>{tone(880,.12,{vol:.2,to:520});swoosh(.14,2600,700,{vol:.1})},
  dlg:()=>{[523,659,784].forEach((f,i)=>tone(f,.42,{vol:.16,type:'triangle',at:i*.035,atk:.03}));swoosh(.3,500,2400,{vol:.12})},
  dlgx:()=>{tone(784,.18,{vol:.18,to:392,type:'triangle'});swoosh(.2,2000,500,{vol:.1})},
  drawer:()=>swoosh(.26,400,2600,{vol:.22}),
  drawerx:()=>swoosh(.22,2400,380,{vol:.18}),
  add:()=>{tone(330,.12,{vol:.3,to:720});tone(1440,.08,{vol:.1,at:.06})},
  del:()=>{tone(420,.2,{vol:.26,to:110,type:'triangle'});swoosh(.18,1800,300,{vol:.14})},
  check:()=>{tone(1046,.12,{vol:.22});tone(1568,.18,{vol:.18,at:.05})},
  uncheck:()=>tone(784,.1,{vol:.16,to:600}),
  done:()=>[523,659,784,1046,1318].forEach((f,i)=>tone(f,.5,{vol:.18,at:i*.07,type:'triangle'})),
  ok:()=>tone(1175,.16,{vol:.12}),
  err:()=>{tone(220,.14,{vol:.28,type:'triangle',to:160});tone(200,.16,{vol:.24,type:'triangle',to:140,at:.13})},
  board:()=>{swoosh(.4,300,3000,{vol:.16});[392,587,880].forEach((f,i)=>tone(f,.5,{vol:.12,at:.08+i*.05,atk:.04}))},
  undo:()=>tone(700,.1,{vol:.18,to:460}),
  redo:()=>tone(460,.1,{vol:.18,to:700}),
  copy:()=>{tone(1200,.05,{vol:.16});tone(1600,.06,{vol:.14,at:.05})}
};
sfx=function(k){if(localStorage.sfx==='0')return;const now=performance.now();if((k==='tick'||k==='key'||k==='ok')&&now-sfxLast<60)return;
  try{sfxInit();if(sfxCtx.state==='suspended')sfxCtx.resume();sfxBus.out.gain.value=+(localStorage.sfxVol||.6)*.9;(SFX[k]||SFX.tick)();if(k!=='tick'&&k!=='key')sfxLast=now}catch{}};
/* куда навешиваем */
const lqMotion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
{const _a=addItem;addItem=function(...a){sfx('add');sfxLast=performance.now();return _a.apply(this,a)}}
{const _d=deleteSel;deleteSel=function(...a){sfx('del');return _d.apply(this,a)}}
{const _d=dupSel;dupSel=function(...a){sfx('copy');return _d.apply(this,a)}}
{const _t=setTool;setTool=function(t,...a){const was=document.body.dataset.tool;const r=_t.call(this,t,...a);if(was&&was!==t&&lqBootDone)sfx('tool');return r}}
{const _c=celebrate;celebrate=function(...a){sfx('done');sfxLast=performance.now();return _c.apply(this,a)}}
{const _o=openBoard;openBoard=function(...a){if(lqBootDone)sfx('board');return _o.apply(this,a)}}
document.addEventListener('change',e=>{const t=e.target;if(t.type==='checkbox'&&!t.closest('dialog'))sfx(t.checked?'check':'uncheck')},true);
document.addEventListener('click',e=>{const c=e.target.closest('#cards .cb, #cards .chk, .kt .cb');if(c)setTimeout(()=>sfx(c.closest('.done,.on,[aria-checked=true]')?'check':'uncheck'),0)},true);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.target.matches?.('input,textarea,[contenteditable]'))return;const k=e.key.toLowerCase();
  if(k==='z')sfx(e.shiftKey?'redo':'undo');else if(k==='y')sfx('redo')},true);
/* окна */
{const _cw=closeWin;closeWin=function(id){if(wins[id])sfx('close');return _cw(id)}}
/* диалоги: появление и плавное закрытие */
{const P=HTMLDialogElement.prototype,_sm=P.showModal,_cl=P.close;
  P.showModal=function(){this.classList.remove('closing');clearTimeout(this._ct);const r=_sm.apply(this,arguments);sfx('dlg');return r};
  P.close=function(v){if(!this.open||this.classList.contains('closing'))return;sfx('dlgx');if(!lqMotion())return _cl.call(this,v);
    this.classList.add('closing');this._ct=setTimeout(()=>{this.classList.remove('closing');_cl.call(this,v)},190)}}
document.addEventListener('cancel',e=>{if(e.target instanceof HTMLDialogElement){e.preventDefault();e.target.close()}},true);
/* боковая панель */
let drT=0;
{const _o=openDrawer,_c=closeDrawer;
  openDrawer=function(){clearTimeout(drT);$('#drawer').classList.remove('closing');$('#scrim').classList.remove('closing');const was=!$('#drawer').hidden;_o();if(!was)sfx('drawer')};
  closeDrawer=function(){const d=$('#drawer');if(d.hidden||d.classList.contains('closing'))return _c();sfx('drawerx');if(!lqMotion())return _c();
    d.classList.add('closing');$('#scrim').classList.add('closing');drT=setTimeout(()=>{d.classList.remove('closing');$('#scrim').classList.remove('closing');_c()},220)}}
/* всплывающие меню */
{const _cp=closePops;closePops=function(){if(!lqMotion())return _cp();document.querySelectorAll('.pop:not(.closing)').forEach(p=>{p.classList.add('closing');p.style.pointerEvents='none';setTimeout(()=>p.remove(),130)})}}
/* карточки проявляются волной после загрузки доски */
new MutationObserver(()=>{const c=$('#cards');if(c.classList.contains('loading')){c._wasL=true;return}if(!c._wasL||!lqMotion())return;c._wasL=false;
  [...c.children].slice(0,60).forEach((el,i)=>el.style.setProperty('--i',i));c.classList.add('reveal');setTimeout(()=>c.classList.remove('reveal'),1400)}).observe($('#cards'),{attributes:true,attributeFilter:['class']});
/* настройки звука */
(()=>{const old=$('#sSfx')?.closest('label');if(!old)return;old.lastChild.textContent=' Звуки интерфейса';
  const cb=$('#sSfx');cb.checked=localStorage.sfx!=='0';cb.onchange=e=>{localStorage.sfx=e.target.checked?'1':'0';sfx('check')};
  const vol=h('input',{type:'range',min:'0.1',max:'1',step:'0.05',value:localStorage.sfxVol||'0.6',oninput:e=>{localStorage.sfxVol=e.target.value},onchange:()=>sfx('done')});
  old.after(h('label',{className:'sfxvol'},h('span',{innerHTML:ic('music',16),style:'display:flex'}),vol))})();
{const _os=openSettings;openSettings=function(){_os();const c=$('#sSfx');if(c)c.checked=localStorage.sfx!=='0'}}

/* ================= v25: БЕТОН — этикетки на тёмном бетоне, тихий точечный рельеф ================= */
const skHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
/* номер этикетки и цвет — стабильно от id карточки */
function skTag(el){const id=el.dataset?.id;if(!id||el.dataset.v)return;const x=skHash(id);if(!el.dataset.n)el.dataset.n=String(x%1000).padStart(3,'0');el.dataset.v=String((x>>>10)%4);const K='倉区番検急済改第棚荷';if(el.dataset.k==null)el.dataset.k=(x>>>14)%3===0?K[(x>>>16)%K.length]+' ':''}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('card'))skTag(n)}).observe($('#cards'),{childList:true});
document.querySelectorAll('#cards>.card').forEach(skTag);
const skH=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const skF=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),A=skH(xi,yi),B=skH(xi+1,yi),C=skH(xi,yi+1),D=skH(xi+1,yi+1);
  s+=a*(A+(B-A)*u+(C-A)*v+(A-B-C+D)*u*v);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const skS=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
/* бетонная текстура — один раз */
let skConc=0;
function skConcrete(){if(skConc)return;skConc=1;const c=document.createElement('canvas'),S=512;c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S);
  if(!skFA){skFA=skField(11,5);skFB=skField(503,4)}const fC=skField(77,5);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const n=.45*skAt(fC,i/S,j/S)+.2*skAt(skFB,i/S*3,j/S*3)+.4*skH(i,j)*.55+(skH(i>>1,j>>1)>.987?-.22:0)+(skH(i,j+7)>.9993?.25:0);
    const v=22+32*n,o=(j*S+i)*4;im.data[o]=v;im.data[o+1]=v;im.data[o+2]=v*.97;im.data[o+3]=255}
  x.putImageData(im,0,0);document.documentElement.style.setProperty('--concrete',`url(${c.toDataURL('image/png')})`)}
/* поле высот: бесшовное, считается один раз, дальше только сдвигается */
const SKN=128;let skFA=null,skFB=null;
function skField(seed,oct){const f=new Float32Array(SKN*SKN);for(let j=0;j<SKN;j++)for(let i=0;i<SKN;i++){let s=0,a=.5,P=4;
  for(let o=0;o<oct;o++){const x=i/SKN*P,y=j/SKN*P,xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=q=>((q%P)+P)%P,
    A=skH(w(xi)+seed+o*97,w(yi)),B=skH(w(xi+1)+seed+o*97,w(yi)),C=skH(w(xi)+seed+o*97,w(yi+1)),D=skH(w(xi+1)+seed+o*97,w(yi+1));s+=a*(A+(B-A)*u+(C-A)*v+(A-B-C+D)*u*v);a*=.5;P*=2}
  f[j*SKN+i]=s}return f}
function skAt(f,x,y){x=((x%1)+1)%1*SKN;y=((y%1)+1)%1*SKN;const xi=x|0,yi=y|0,xf=x-xi,yf=y-yi,x1=(xi+1)%SKN,y1=(yi+1)%SKN;
  const a=f[yi*SKN+xi],b=f[yi*SKN+x1],c=f[y1*SKN+xi],d=f[y1*SKN+x1];return a+(b-a)*xf+(c-a)*yf+(a-b-c+d)*xf*yf}
const skCv=h('canvas',{id:'skinBg'});$('#lqBg')?.prepend(skCv);
$('#lqBg')?.append(h('div',{className:'cnMeta l'},'PARTITURA — CONCRETE SYSTEM — '+new Date().getFullYear()),h('div',{className:'cnMeta r'},h('b',{},'■ '),'SECTOR 07',h('br'),'LOAD-BEARING IDEAS'));
const SKB=12;let skW=0,skHh=0,skRaf=0,skLast=0,skT0=performance.now();const skStill=matchMedia('(prefers-reduced-motion: reduce)');
const skOn=()=>document.documentElement.dataset.glass==='concrete';
function skSize(){const W=innerWidth,H=innerHeight;if(W===skW&&H===skHh)return;skW=W;skHh=H;skCv.width=W;skCv.height=H}
function skDraw(t){const x=skCv.getContext('2d'),W=skW,H=skHh,st=W<700?9:11,sc=1.15/Math.max(W,H);x.clearRect(0,0,W,H);
  const buckets=Array.from({length:SKB},()=>[]),hot=[];
  for(let j=st/2;j<H;j+=st)for(let i=st/2;i<W;i+=st){const u=i*sc,v=j*sc;
    const h=.68*skAt(skFA,u+t*.0065,v+t*.0018)+.32*skAt(skFB,u*1.6-t*.0042,v*1.6+t*.003);
    const lv=skS(.36,.7,h),g=h*13,cont=Math.abs(g-Math.floor(g)-.5)>.43;let a=.06+.46*lv+(cont?.2*skS(.4,.6,h):0);if(a<.075)continue;
    const s=.5+1.45*lv;if(cont&&h>.68){hot.push(i,j,s+.3);continue}buckets[Math.min(SKB-1,a*SKB/.72|0)].push(i,j,s)}
  for(let b=0;b<SKB;b++){const L=buckets[b];if(!L.length)continue;x.fillStyle=`rgba(214,209,198,${((b+.5)*.72/SKB).toFixed(3)})`;x.beginPath();for(let k=0;k<L.length;k+=3){x.moveTo(L[k]+L[k+2],L[k+1]);x.arc(L[k],L[k+1],L[k+2],0,6.2832)}x.fill()}
  if(hot.length){x.fillStyle=`rgba(${window.cnHot||'226,86,29'},.62)`;x.beginPath();for(let k=0;k<hot.length;k+=3){x.moveTo(hot[k]+hot[k+2],hot[k+1]);x.arc(hot[k],hot[k+1],hot[k+2],0,6.2832)}x.fill()}}
function skLoop(now){skRaf=0;if(!skOn()||document.hidden)return;if(now-skLast>=100){skLast=now;skDraw((now-skT0)/1000)}if(!skStill.matches)skRaf=requestAnimationFrame(skLoop)}
function skApply(){if(!skOn()){cancelAnimationFrame(skRaf);skRaf=0;return}skConcrete();if(!skFA){skFA=skField(11,5);skFB=skField(503,4)}skSize();skLast=0;
  if(skStill.matches)skDraw(0);else if(!skRaf)skRaf=requestAnimationFrame(skLoop)}
{const _sg=setGlass;setGlass=function(k,q){_sg(k,q);skApply()}}
let skRT=0;addEventListener('resize',()=>{clearTimeout(skRT);skRT=setTimeout(()=>{skSize();skLast=0;if(skStill.matches)skDraw(0)},200)});
document.addEventListener('visibilitychange',skApply);
localStorage.glassV='concrete26';setGlass('concrete',true);
if(localStorage.jp!=='0'){localStorage.jp='0';try{decorateJP()}catch{}}
document.documentElement.classList.remove('calm');
skApply();

/* ================= v28: СКЛАД + объекты из tldraw ================= */
const CN_COLORS=['','#d9a441','#e2561d','#8c9a86','#7f93a3','#b4554b','#9a8f84','#c9c6be'];
LQ_COLORS.splice(0,LQ_COLORS.length,...CN_COLORS);COLORS.splice(0,COLORS.length,...CN_COLORS);
/* яркие чернила tldraw → краски склада */
const cnCv=document.createElement('canvas').getContext('2d'),cnMemo=new Map();
function cnInk(c){if(!c||/^var\(/.test(c))return c;if(cnMemo.has(c))return cnMemo.get(c);cnCv.fillStyle='#000';cnCv.fillStyle=c;const v=cnCv.fillStyle;let out=c;
  const m=/^#([0-9a-f]{6})$/i.exec(v);if(m){const n=parseInt(m[1],16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));
    let hh=0;if(mx!==mn){hh=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;hh=(hh*60+360)%360}
    out=s<.18?(l<.35||l>.6?'#d3d0c8':'#8a877f'):hh<18||hh>=335?'#b4554b':hh<40?'#e2561d':hh<70?'#d9a441':hh<170?'#8c9a86':hh<290?'#7f93a3':'#b4554b'}
  cnMemo.set(c,out);return out}
function cnRemap(root){if(!skOn()||!root.querySelectorAll)return;
  for(const p of root.querySelectorAll('.dpath,.rope,path[style],line[style]')){const s=p.style.stroke;if(s&&!s.startsWith('var(')){const k=cnInk(s);if(k!==s)p.style.stroke=k}}
  for(const t of root.querySelectorAll('.txt[style],.rt[style]')){const c=t.style.color;if(c){const k=cnInk(c);if(k!==c)t.style.color=k}}}
/* наклон, скотч, приоритет */
function cnTag(el){const id=el.dataset?.id;if(!id)return;const x=skHash(id+'t');el.style.setProperty('--tilt',(((x%25)-12)/10).toFixed(1)+'deg');el.style.setProperty('--tape',(((x>>>5)%9)-4)+'deg');el.style.setProperty('--tx0',(((x>>>9)%31)-15)+'px');
  const it=board()?.items?.[id];if(it?.prio)el.dataset.prio=it.prio;else delete el.dataset.prio;cnRemap(el)}
/* «принято»: чек-лист или канбан закрыт полностью */
function cnDone(){const b=board();if(!b)return;for(const el of document.querySelectorAll('#cards>.card')){const it=b.items[el.dataset.id];if(!it)continue;
  let d=false;try{d=(it.type==='todo'||it.type==='kanban')&&tasksOf(it).length>0&&progressOf(it,b)>=1}catch{}
  if(d)el.dataset.done='1';else delete el.dataset.done;if(it.prio)el.dataset.prio=it.prio;else delete el.dataset.prio}}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('card'))cnTag(n)}).observe($('#cards'),{childList:true});
document.querySelectorAll('#cards>.card').forEach(cnTag);
{const L=$('#links');if(L)new MutationObserver(()=>cnRemap(L)).observe(L,{childList:true,subtree:true})}
{const _pa=paintAll;paintAll=function(){_pa();if(skOn())cnDone()}}

/* ================= v32: больше звуков ================= */
Object.assign(SFX,{
  hover:()=>tone(2400,.018,{vol:.035,type:'sine'}),
  pop:()=>{tone(740,.07,{vol:.14,type:'triangle'});swoosh(.09,1200,2600,{vol:.05})},
  popx:()=>tone(620,.06,{vol:.1,to:480,type:'triangle'}),
  pick:()=>{tone(520,.05,{vol:.14,to:640,type:'triangle'});swoosh(.06,800,1600,{vol:.05})},
  place:()=>{tone(180,.09,{vol:.26,to:120,type:'sine'});tone(1400,.03,{vol:.05,at:.01})},
  zin:()=>tone(900,.05,{vol:.08,to:1200}),
  zout:()=>tone(900,.05,{vol:.08,to:680}),
  sel:()=>tone(1650,.03,{vol:.08,type:'triangle'}),
  link:()=>{tone(440,.08,{vol:.16,to:880});tone(1320,.12,{vol:.1,at:.07})},
  pen:()=>swoosh(.12,2200,3400,{vol:.05}),
  note:()=>{tone(988,.09,{vol:.1,type:'triangle'});tone(1318,.12,{vol:.07,at:.06,type:'triangle'})},
  sync:()=>{tone(660,.06,{vol:.07});tone(990,.09,{vol:.06,at:.05})},
  syncerr:()=>{tone(300,.12,{vol:.16,type:'triangle',to:220})},
  prio:()=>{tone(140,.12,{vol:.3,to:90});swoosh(.08,600,300,{vol:.1})},
  stamp:()=>{tone(110,.14,{vol:.34,to:70});swoosh(.05,3000,900,{vol:.12,at:.01})},
  color:()=>{[880,1108,1318].forEach((f,i)=>tone(f,.08,{vol:.07,at:i*.03,type:'triangle'}))},
  shutter:()=>{swoosh(.05,4000,1500,{vol:.18});swoosh(.05,1500,4000,{vol:.14,at:.07})},
  aigo:()=>{[330,415,494].forEach((f,i)=>tone(f,.35,{vol:.06,at:i*.08,atk:.05}))},
  aidone:()=>{[523,784,1046].forEach((f,i)=>tone(f,.3,{vol:.1,at:i*.06,type:'triangle'}))},
  type:()=>tone(1500+Math.random()*900,.014,{vol:.05,type:'square'}),
  enter:()=>{tone(620,.05,{vol:.12,type:'square'});tone(930,.06,{vol:.08,at:.04,type:'square'})},
  search:()=>swoosh(.16,700,2600,{vol:.1}),
  palette:()=>{[392,523,659,784].forEach((f,i)=>tone(f,.25,{vol:.08,at:i*.05,type:'triangle'}))}
});
{const _s=sfx;sfx=function(k){if(k==='hover'||k==='type'){if(localStorage.sfx==='0')return;try{sfxInit();if(sfxCtx.state==='suspended')return;sfxBus.out.gain.value=+(localStorage.sfxVol||.6)*.9;SFX[k]()}catch{}return}return _s(k)}}
let snHov=0;document.addEventListener('pointerover',e=>{const b=e.target.closest?.('#dock button,#top button,.pop button,.tile,.chip,.gsel button,.cnpal button');if(!b||b===snHov)return;snHov=b;sfx('hover')},true);
{const _m=menu;menu=function(...a){const r=_m.apply(this,a);sfx('pop');return r}}
{const _t=toast;toast=function(...a){const r=_t.apply(this,a);if(lqBootDone)sfx('note');return r}}
{let last='';const _ss=setSync;setSync=function(st,...a){const r=_ss.call(this,st,...a);if(st!==last){if(st==='ok'&&last==='busy')sfx('sync');else if(st==='err')sfx('syncerr');last=st}return r}}
{const _p=setPrio;setPrio=function(its,p,...a){const r=_p.call(this,its,p,...a);sfx(p?'prio':'popx');return r}}
{const _c=addConn;addConn=function(...a){const r=_c.apply(this,a);if(lqBootDone)sfx('link');return r}}
{const _cp=colorPop;colorPop=function(...a){const r=_cp.apply(this,a);sfx('pop');return r}}
document.addEventListener('click',e=>{if(e.target.closest?.('.pop.colors button,.cpop button,.swatches button'))sfx('color')},true);
{const _si=storeImage;storeImage=async function(...a){const r=await _si.apply(this,a);sfx('shutter');return r}}
{const _os=openSearch;openSearch=function(...a){sfx('search');return _os.apply(this,a)}}
{const _ar=aiRun;aiRun=async function(...a){sfx('aigo');await _ar.apply(this,a);sfx(wins.ai?._out&&!String(wins.ai._out.getAttribute?.('style')||'').includes('--bad')?'aidone':'err')}}
{const _sel=setSel;let ln=0;setSel=function(ids,...a){const r=_sel.call(this,ids,...a);const n=ids?.length||0;if(n&&n!==ln&&lqBootDone&&!document.body.classList.contains('dragging'))sfx('sel');ln=n;return r}}
/* перетаскивание, рисование, масштаб */
let snDrag=false;
new MutationObserver(()=>{const d=document.body.classList.contains('dragging');if(d&&!snDrag)sfx('pick');if(!d&&snDrag)sfx('place');snDrag=d}).observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('pointerdown',e=>{if(document.body.dataset.tool==='pen'&&e.target.closest?.('#vp,#cards'))sfx('pen')},true);
let snZ=0,snZt=0;document.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('#vp'))return;const t=performance.now();if(t-snZt<140)return;snZt=t;if(e.ctrlKey||e.metaKey||document.body.classList.contains('wheelzoom'))sfx(e.deltaY<0?'zin':'zout')},{passive:true,capture:true});
/* консоль: печатная машинка */
document.addEventListener('keydown',e=>{if(!e.target.closest?.('#cli'))return;if(e.key==='Enter')sfx('enter');else if(e.key.length===1||e.key==='Backspace')sfx('type')},true);
/* «принято» и приоритет на этикетках — штамп */
{const _d=cnDone;cnDone=function(){const before=new Set([...document.querySelectorAll('#cards>.card[data-done]')].map(e=>e.dataset.id));_d();
  if(lqBootDone)for(const e of document.querySelectorAll('#cards>.card[data-done]'))if(!before.has(e.dataset.id)){sfx('stamp');break}}}

/* ================= v32: палитра интерфейса ================= */
const CN_PAL={orange:['#e2561d','Сигнальный оранжевый'],yellow:['#e3b23c','Жёлтая разметка'],khaki:['#8fa86a','Хаки'],steel:['#6f9ec4','Холодная сталь'],rust:['#c2453a','Ржавчина'],bone:['#d3d0c8','Кость — без цвета']};
window.cnHot='226,86,29';
function cnApplyPal(k,loud){if(!CN_PAL[k])k='orange';localStorage.cnPal=k;const c=CN_PAL[k][0],r=document.documentElement.style;r.setProperty('--orn',c);r.setProperty('--acc',c);
  window.cnHot=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(',');document.querySelector('meta[name=theme-color]')?.setAttribute('content','#1f1f1e');
  document.querySelectorAll('.cnpal button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));skLast=0;if(loud){sfx('palette');toast('Цвет: '+CN_PAL[k][1])}}
cnApplyPal(localStorage.cnPal||'orange');
(()=>{const host=$('#sName')?.nextElementSibling;if(!host)return;const box=h('div',{},h('label',{},'Цвет интерфейса'),h('div',{className:'cnpal'},...Object.entries(CN_PAL).map(([k,[c,l]])=>{
  const b=h('button',{type:'button',title:l,onclick:()=>cnApplyPal(k,true)},h('i',{style:`background:${c}`}),h('span',{},l));b.dataset.k=k;return b})));host.after(box);cnApplyPal(localStorage.cnPal||'orange')})();

/* ================= v32: номера карточек со смыслом ================= */
/* № — порядковый номер карточки на доске (по времени создания, не меняется); иероглиф — состояние */
const CN_K={'急':'срочно — важность «Необходимо»','遅':'просрочено — дедлайн или срок задачи прошёл','済':'готово — все задачи закрыты','新':'новая — создана за последние сутки'};
const cnNumbered=it=>it&&!it.del&&!it.type.startsWith('_')&&!['draw','pin'].includes(it.type);
function cnNumber(b){if(!b)return;let max=0;const need=[],seen=new Set();const all=Object.values(b.items||{}).filter(cnNumbered).sort((a,c)=>(a.cat||a.at||0)-(c.cat||c.at||0)||(a.id<c.id?-1:1));
  for(const it of all){if(it.no&&!seen.has(it.no)){seen.add(it.no);max=Math.max(max,it.no)}else need.push(it)}
  if(!need.length)return;need.sort((a,c)=>(a.cat||a.at||0)-(c.cat||c.at||0)||(a.id<c.id?-1:1));for(const it of need)it.no=++max;touch(b)}
const cnToday=()=>new Date().toISOString().slice(0,10);
function cnTasks(it){return it.type==='todo'?(it.rows||[]):it.type==='kanban'?(it.cols||[]).flatMap(c=>c.tasks||[]):[]}
function cnState(it,b){if(it.prio==='must')return'急';const td=cnToday();
  if((it.type==='deadline'&&it.date&&it.date<td)||cnTasks(it).some(t=>t.due&&!t.done&&t.due<td))return'遅';
  try{if((it.type==='todo'||it.type==='kanban')&&tasksOf(it).length&&progressOf(it,b)>=1)return'済'}catch{}
  if(it.cat&&Date.now()-it.cat<864e5)return'新';return''}
function cnMark(el,it,b){if(!it)return;el.dataset.n=String(it.no||0).padStart(3,'0');const k=cnState(it,b);el.dataset.k=k?k+' ':''}
{const _ct=cnTag;cnTag=function(el){_ct(el);const b=board();cnMark(el,b?.items?.[el.dataset.id],b)}}
{const _pa=paintAll;paintAll=function(){const b=board();cnNumber(b);_pa();if(skOn()&&b)for(const el of document.querySelectorAll('#cards>.card')){const it=b.items[el.dataset.id];cnMark(el,it,b)}}}
const cnByNo=n=>{const b=board();return Object.values(b?.items||{}).find(i=>cnNumbered(i)&&i.no===+n)};

/* ================= v32: консоль ================= */
delete CMDS.theme;delete CMDS.accent;delete CMDS.art;
Object.assign(CMDS,{cards:'карточки доски с номерами и состоянием',go:'go <№> или #<№> — показать карточку',done:'done <№> — закрыть все задачи в карточке',prio:'prio <№> must|should|nope|0 — важность',
  del:'del <№> — удалить карточку (Ctrl+Z вернёт)',legend:'что значат номера и иероглифы',color:'color '+Object.keys(CN_PAL).join('|')+' — цвет интерфейса',
  ai:'ai <вопрос> — спросить ИИ о доске',agent:'agent '+Object.keys(AI_PROV).join('|')+' [модель] — выбрать ИИ'});
{const _run=cliRun;cliRun=function(line){const raw=line.trim();let[c,...rest]=raw.split(/\s+/);c=(c||'').toLowerCase();let arg=rest.join(' ');
  if(/^#\d+$/.test(c)){arg=c.slice(1);c='go'}
  const H=['cards','go','done','prio','del','legend','color','ai','agent','theme','accent','mood','art'];if(!H.includes(c))return _run(line);
  CLI.hist.unshift(raw);CLI.hist=CLI.hist.slice(0,60);localStorage.cliHist=JSON.stringify(CLI.hist);CLI.hi=-1;cliPrint(cliPs()+' '+raw,'m');
  const out=(t,cls)=>cliPrint(t,cls),b=board(),need=()=>{const it=cnByNo(rest[0]??arg);if(!it){out('нет карточки №'+(rest[0]??arg)+' — cards покажет список','e');sfx('err')}return it};
  try{switch(c){
    case'cards':{const its=Object.values(b.items).filter(cnNumbered).sort((x,y)=>x.no-y.no);if(!its.length){out('на доске нет карточек','e');break}
      for(const i of its){const k=cnState(i,b);out(`  ${String(i.no).padStart(3,'0')} ${k||'·'}  ${(TYPES[i.type]?.name||i.type).padEnd(10)} ${cardLabel(i).replace(/^[^:]+:\s*/,"").replace(/\s+/g," ").slice(0,52)}`,k==='急'||k==='遅'?'e':k==='済'?'m':'')}
      out('go <№> — показать · legend — что значат иероглифы','m');break}
    case'go':{const it=need();if(!it)break;focusCard(it.id);setSel([it.id]);out('→ №'+it.no+' '+cardLabel(it).slice(0,50),'a');break}
    case'done':{const it=need();if(!it)break;if(it.type==='todo'){edit(it,()=>{for(const r of it.rows||[])r.done=true});rerenderCard(it.id);out('済 №'+it.no+' — все задачи закрыты','a')}
      else if(it.type==='kanban'){const cols=it.cols||[];const L=cols[cols.length-1];if(!L){out('в канбане нет колонок','e');break}edit(it,()=>{for(const col of cols.slice(0,-1)){L.tasks.push(...(col.tasks||[]));col.tasks=[]}});rerenderCard(it.id);out('済 №'+it.no+' — всё перенесено в «'+(L.title||'последнюю колонку')+'»','a')}
      else{out('done работает для чек-листов и канбанов','e');sfx('err')}paintAll();break}
    case'prio':{const it=cnByNo(rest[0]);if(!it){out('prio <№> must|should|nope|0','e');break}const p=rest[1];if(!['must','should','nope','0'].includes(p)){out('важность: must | should | nope | 0','e');break}
      setPrio([it],p==='0'?null:p);out('№'+it.no+' → '+(p==='0'?'без оценки':prioL(p)),'a');break}
    case'del':{const it=need();if(!it)break;setSel([it.id]);deleteSel();out('✕ №'+it.no+' удалена · Ctrl+Z вернёт','a');break}
    case'legend':out('НОМЕРА','a');out('  № — порядковый номер карточки на этой доске: по времени создания, не меняется и не повторяется.');out('  Он же стоит в штрихкоде P-№. Обращайтесь по нему: go 12, done 12, prio 12 must.');
      out('ИЕРОГЛИФЫ — СОСТОЯНИЕ','a');for(const[k,v]of Object.entries(CN_K))out(`  ${k}  ${v}`);out('  без знака — всё спокойно','m');break;
    case'color':case'theme':case'accent':case'mood':{if(!CN_PAL[arg]){out('color '+Object.keys(CN_PAL).join(' | '),'e');break}cnApplyPal(arg,true);out('цвет: '+CN_PAL[arg][1],'a');break}
    case'art':{if(!arg){out('art <текст>','e');break}addDotQuick({type:'text',v:arg},{pal:'amber',cols:Math.min(180,Math.max(60,arg.length*14)),cell:6});out('▦ точечный арт: '+arg,'a');break}
    case'agent':{const p=(rest[0]||'').toLowerCase();if(!AI_PROV[p]){const c0=aiCfg();out('сейчас: '+c0.P.l+' · '+c0.model,'a');out('agent '+Object.keys(AI_PROV).join(' | ')+' [модель]','m');break}
      const st=aiStore();st.prov=p;if(rest[1])st.models[p]=rest[1];localStorage.ai=JSON.stringify(st);const c1=aiCfg();out('ИИ: '+c1.P.l+' · '+c1.model+(c1.key?'':' — добавьте ключ в настройках'),c1.key?'a':'e');break}
    case'ai':{if(!arg){out('ai <вопрос>','e');break}const c2=aiCfg();if(!c2.key){out('ИИ не подключён — настройки или agent <сервис>','e');break}out('… '+c2.P.l+' думает','m');sfx('aigo');
      aiCall({text:`${outline(board())}\n\nВопрос: ${arg}\nОтветь коротко, до 8 строк, без markdown.`}).then(t=>{for(const l of String(t).split('\n'))if(l.trim())out('  '+l.replace(/\*\*/g,''));sfx('aidone')}).catch(e=>{out(e.message,'e');sfx('err')});break}
  }}catch(err){out('ошибка: '+err.message,'e')}}}

/* ================= v32: права доступа к доскам ================= */
/* Права хранятся в самой доске (скрытая запись «acl») и наследуются поддосками.
   Работают внутри Partitura: GitHub даёт соавтору доступ ко всему репозиторию, поэтому это защита от случайных правок, а не секретность. */
const ROLES={admin:'Админ — меняет права',edit:'Редактор',view:'Только просмотр',none:'Нет доступа'};
let ghLogin=(()=>{try{const g=JSON.parse(localStorage.ghLogin||'{}');return g.t===(cfg.token||'').slice(-6)?g.l:''}catch{return''}})();
async function aclWhoAmI(){if(!cfg.token)return'';if(ghLogin)return ghLogin;try{const r=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json'}});
  if(r.ok){ghLogin=((await r.json()).login||'').toLowerCase();localStorage.ghLogin=JSON.stringify({t:cfg.token.slice(-6),l:ghLogin});aclRefresh()}}catch{}return ghLogin}
const aclItem=b=>{const a=b?.items?.acl;return a&&!a.del&&a.type==='_acl'?a:null};
function aclOf(b){let x=b,i=0;while(x&&i++<20){const a=aclItem(x);if(a)return{a,from:x};x=x.parent&&boards[x.parent]}return null}
const aclOwner=()=>!cfg.token||!cfg.owner||(ghLogin&&ghLogin===cfg.owner.toLowerCase());
function myRole(b){if(aclOwner())return'owner';if(!ghLogin)return'edit';const f=aclOf(b);if(!f)return'edit';return f.a.roles?.[ghLogin]||f.a.def||'edit'}
const canManage=b=>['owner','admin'].includes(myRole(b)),canEdit=b=>['owner','admin','edit'].includes(myRole(b)),canSee=b=>myRole(b)!=='none';
/* только просмотр: ничего не сохраняется и не отправляется */
{const _t=touch;touch=function(b,...a){if(b&&!canEdit(b)&&!touch.force)return;return _t.call(this,b,...a)}}
function aclRO(){const b=board();const ro=!!b&&!canEdit(b);document.body.classList.toggle('ro',ro);if(ro){for(const e of document.querySelectorAll('#cards [contenteditable]'))e.contentEditable='false';
  for(const e of document.querySelectorAll('#cards :is(input,textarea,select,button.cb)'))e.disabled=true}const t=$('#boardTitle');if(t)t.readOnly=ro;$('#roBadge')?.toggleAttribute('hidden',!ro)}
{const _pa=paintAll;paintAll=function(){_pa();aclRO()}}
{const _cd=cardDown;cardDown=function(e,...a){if(document.body.classList.contains('ro')&&e.button!==1){e.stopPropagation();return}return _cd.call(this,e,...a)}}
const roBlock=e=>{if(!document.body.classList.contains('ro'))return;if(e.target.closest?.('dialog,#cli,.win,#drawer,#search,input:not(#cards input)'))return;e.preventDefault();e.stopImmediatePropagation()};
for(const ev of['paste','drop','dblclick'])addEventListener(ev,roBlock,true);
addEventListener('contextmenu',e=>{if(e.target.closest?.('#vp,#cards'))roBlock(e)},true);
addEventListener('keydown',e=>{if(!document.body.classList.contains('ro')||e.target.closest?.('input,textarea,[contenteditable=true],dialog,#cli'))return;
  const k=e.key.toLowerCase();if(['delete','backspace'].includes(k)||((e.ctrlKey||e.metaKey)&&['v','d','z','y','x'].includes(k))||(!e.ctrlKey&&!e.metaKey&&!e.altKey&&k.length===1&&!['1','0','+','-','=','`','ё'].includes(k)&&!(e.shiftKey&&k==='!'))){e.preventDefault();e.stopImmediatePropagation()}},true);
(()=>{const t=$('#boardTitle');if(t)t.after(h('span',{id:'roBadge',hidden:true,title:'Владелец доски дал вам доступ только на просмотр'},'только просмотр'))})();
/* нет доступа: доска не показывается и не открывается */
{const _o=openBoard;openBoard=function(id,...a){const b=boards[id];if(b&&!canSee(b)){toast('Нет доступа к доске «'+(b.title||'')+'»');const n=Object.values(boards).find(o=>!o.deleted&&canSee(o));if(n&&n.id!==id)return _o.call(this,n.id,...a);return}return _o.call(this,id,...a)}}
{const _rl=renderBoardList;renderBoardList=function(...a){const r=_rl.apply(this,a);for(const el of document.querySelectorAll('#blist .bi[data-bid]')){const b=boards[el.dataset.bid];if(!b)continue;const ro=myRole(b);
  if(ro==='none'){el.remove();continue}if(ro==='view'){const s=el.querySelector('small');if(s&&!s.querySelector('.rol'))s.prepend(h('span',{className:'rol'},'просмотр · '))}
  if(aclItem(b)&&canManage(b)){const s=el.querySelector('small');if(s&&!s.querySelector('.rol'))s.prepend(h('span',{className:'rol'},'свои права · '))}}return r}}
function aclRefresh(){try{renderBoardList();aclRO();const b=board();if(b&&!canSee(b))openBoard(b.id)}catch{}}
/* окно «Доступ» */
let aclPeople=null;
async function aclCollaborators(){if(aclPeople)return aclPeople;aclPeople=[];if(!cfg.token)return aclPeople;
  try{const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/collaborators?per_page=100`,{headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json'}});
    if(r.ok)aclPeople=(await r.json()).map(u=>u.login.toLowerCase())}catch{}return aclPeople}
function aclSet(b,fn){let a=aclItem(b);if(!a){const inh=aclOf(b)?.a;a=b.items.acl={id:'acl',type:'_acl',def:inh?.def||'edit',roles:{...(inh?.roles||{})}}}fn(a);a.at=now();if(me())a.by=me();
  touch.force=true;try{touch(b)}finally{touch.force=false}renderBoardList();aclRO();sfx('stamp')}
function openAccess(b){openWin('acl','Доступ: '+(b.title||'доска'),body=>renderAccess(body,b))}
async function renderAccess(body,b){const own=(cfg.owner||'').toLowerCase();
  if(!cfg.token){body.append(h('div',{className:'empty'},'Права нужны только для общей работы. Сначала настройте синхронизацию с GitHub в настройках.'));return}
  if(!canManage(b)){body.append(h('div',{className:'empty'},'Ваш доступ: '+(ROLES[myRole(b)]||'Владелец')+'. Менять права может владелец или админ доски.'));return}
  const f=aclOf(b),a=f?.a,own2=aclItem(b);const people=[...new Set([...(await aclCollaborators()),...Object.keys(a?.roles||{})])].filter(p=>p&&p!==own).sort();
  const sel=(v,on,withInh)=>{const s=h('select',{onchange:e=>on(e.target.value)},...(withInh?[h('option',{value:''},'как у остальных')]:[]),...Object.entries(ROLES).map(([k,l])=>h('option',{value:k},l)));s.value=v??'';return s};
  const rer=()=>{body.textContent='';renderAccess(body,b)};
  body.append(h('div',{className:'muted',style:'line-height:1.45;margin-bottom:10px'},f&&f.from!==b?`Сейчас права наследуются от доски «${f.from.title}». Любое изменение здесь создаст для этой доски свои права.`:own2?'У этой доски свои права. Поддоски без своих прав получают эти.':'Пока все соавторы репозитория могут редактировать эту доску.'));
  body.append(h('div',{className:'sec'},'Все остальные соавторы'),h('div',{className:'inrow'},sel(a?.def||'edit',v=>aclSet(b,x=>x.def=v)&&0||rer())));
  body.append(h('div',{className:'sec'},'Люди'),h('div',{className:'aclrow'},h('b',{},cfg.owner),h('span',{className:'muted'},'Владелец — всегда полный доступ')));
  for(const p of people)body.append(h('div',{className:'aclrow'},h('b',{},p),sel(a?.roles?.[p]??'',v=>{aclSet(b,x=>{if(v)x.roles[p]=v;else delete x.roles[p]});rer()},true)));
  if(!people.length)body.append(h('div',{className:'muted',style:'padding:4px 0 8px'},'Соавторов пока нет. Добавьте их в репозитории на GitHub: Settings → Collaborators, или впишите логин ниже.'));
  const inp=h('input',{placeholder:'Логин GitHub, например friend42'});
  body.append(h('div',{className:'inrow',style:'margin-top:8px'},inp,h('button',{className:'btn pri sm',onclick:()=>{const l=inp.value.trim().replace(/^@/,'').toLowerCase();if(!l)return;aclSet(b,x=>x.roles[l]=x.roles[l]||'edit');rer()}},'Добавить')));
  if(own2&&b.parent)body.append(h('div',{style:'margin-top:10px'},h('button',{className:'btn sm',onclick:()=>{own2.del=true;own2.at=now();touch.force=true;try{touch(b)}finally{touch.force=false}renderBoardList();aclRO();rer()}},'Наследовать права от родительской доски')));
  body.append(h('div',{className:'muted',style:'margin-top:12px;line-height:1.45;font-size:11px'},'Права действуют в Partitura: «Только просмотр» не даст менять доску, «Нет доступа» скроет её. Но GitHub выдаёт соавтору доступ ко всему репозиторию сразу, поэтому технически он может прочитать любую доску напрямую на GitHub. Для настоящей секретности нужен отдельный репозиторий.'))}
{const _bm=boardMenu;boardMenu=function(x,y,b){if(!cfg.token)return _bm.call(this,x,y,b);if(!canManage(b)){return menu(x,y,[{head:'Ваш доступ: '+(ROLES[myRole(b)]||'')},{icon:'user',label:'Подробнее…',fn:()=>openAccess(b)}])}
  _bm.call(this,x,y,b);const m=[...document.querySelectorAll('.pop:not(.closing)')].pop();if(!m)return;const btn=h('button',{innerHTML:ic('user',17)+'<span>Доступ…<small>Кто может видеть и менять эту доску</small></span>',onclick:()=>{closePops();openAccess(b)}});m.prepend(btn);return m}}
CMDS.access='access — права доступа к текущей доске';
{const _run=cliRun;cliRun=function(line){if(line.trim().toLowerCase()!=='access')return _run(line);cliPrint(cliPs()+' access','m');const b=board();
  cliPrint('ваш доступ: '+(myRole(b)==='owner'?'владелец':ROLES[myRole(b)]),'a');const f=aclOf(b);if(!f){cliPrint('  все соавторы — редакторы');return}cliPrint('  остальные: '+ROLES[f.a.def||'edit']);for(const[p,r]of Object.entries(f.a.roles||{}))cliPrint(`  ${p.padEnd(16)} ${ROLES[r]}`);if(f.from!==b)cliPrint('  (наследуется от «'+f.from.title+'»)','m')}}
aclWhoAmI();

/* ================= v34: разделы — название влезает, Alt/Ctrl — двигать без содержимого ================= */
function fitFrameTitles(){for(const i of document.querySelectorAll('#cards .t-frame .ttl')){i.style.fontSize='';if(!skOn())continue;let fs=parseFloat(getComputedStyle(i).fontSize)||32;
  while(i.scrollWidth>i.clientWidth+1&&fs>13){fs-=1;i.style.fontSize=fs+'px'}i.title=i.value}
  for(const h of document.querySelectorAll('#cards .t-frame>.hd'))h.title='Тяните — вместе с содержимым. Alt или Ctrl — только сам раздел'}
{const _pa=paintAll;paintAll=function(){_pa();fitFrameTitles()}}
document.addEventListener('input',e=>{if(e.target.matches?.('.t-frame .ttl'))fitFrameTitles()},true);
addEventListener('resize',()=>setTimeout(fitFrameTitles,100));document.fonts?.ready.then(()=>setTimeout(fitFrameTitles,50));

/* v36: класс подложки раздела */
{const _pl=place;place=function(el,it,...a){const r=_pl.call(this,el,it,...a);if(el&&it?.type==='frame')el.classList.toggle('filled',!!it.fill);return r}}
document.querySelectorAll('#cards>.card.t-frame').forEach(el=>{const it=board()?.items[el.dataset.id];if(it)el.classList.toggle('filled',!!it.fill)});

/* ================= v37: правый клик по выделенному тексту — форматирование ================= */
document.addEventListener('contextmenu',e=>{const ed=e.target.closest?.('#cards [contenteditable]');if(!ed||ed.contentEditable==='false')return;const sel=getSelection();
  if(!sel.rangeCount||sel.isCollapsed||!ed.contains(sel.anchorNode))return;e.preventDefault();e.stopImmediatePropagation();
  const range=sel.getRangeAt(0).cloneRange(),card=ed.closest('.card'),it=board()?.items[card?.dataset.id];const rich=ed.contentEditable==='true';
  const run=(cmd,v)=>{ed.focus();const s=getSelection();s.removeAllRanges();s.addRange(range);document.execCommand(cmd,false,v);ed.dispatchEvent(new Event('input',{bubbles:true}));sfx('tick')};
  const items=[{head:'Выделенный текст'}];
  if(rich)items.push({icon:'bold',label:'Жирный',sub:'Ctrl+B',fn:()=>run('bold')},{icon:'text',label:'Курсив',sub:'Ctrl+I',fn:()=>run('italic')},{icon:'text',label:'Подчёркнутый',sub:'Ctrl+U',fn:()=>run('underline')},
    {icon:'text',label:'Зачёркнутый',fn:()=>run('strikeThrough')},{icon:'list',label:'Список',fn:()=>run('insertUnorderedList')},{icon:'list',label:'Нумерованный список',fn:()=>run('insertOrderedList')},{icon:'x',label:'Убрать оформление',fn:()=>run('removeFormat')},'-');
  items.push({icon:'copy',label:'Копировать',sub:'Ctrl+C',fn:()=>run('copy')},{icon:'copy',label:'Вырезать',sub:'Ctrl+X',fn:()=>run('cut')});
  if(it&&TXT_T.has(it.type))items.push('-',{icon:'text',label:rich?'Шрифт и размер всей карточки…':'Шрифт, размер и стиль карточки…',sub:rich?'':'В этой карточке оформление общее для всего текста',fn:()=>{setSel([it.id]);textPop(card,[it])}});
  menu(e.clientX,e.clientY,items)},true);

/* ================= v40: видео ================= */
const VID_MAX=25e6;
const isVideoFile=f=>!!f&&(f.type?.startsWith('video/')||/\.(mp4|m4v|webm|mov|ogv|mkv)$/i.test(f.name||''));
async function addVideoFile(f,x,y){try{toast('Добавляю видео…');
  const ext=((f.name||'').match(/\.(mp4|m4v|webm|mov|ogv|mkv)$/i)?.[1]||(f.type.split('/')[1]||'mp4')).toLowerCase().replace('quicktime','mov');
  const hash=hex(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())).slice(0,32)+'.'+ext;await idb.put('images',hash,new Blob([f],{type:f.type||mimeOf(hash)}));
  const ar=await new Promise(r=>{const v=document.createElement('video');v.preload='metadata';v.muted=true;v.onloadedmetadata=()=>{r(v.videoHeight&&v.videoWidth?v.videoHeight/v.videoWidth:9/16);URL.revokeObjectURL(v.src)};v.onerror=()=>r(9/16);v.src=URL.createObjectURL(f)});
  const local=f.size>VID_MAX;const w=ar>1.2?280:420;if(x==null)[x,y]=spotNear(w);
  const it=addItem({type:'video',img:hash,ar,w,title:(f.name||'видео').replace(/\.[^.]+$/,''),...(local?{local:true}:{}),noFocus:true},x,y);sfx('shutter');
  if(local)toast('Видео больше 25 МБ — оно останется только на этом устройстве, соавторы его не увидят');return it}
  catch(err){console.error(err);toast('Не удалось добавить видео')}}
function fillVideo(it,el,bd){const wrap=h('div',{className:'vw'});const v=h('video',{controls:true,preload:'metadata',playsInline:true});
  v.addEventListener('pointerdown',e=>e.stopPropagation());v.addEventListener('play',()=>{for(const o of document.querySelectorAll('#cards video'))if(o!==v)o.pause()});
  imgURL(it.img).then(u=>{if(u){v.src=u;if(it.t)v.currentTime=it.t}else wrap.replaceChildren(h('div',{className:'vmiss',style:`aspect-ratio:${1/(it.ar||.5625)}`},it.local?'Видео хранится только на устройстве, где его добавили':'Видео ещё загружается с GitHub…'))});
  wrap.append(v);const ttl=h('input',{value:it.title||'',placeholder:'Название',oninput:e=>edit(it,{title:e.target.value})});
  bd.append(wrap,h('div',{className:'vt'},ttl,it.local?h('span',{className:'loc',title:'Больше 25 МБ — не отправляется в репозиторий'},'только здесь'):null))}

/* v42: совместная работа не зависит от того, прошла ли синхронизация файлов */
{const _ss2=setSync;setSync=function(st,...a){const r=_ss2.call(this,st,...a);if(st==='err'&&cfg.token&&liveOn())setTimeout(rtStart,500);return r}}
setTimeout(()=>{if(cfg.token&&liveOn())rtStart()},2500);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&cfg.token&&liveOn()){if(!RT.on)rtStart();else rtHello()}});
CMDS.live='live — состояние совместной работы · live restart — переподключиться';
{const _run=cliRun;cliRun=function(line){const L=line.trim().toLowerCase();if(L!=='live'&&L!=='live restart')return _run(line);cliPrint(cliPs()+' '+L,'m');
  if(!cfg.token){cliPrint('синхронизация не настроена','e');return}if(!liveOn()){cliPrint('живая работа выключена в настройках','e');return}
  const ps=[...RT.peers.values()];cliPrint('канал: '+(RT.on?'подключён':'нет'),RT.on?'a':'e');cliPrint('участники: '+(ps.length?ps.map(p=>(p.name||'гость')+(p.dc?.readyState==='open'?' ✓ на связи':' … подключается')).join(', '):'пока никого — подождите 5–10 секунд'),ps.length?'a':'m');
  if(L==='live restart'){cliPrint('переподключаюсь…','m');rtStop();setTimeout(rtStart,300)}else if(!ps.some(p=>p.dc?.readyState==='open'))cliPrint('не соединяется дольше минуты? live restart','m')}}

/* ================= v43: слияние одновременных правок ================= */
/* Раньше карточка целиком бралась у того, кто сохранил позже, и правки второго пропадали.
   Теперь сливаем по полям, по строкам чек-листа, по задачам и колонкам канбана и по строкам текста. */
const CM_SKIP=new Set(['id','at','ft','by']);
const cmJ=v=>JSON.stringify(v??null);
const cmClone=v=>v==null?v:JSON.parse(JSON.stringify(v));
const CM_SNAP=new WeakMap(),CM_BASE=new Map();
const cmKey=(bid,id)=>bid+'|'+id;
function cmSnap(it){const s={};for(const k of Object.keys(it))if(!CM_SKIP.has(k))s[k]=cmJ(it[k]);CM_SNAP.set(it,s)}
function cmSetBase(bid,it){if(it&&it.id)CM_BASE.set(cmKey(bid,it.id),cmClone(it))}
/* какие поля изменились — отмечаем время поля */
{const _st=stamp;stamp=function(it,...a){const prev=CM_SNAP.get(it);if(prev){const t=hlc();const keys=new Set([...Object.keys(it),...Object.keys(prev)]);
    for(const k of keys){if(CM_SKIP.has(k))continue;if(cmJ(it[k])!==(prev[k]??'null'))(it.ft??={})[k]=t}}
  const r=_st.call(this,it,...a);cmSnap(it);return r}}
function cmSnapBoard(){const b=board();if(!b)return;for(const it of Object.values(b.items))if(it&&!CM_SNAP.has(it)){cmSnap(it);if(!CM_BASE.has(cmKey(b.id,it.id)))cmSetBase(b.id,it)}}
{const _pa=paintAll;paintAll=function(){_pa();cmSnapBoard()}}
/* текст: три версии, сливаем по строкам */
const CM_SPLIT=/(<br\s*\/?>|<\/div>|<\/li>|<\/p>|\n)/i;
function cmText(base,mine,theirs,mineNewer){if(mine===theirs)return mine;if(base==null)return mineNewer?mine:theirs;if(mine===base)return theirs;if(theirs===base)return mine;
  const sp=s=>String(s).split(CM_SPLIT);const B=sp(base),M=sp(mine),T=sp(theirs);
  if(M.length===B.length&&T.length===B.length)return B.map((b,i)=>M[i]===b?T[i]:T[i]===b?M[i]:mineNewer?M[i]:T[i]).join('');
  /* строки добавлены в разных местах: общее начало и конец, середины склеиваем */
  let p=0;while(p<B.length&&M[p]===B[p]&&T[p]===B[p])p++;let s=0;while(s<B.length-p&&M[M.length-1-s]===B[B.length-1-s]&&T[T.length-1-s]===B[B.length-1-s])s++;
  const bm=B.slice(p,B.length-s).join(''),mm=M.slice(p,M.length-s).join(''),tm=T.slice(p,T.length-s).join('');
  /* склеиваем только две независимые вставки; если правили одно и то же или одна версия — старая копия другой, берём одну, иначе текст дублируется */
  const txt=a=>a.filter(x=>x&&!CM_SPLIT.test(x)).map(x=>x.replace(/<[^>]*>/g,'').trim()).filter(Boolean);
  const Mt=txt(M.slice(p,M.length-s)),Tt=txt(T.slice(p,T.length-s));
  const overlap=Mt.some(a=>Tt.some(b=>a.startsWith(b)||b.startsWith(a)));
  const mid=mm===bm?tm:tm===bm?mm:mm.includes(tm)?mm:tm.includes(mm)?tm:(bm||overlap)?(mineNewer?mm:tm):(mineNewer?mm+tm:tm+mm);return M.slice(0,p).join('')+mid+M.slice(M.length-s).join('')}
/* списки с id: строки чек-листа, задачи, колонки */
function cmList(base,mine,theirs,mineNewer,sub){mine=mine||[];theirs=theirs||[];const bm=new Map((base||[]).map(x=>[x.id,x])),mm=new Map(mine.map(x=>[x.id,x])),tm=new Map(theirs.map(x=>[x.id,x]));
  const out=[],seen=new Set();const one=(m,t)=>{const bb=bm.get(m.id);if(cmJ(m)===cmJ(t))return m;const r={};for(const k of new Set([...Object.keys(m),...Object.keys(t)])){
      if(sub&&k===sub){r[k]=cmList(bb?.[k],m[k],t[k],mineNewer);continue}const bv=bb?.[k],mv=m[k],tv=t[k];
      r[k]=cmJ(mv)===cmJ(tv)?mv:bb&&cmJ(mv)===cmJ(bv)?tv:bb&&cmJ(tv)===cmJ(bv)?mv:typeof mv==='string'&&typeof tv==='string'?cmText(bv,mv,tv,mineNewer):mineNewer?mv:tv;if(r[k]===undefined)delete r[k]}return r};
  const keep=(x,other)=>{if(other)return true;if(!bm.has(x.id))return true;/* был в базе, у другого удалён */return false};
  /* порядок берём у того, кто правил позже; чужие новые строки вставляем на их место */
  const [A,Bm,Am]=mineNewer?[mine,tm,mm]:[theirs,mm,tm];const Bl=mineNewer?theirs:mine;
  for(const x of A){if(seen.has(x.id))continue;const o=Bm.get(x.id);if(!keep(x,o))continue;seen.add(x.id);out.push(o?(mineNewer?one(x,o):one(o,x)):x)}
  Bl.forEach((x,i)=>{if(seen.has(x.id))return;if(!keep(x,Am.get(x.id)))return;seen.add(x.id);const prev=Bl[i-1];const at=prev?out.findIndex(y=>y.id===prev.id):-1;out.splice(at+1,0,x)});
  return out}
function cmMerge(li,ri,bid){if(!li)return cmClone(ri);if(!ri)return li;if(cmJ(li)===cmJ(ri))return li;
  const base=CM_BASE.get(cmKey(bid,li.id)),lf=li.ft||{},rf=ri.ft||{},la=li.at||0,ra=ri.at||0;const r={id:li.id};
  for(const k of new Set([...Object.keys(li),...Object.keys(ri)])){if(CM_SKIP.has(k))continue;const lv=li[k],rv=ri[k];
    if(cmJ(lv)===cmJ(rv)){if(lv!==undefined)r[k]=lv;continue}
    const lt=lf[k]??(k in li?la:0),rt=rf[k]??(k in ri?ra:0),mineNewer=lt>=rt;let v;
    if(base&&cmJ(base[k])===cmJ(rv))v=lv;else if(base&&cmJ(base[k])===cmJ(lv))v=(rf[k]??0)>=(base.ft?.[k]??0)?rv:lv;/* устаревший снимок (например, с GitHub) не откатывает свежую правку */
    else if(k==='rows')v=cmList(base?.rows,lv,rv,mineNewer);
    else if(k==='cols'){v=cmList(base?.cols,lv,rv,mineNewer,'tasks');const s=new Set();for(const c of v)c.tasks=(c.tasks||[]).filter(t=>!s.has(t.id)&&s.add(t.id))}
    else if(typeof lv==='string'&&typeof rv==='string'&&['html','text','title','cap','label'].includes(k))v=cmText(base?.[k],lv,rv,mineNewer);
    else v=mineNewer?lv:rv;if(v!==undefined)r[k]=v}
  r.at=Math.max(la,ra);const ft={...lf};for(const[k,t]of Object.entries(rf))ft[k]=Math.max(ft[k]||0,t);if(Object.keys(ft).length)r.ft=ft;const by=ra>la?ri.by:li.by;if(by)r.by=by;return r}
/* применить слияние к доске; true — если что-то поменялось */
function cmMergeInto(items,k,ri,bid){const li=items[k];if(ri){hlcSee(ri.at);for(const t of Object.values(ri.ft||{}))hlcSee(t)}const m=cmMerge(li,ri,bid);let changed=false;
  if(!li){items[k]=m;changed=true}else if(cmJ(li)!==cmJ(m)){for(const x of Object.keys(li))delete li[x];Object.assign(li,m);changed=true}
  cmSetBase(bid,items[k]);if(changed)cmSnap(items[k]);return changed}
/* после отправки своих правок другу или на GitHub это и есть общая версия */
{const _f=rtFlush;rtFlush=function(){for(const[bid,id]of RT.q.values()){const it=boards[bid]?.items[id];if(it)cmSetBase(bid,it)}return _f.apply(this,arguments)}}
{const _sb=syncBoard;syncBoard=async function(id,...a){const r=await _sb.call(this,id,...a);const b=boards[id];if(b&&meta.pushed[id]===(b.rev||0))for(const it of Object.values(b.items))cmSetBase(id,it);return r}}
/* живые правки от друга — через слияние */
{const _rd=rtData;rtData=function(pid,p,m){
  if(m.t==='items'){const b=boards[m.b];if(!b)return;const ch=[];for(const ri of m.items)if(cmMergeInto(b.items,ri.id,ri,b.id))ch.push(ri.id);if(!ch.length)return;persist(b);
    if(m.b===cur){const ae=document.activeElement?.closest?.('.card');refreshItems(ch);for(const id of ch){const el=elOf(id);if(el&&el===ae&&el.dataset.stale){cmRefreshEditing(el,b.items[id])}}}return}
  if(m.t==='typing'){if(m.b===cur)cmTyping(m.id,p.name||m.name);return}
  return _rd.call(this,pid,p,m)}}
/* если я печатаю в карточке, которую друг тоже поменял — обновляю текст, не сбивая курсор, когда это безопасно */
function cmRefreshEditing(el,it){const ed=el.querySelector('[contenteditable]:focus');if(!ed)return;const v=ed.contentEditable==='true'?it.html:it.text;if(v==null)return;
  const cur_=ed.contentEditable==='true'?ed.innerHTML:ed.textContent;if(cur_===v)return;const sel=getSelection();let off=0;try{const r=sel.getRangeAt(0);const pre=r.cloneRange();pre.selectNodeContents(ed);pre.setEnd(r.endContainer,r.endOffset);off=pre.toString().length}catch{}
  if(ed.contentEditable==='true')ed.innerHTML=clean(v);else ed.textContent=v;delete el.dataset.stale;
  const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let n,left=off;while((n=w.nextNode())){if(left<=n.length){const r=document.createRange();r.setStart(n,left);r.collapse(true);sel.removeAllRanges();sel.addRange(r);break}left-=n.length}}
/* «друг печатает» */
let cmTypT=0;
document.addEventListener('input',e=>{if(!RT.peers.size)return;const card=e.target.closest?.('#cards .card');if(!card)return;const t=now();if(t-cmTypT<900)return;cmTypT=t;rtBroadcast({t:'typing',b:cur,id:card.dataset.id,name:me()})},true);
function cmTyping(id,name){const el=elOf(id);if(!el)return;const col=`hsl(${hashHue((name||'?').toLowerCase())} 70% 55%)`;el.style.setProperty('--who',col);el.classList.add('rtyping');
  let tag=el.querySelector(':scope>.rtyp');if(!tag){tag=h('span',{className:'rtyp'});el.append(tag)}tag.textContent=(name||'Гость')+' печатает…';tag.style.background=col;
  clearTimeout(el._typT);el._typT=setTimeout(()=>{el.classList.remove('rtyping');tag.remove()},2600)}

/* ================= v46: пины держатся за карточку всегда ================= */
/* при перетаскивании, выравнивании, раскладке, изменении размера, повороте и правках друга */
let pinIdx=new Map();
function pinReindex(){pinIdx=new Map();const b=board();if(!b)return;for(const p of Object.values(b.items))if(p&&p.type==='pin'&&!p.del&&p.on){let a=pinIdx.get(p.on);if(!a)pinIdx.set(p.on,a=[]);a.push(p)}}
const pinBox=(c,el)=>({w:c.w||el?.offsetWidth||200,h:c.h||el?.offsetHeight||120});
/* точка пина в координатах карточки (с учётом поворота) */
function pinLocal(p,c){const el=elOf(c.id);if(!el||!el.offsetHeight){p.dx=Math.round(p.x-c.x);p.dy=Math.round(p.y-c.y);return}const{w,h}=pinBox(c,el);const a=-(c.rot||0),cx=c.x+w/2,cy=c.y+h/2,vx=p.x-cx,vy=p.y-cy;
  p.dx=Math.round(vx*Math.cos(a)-vy*Math.sin(a)+w/2);p.dy=Math.round(vx*Math.sin(a)+vy*Math.cos(a)+h/2)}
function pinFollow(c,el){const ps=pinIdx.get(c.id);if(!ps)return;el=el||elOf(c.id);if(!el||!el.isConnected||!el.offsetWidth||!el.offsetHeight)return;const{w,h}=pinBox(c,el);const a=c.rot||0,cx=c.x+w/2,cy=c.y+h/2;let moved=false;
  for(const p of ps){if(p.del||p.on!==c.id)continue;if(p.dx==null||p.dy==null)continue;const dx=p.dx-w/2,dy=p.dy-h/2;
    const x=Math.round(cx+dx*Math.cos(a)-dy*Math.sin(a)),y=Math.round(cy+dx*Math.sin(a)+dy*Math.cos(a));if(x!==p.x||y!==p.y){p.x=x;p.y=y;const pe=elOf(p.id);if(pe)place(pe,p);moved=true}}
  if(moved)drawLinks()}
{const _pl=place;place=function(el,it,...a){const r=_pl.call(this,el,it,...a);if(it&&it.type!=='pin'&&!it.del&&pinIdx.has(it.id))pinFollow(it,el);return r}}
{const _ap=attachPin;attachPin=function(pin,...a){const r=_ap.call(this,pin,...a);const c=pin.on&&board()?.items[pin.on];if(c)pinLocal(pin,c);pinReindex();return r}}
{const _ai=addItem;addItem=function(d,...a){const it=_ai.call(this,d,...a);if(it?.type==='pin'){const c=it.on&&board()?.items[it.on];if(c)pinLocal(it,c);pinReindex()}return it}}
{const _pa=paintAll;paintAll=function(){pinReindex();const r=_pa.apply(this,arguments);pinFollowAll();return r}}
function pinFollowAll(){const b=board();if(!b)return;for(const id of pinIdx.keys()){const c=b.items[id];if(c&&!c.del)pinFollow(c,elOf(id))}}
{const _ob=openBoard;openBoard=function(...a){const r=_ob.apply(this,a);pinReindex();return r}}
pinReindex();

/* ================= v47: совместная работа сама восстанавливается ================= */
RT.log=[];const rtNote=t=>{RT.log.push(new Date().toLocaleTimeString('ru',{hour12:false})+' '+t);RT.log=RT.log.slice(-12)};
{const _d=rtDrop;rtDrop=function(pid,...a){const p=RT.peers.get(pid);if(p){rtNote('связь с '+(p.name||'участником')+' прервалась ('+(p.pc?.connectionState||'?')+(p.pc?.iceConnectionState==='failed'?', сеть не пропускает прямое соединение':'')+')');setTimeout(()=>{if(RT.on)rtHello()},1500)}return _d.call(this,pid,...a)}}
{const _w=rtWire;rtWire=function(pid,p,dc,...a){const r=_w.call(this,pid,p,dc,...a);dc.addEventListener('open',()=>rtNote('на связи: '+(p.name||'участник')));
  p.pc.addEventListener('iceconnectionstatechange',()=>{if(p.pc.iceConnectionState==='failed')rtNote('прямое соединение не удалось — сеть одного из вас блокирует P2P')});return r}}
/* раз в 15 секунд: если никого нет — снова «здороваемся»; если канал знакомств упал — поднимаем заново */
setInterval(()=>{if(!cfg.token||!liveOn()||document.visibilityState!=='visible')return;
  if(!RT.on&&!RT.starting){rtStart();return}if(RT.es&&RT.es.readyState===2){rtNote('канал знакомств переподключён');rtStop();rtStart();return}
  if(!openPeers().length)rtHello()},15000);
/* фоновая вкладка тоже отвечает на «привет», чтобы второй мог подключиться */
{const _h=rtHello;rtHello=function(reply){if(!RT.on)return;if(document.visibilityState!=='visible'&&!reply)return;rtPost({t:'hello',name:me(),reply})}}
{const _run=cliRun;cliRun=function(line){if(!/^live( restart)?$/.test(line.trim().toLowerCase()))return _run(line);const r=_run(line);if(RT.log.length){cliPrint('журнал:','m');for(const l of RT.log)cliPrint('  '+l)}return r}}

/* ================= v48: связанные задачи — одно название, одно «выполнено» ================= */
/* Задачи чек-листов и канбанов с одинаковым названием на всех досках выполняются вместе.
   Конкретную задачу можно отвязать значком цепочки рядом с ней. */
const tlNorm=s=>String(s||'').replace(/<[^>]+>/g,'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
function tlAll(){const out=[];for(const b of Object.values(boards)){if(!b||b.deleted)continue;for(const it of Object.values(b.items||{})){if(!it||it.del)continue;
  if(it.type==='todo')(it.rows||[]).forEach(r=>out.push({b,it,t:r,done:!!r.done}));
  else if(it.type==='kanban'){const cs=it.cols||[],L=cs.length-1;cs.forEach((c,ci)=>(c.tasks||[]).forEach(t=>out.push({b,it,t,ci,done:L>0&&ci===L})))}}}return out}
const tlKey=x=>x.b.id+'|'+x.it.id+'|'+x.t.id;
let tlState=null,tlNames=new Map(),tlBusy=false;
function tlIndex(all){tlNames=new Map();for(const x of all){const n=tlNorm(x.t.text);if(n.length<2)continue;let a=tlNames.get(n);if(!a)tlNames.set(n,a=[]);a.push(x)}}
function tlApply(y,v){if(y.it.type==='todo'){y.t.done=v;return}const cs=y.it.cols,L=cs.length-1,from=cs[y.ci],i=from.tasks.indexOf(y.t);if(i<0)return;
  if(v)kbMove(from,i,cs[L]);else{const back=Object.keys(y.t.pos||{}).map(id=>cs.findIndex(c=>c.id===id)).find(k=>k>=0&&k<L);kbMove(from,i,cs[back??0])}}
function tlSync(){if(tlBusy)return;tlBusy=true;try{let all=tlAll();
  if(tlState){const ch=all.filter(x=>{const p=tlState.get(tlKey(x));return p!==undefined&&p!==x.done&&!x.t.nolink&&tlNorm(x.t.text).length>=2});
    if(ch.length){tlIndex(all);const touched=new Map();
      for(const s of ch)for(const y of tlNames.get(tlNorm(s.t.text))||[]){if(y===s||y.t.nolink||y.done===s.done)continue;if(!canEdit(y.b))continue;tlApply(y,s.done);y.done=s.done;touched.set(y.b.id+'|'+y.it.id,y)}
      for(const y of touched.values()){const b=y.b,it=y.it,t=hlc();it.at=t;(it.ft??={})[it.type==='todo'?'rows':'cols']=t;touch(b);rtQueue(b.id,it.id);
        if(b.id===cur){const el=elOf(it.id);if(el)el.replaceWith(renderItem(it))}}
      if(touched.size){const other=[...touched.values()].filter(y=>y.b.id!==cur).length;toast('Связанные задачи обновлены: '+touched.size+(other?` (на других досках: ${other})`:''));sfx('stamp');paintProgress()}
      all=tlAll()}}
  tlState=new Map(all.map(x=>[tlKey(x),x.done]));tlIndex(all);tlBadges()}finally{tlBusy=false}}
/* значок цепочки у задач, у которых есть «двойники» */
const TL_IC='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
function tlBadge(it,t){const twins=(tlNames.get(tlNorm(t.text))||[]).filter(y=>y.t!==t);if(!twins.length)return null;
  const where=[...new Set(twins.map(y=>(y.b.id===cur?'эта доска':'«'+(y.b.title||'доска')+'»')+' · '+(y.it.title||TYPES[y.it.type]?.name||'')))].slice(0,5).join('\n');
  const off=!!t.nolink;const b=h('button',{className:'tlink'+(off?' off':''),innerHTML:TL_IC+(off?'':'<span>'+twins.length+'</span>'),
    title:off?'Задача отвязана — выполняется отдельно. Нажмите, чтобы снова связать с задачами «'+t.text+'»':'Связана с задачами с тем же названием ('+twins.length+'):\n'+where+'\nВыполнение общее. Нажмите, чтобы отвязать эту задачу',
    onclick:e=>{e.stopPropagation();edit(it,()=>{if(t.nolink)delete t.nolink;else t.nolink=true});sfx(t.nolink?'popx':'link');tlBadges()}});return b}
function tlBadges(){const b=board();if(!b)return;for(const el of document.querySelectorAll('#cards>.card.t-todo,#cards>.card.t-kanban')){const it=b.items[el.dataset.id];if(!it)continue;
  for(const o of el.querySelectorAll('.tlink'))o.remove();
  if(it.type==='todo')for(const li of el.querySelectorAll('li[data-rid]')){const r=(it.rows||[]).find(x=>x.id===li.dataset.rid);const bd=r&&tlBadge(it,r);if(bd)li.append(bd)}
  else for(const kt of el.querySelectorAll('.kt[data-tid]')){const t=(it.cols||[]).flatMap(c=>c.tasks||[]).find(x=>x.id===kt.dataset.tid);const bd=t&&tlBadge(it,t);if(bd){const f=kt.querySelector('.kt-f .sp');f?f.before(bd):kt.append(bd)}}}}
{const _pa=paintAll;paintAll=function(){const r=_pa.apply(this,arguments);tlSync();return r}}
{const _fb=fillBody;fillBody=function(it,el,bd,...a){const r=_fb.call(this,it,el,bd,...a);if(it.type==='todo'||it.type==='kanban')setTimeout(tlBadges,0);return r}}
let tlT=0;{const _e=edit;edit=function(...a){const r=_e.apply(this,a);clearTimeout(tlT);tlT=setTimeout(tlSync,30);return r}}

/* ================= v50: история доски — вернуть пины или карточки из прошлой версии ================= */
async function histList(b){const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/commits?path=${encodeURIComponent('boards/'+b.id+'.json')}&per_page=40`,
  {cache:'no-store',headers:{Authorization:'Bearer '+cfg.token,Accept:'application/vnd.github+json'}});if(!r.ok)throw new Error('GitHub ответил '+r.status);
  return(await r.json()).map(c=>({sha:c.sha,at:new Date(c.commit.committer?.date||c.commit.author?.date),msg:c.commit.message||'',who:(c.commit.message||'').split(' — ')[1]||c.author?.login||''}))}
async function histLoad(b,sha){const r=await gh(`boards/${b.id}.json?ref=${sha}`,{raw:true});if(!r.ok)throw new Error('версия не загрузилась: '+r.status);return r.json()}
const histPins=(old,b)=>Object.values(old.items||{}).filter(p=>p&&p.type==='pin'&&!p.del&&b.items[p.id]&&!b.items[p.id].del);
function histPinDiff(old,b){return histPins(old,b).filter(p=>{const c=b.items[p.id];return c.on!==p.on||Math.round(c.dx??-1)!==Math.round(p.dx??-1)||Math.round(c.dy??-1)!==Math.round(p.dy??-1)}).length}
function histRestorePins(old,b){let n=0;const ids=[];for(const p of histPins(old,b)){const c=b.items[p.id];if(p.on&&!b.items[p.on])continue;
    snap([c.id],true);for(const k of['on','dx','dy','x','y'])if(p[k]!==undefined)c[k]=p[k];else delete c[k];stamp(c,b.id);ids.push(c.id);n++}
  touch(b);if(b.id===cur){for(const id of ids){const el=elOf(id);if(el)place(el,b.items[id])}pinReindex();pinFollowAll();drawLinks()}return n}
function histRestoreCards(old,b,ids){let n=0;for(const id of ids){const o=old.items?.[id],c=b.items[id];if(!o||!c)continue;snap([id],true);for(const k of['x','y','w','h','rot'])if(o[k]!==undefined)c[k]=o[k];else delete c[k];stamp(c,b.id);const el=elOf(id);if(el)place(el,c);n++}
  touch(b);paintAll();drawLinks();return n}
function openHistory(b=board()){openWin('hist','История: '+(b.title||'доска'),body=>renderHistory(body,b))}
async function renderHistory(body,b){if(!cfg.token){body.append(h('div',{className:'empty'},'История хранится в репозитории GitHub. Сначала настройте синхронизацию.'));return}
  body.append(h('div',{className:'muted',style:'line-height:1.45;margin-bottom:8px'},'Каждая синхронизация сохраняет версию доски. Выберите время до неудачной правки и верните оттуда пины или положение выделенных карточек — остальное на доске не изменится.'));
  const box=h('div',{},h('div',{className:'empty'},h('span',{className:'spin'}),' Загружаю версии…'));body.append(box);
  let list;try{list=await histList(b)}catch(e){box.replaceChildren(h('div',{className:'empty',style:'color:var(--bad)'},e.message));return}
  if(!list.length){box.replaceChildren(h('div',{className:'empty'},'Версий пока нет'));return}box.textContent='';
  const sel=()=>selItems().filter(i=>i.type!=='pin').map(i=>i.id);
  for(const v of list){const row=h('div',{className:'histrow'});const info=h('div',{},h('b',{},v.at.toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})),h('small',{className:'muted'},v.who?' · '+v.who:''));
    const diff=h('small',{className:'muted hdiff'},'');const pinsB=h('button',{className:'btn sm',onclick:async()=>{pinsB.disabled=true;try{const old=await histLoad(b,v.sha);const n=histRestorePins(old,b);toast(n?`Пины возвращены: ${n}`:'В этой версии нет пинов для возврата');sfx(n?'place':'err')}catch(e){toast(e.message)}pinsB.disabled=false}},'Вернуть пины');
    const cardsB=h('button',{className:'btn sm',title:'Вернуть положение и размер выделенных карточек',onclick:async()=>{const ids=sel();if(!ids.length)return toast('Сначала выделите карточки на доске');cardsB.disabled=true;try{const old=await histLoad(b,v.sha);const n=histRestoreCards(old,b,ids);toast(n?`Карточки возвращены: ${n}`:'В этой версии таких карточек ещё не было');sfx('place')}catch(e){toast(e.message)}cardsB.disabled=false}},'Вернуть выделенные');
    const peek=h('button',{className:'btn sm',title:'Сколько пинов стоит иначе, чем сейчас',onclick:async()=>{peek.disabled=true;try{const old=await histLoad(b,v.sha);diff.textContent=' · пинов иначе: '+histPinDiff(old,b)}catch(e){diff.textContent=' · '+e.message}peek.disabled=false}},'Сравнить');
    info.append(diff);row.append(info,h('div',{className:'histb'},peek,pinsB,cardsB));box.append(row)}}
{const _bm=boardMenu;boardMenu=function(x,y,b){const r=_bm.call(this,x,y,b);const m=[...document.querySelectorAll('.pop:not(.closing)')].pop();if(m&&cfg.token&&canEdit(b)){const btn=h('button',{innerHTML:ic('reset',17)+'<span>История доски…<small>Вернуть пины или карточки из прошлой версии</small></span>',onclick:()=>{closePops();openBoard(b.id);openHistory(b)}});const sep=m.querySelector('.psep');sep?sep.before(btn):m.append(btn)}return r}}
CMDS.history='history — версии доски: вернуть пины или карточки';
{const _run=cliRun;cliRun=function(line){if(line.trim().toLowerCase()!=='history')return _run(line);cliPrint(cliPs()+' history','m');openHistory();cliPrint('открыл окно истории','a')}}
if(window.DEMO)window.demoInit();else if(window.EN)window.enInit();

/* v53: диаграммы и таймлайн — в палитре «Бетона»; зона «Разобрать» помечается */
PAL.splice(0,PAL.length,'#e2561d','#7f93a3','#d9a441','#8c9a86','#b4554b','#c9c6be','#9a8f84','#5f6b73');G_OK='#8c9a86';G_BAD='#b4554b';
{const _ct=cnTag;cnTag=function(el){_ct(el);const it=board()?.items?.[el.dataset?.id];if(it?.type==='frame'){if(it.inbox)el.dataset.prio='inbox';else if(!it.prio)delete el.dataset.prio}}}

/* ================= v54: бирка важности снизу карточки — висит на нитке и качается ================= */
const PT_TXT={must:'Необходимо',should:'Менее важно',nope:'Не нужно'};
const ptTags=new Set();let ptRaf=0,ptLast=0;
function ptEnsure(el){const p=el.dataset.prio;let t=el.querySelector(':scope>.ptag');
  if(!p||!PT_TXT[p]||el.classList.contains('t-frame')||el.classList.contains('bare')||!skOn()){if(t){ptTags.delete(t);t.remove()}return}
  if(!t){t=h('div',{className:'ptag'},h('i',{className:'pstr'}),h('b',{className:'plbl'}));el.append(t);const x=skHash((el.dataset.id||'')+'p');
    Object.assign(t,{_a:.35*((x%2)?1:-1),_w:0,_px:null,_pv:0,_card:el});t.style.left=(18+(x>>>3)%30)+'px'}
  if(t.dataset.p!==p){t.dataset.p=p;t.querySelector('.plbl').textContent=PT_TXT[p];if(Math.abs(t._a)<.05)t._w+=.9*((Math.random()<.5)?1:-1)}
  ptTags.add(t);ptKick()}
function ptKick(){if(!ptRaf)ptRaf=requestAnimationFrame(ptStep)}
function ptStep(now){ptRaf=0;const dt=Math.min(.05,ptLast?(now-ptLast)/1000:.016);ptLast=now;let live=false;
  for(const t of ptTags){if(!t.isConnected){ptTags.delete(t);continue}const c=t._card;const x=c.offsetLeft+c.offsetWidth*0+(parseFloat(c.style.left)||0)*0;
    const px=t._px??x;const v=(x-px)/dt;const a=(v-(t._pv||0))/dt;t._px=x;t._pv=v;
    /* маятник: θ'' = −(g/L)·sinθ − c·θ' − (a/L)·cosθ */
    const acc=-38*Math.sin(t._a)-2.6*t._w-Math.max(-4000,Math.min(4000,a))*.0045*Math.cos(t._a);t._w+=acc*dt;t._a+=t._w*dt;
    if(t._a>1.1){t._a=1.1;t._w*=-.4}if(t._a<-1.1){t._a=-1.1;t._w*=-.4}
    t.style.transform=`rotate(${(t._a*57.3).toFixed(2)}deg)`;if(Math.abs(t._a)>.002||Math.abs(t._w)>.002||Math.abs(v)>1)live=true;else{t._a=0;t._w=0;t.style.transform=''}}
  if(live)ptKick();else ptLast=0}
{const _pl=place;place=function(el,it,...a){const r=_pl.call(this,el,it,...a);if(el?.querySelector?.(':scope>.ptag'))ptKick();return r}}
{const _ct=cnTag;cnTag=function(el){_ct(el);ptEnsure(el)}}
{const _cd=cnDone;cnDone=function(){_cd();for(const el of document.querySelectorAll('#cards>.card'))ptEnsure(el)}}

/* ================= v54: меньше звуков и меньше нагрузки ================= */
/* звук при наведении убран — он и создавал «звук непонятно откуда» */
SFX.hover=()=>{};
/* ================= v55: бирка как настоящая — чёрный картон, люверс, вертикальная надпись ================= */
/* надпись = название зоны этой важности на доске; цвет = цвет зоны. Без зон — общие настройки (localStorage.ptDef) */
const PT_PAL=['#151514','#2b2a27','#e2561d','#b4554b','#d9a441','#8c9a86','#7f93a3','#5f6b73','#c9c6be','#efece4'];
const PT_DEF={must:'#e2561d',should:'#7f93a3',nope:'#2b2a27'};
let ptMap=null;
function ptGet(){if(ptMap)return ptMap;const d=JSON.parse(localStorage.ptDef||'{}'),m={};
  for(const k in PRIO)m[k]={l:d[k]?.l||PRIO[k].l,c:d[k]?.c||PT_DEF[k]};
  const fr=Object.values(board()?.items||{}).filter(i=>i.type==='frame'&&i.prio&&PRIO[i.prio]).sort((a,b)=>(a.y-b.y)||(a.x-b.x));
  const seen={};for(const f of fr){if(seen[f.prio])continue;seen[f.prio]=1;if((f.title||'').trim())m[f.prio].l=f.title.trim();if(f.zc)m[f.prio].c=f.zc}
  ptMap=m;queueMicrotask(()=>ptMap=null);return m}
prioL=k=>ptGet()[k]?.l||PRIO[k]?.l||k;
const ptLum=hx=>{const n=parseInt(hx.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
function ptPaint(t,p){const g=ptGet()[p];if(!g)return;const s=t.querySelector('.plbl span');if(s.textContent!==g.l)s.textContent=g.l;
  if(t._c!==g.c){t._c=g.c;t.style.setProperty('--ptc',g.c);const dark=ptLum(g.c)<.35;t.classList.toggle('dk',dark)}}
/* новая разметка бирки: шнур (две нитки), картонка с люверсом, надпись в рамке */
const PT_CORD='<svg viewBox="0 0 16 34" width="16" height="34" aria-hidden="true"><path d="M8 0C6.6 10 5.6 20 6.4 33M8 0c1.4 10 2.4 20 1.6 33" fill="none" stroke="#0c0c0b" stroke-width="1.25" stroke-linecap="round"/><path d="M8 0C6.6 10 5.6 20 6.4 33" fill="none" stroke="rgba(255,255,255,.13)" stroke-width=".5"/></svg>';
ptEnsure=function(el){const p=el.dataset.prio;let t=el.querySelector(':scope>.ptag');
  if(!p||!PRIO[p]||el.classList.contains('t-frame')||el.classList.contains('bare')||!skOn()){if(t){ptTags.delete(t);t.remove()}return}
  if(!t){t=h('div',{className:'ptag'});t.innerHTML='<i class="pstr">'+PT_CORD+'</i><b class="plbl"><span></span></b>';el.append(t);const x=skHash((el.dataset.id||'')+'p');
    Object.assign(t,{_a:.3*((x%2)?1:-1),_w:0,_px:null,_pv:0,_card:el});t.style.left=(16+(x>>>3)%34)+'px'}
  if(t.dataset.p!==p){t.dataset.p=p;if(Math.abs(t._a)<.05)t._w+=.9*((Math.random()<.5)?1:-1)}
  ptPaint(t,p);ptTags.add(t);ptKick()};
function ptRefresh(){ptMap=null;for(const el of document.querySelectorAll('#cards>.card'))ptEnsure(el);ptZones()}
/* цвет зоны = цвет бирки */
function ptZones(){const m=ptGet();for(const el of document.querySelectorAll('#cards>.card.t-frame[data-prio]')){const it=board()?.items?.[el.dataset.id];const p=it?.prio;
  if(p&&m[p])el.style.setProperty('--zc',it.zc||m[p].c);else el.style.removeProperty('--zc')}}
{const _cd=cnDone;cnDone=function(){_cd();ptZones()}}
{const _s=stamp;stamp=function(it,...a){if(it?.type==='frame')ptMap=null;return _s.call(this,it,...a)}}
{const _o=openBoard;openBoard=function(...a){ptMap=null;return _o.apply(this,a)}}
{const _e=edit;edit=function(it,...a){const r=_e.call(this,it,...a);if(it?.type==='frame'&&it.prio){clearTimeout(ptRefresh._t);ptRefresh._t=setTimeout(ptRefresh,120)}return r}}
/* окно «Бирки важности»: название и цвет для каждой оценки */
function tagSettings(){const B=board();openWin('ptags','Бирки важности',body=>{const m=ptGet();
  body.append(h('div',{className:'muted',style:'line-height:1.45;margin-bottom:10px'},'Надпись на бирке — это название зоны на доске. Переименуйте зону или впишите название здесь; цвет бирки и зоны выбирается ниже.'));
  for(const k in PRIO){const fr=Object.values(B.items).filter(i=>i.type==='frame'&&i.prio===k);
    const inp=h('input',{className:'inp',value:m[k].l,placeholder:PRIO[k].l,style:'flex:1;min-width:0'});
    const save=(l,c)=>{if(fr.length){snap(fr.map(f=>f.id),true);for(const f of fr){if(l!=null)f.title=l;if(c)f.zc=c;stamp(f);elOf(f.id)?.replaceWith(renderItem(f))}touch(B);paintAll()}
      else{const d=JSON.parse(localStorage.ptDef||'{}');d[k]={...d[k]};if(l!=null)d[k].l=l;if(c)d[k].c=c;localStorage.ptDef=JSON.stringify(d)}ptRefresh()};
    inp.oninput=()=>save(inp.value,null);
    const sw=h('div',{className:'ptsw'},...PT_PAL.map(c=>{const b=h('button',{title:c,className:c===m[k].c?'on':'',onclick:()=>{save(null,c);sw.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));prev.style.setProperty('--ptc',c);prev.classList.toggle('dk',ptLum(c)<.35)}});b.style.background=c;return b}));
    const prev=h('div',{className:'ptag ptprev'+(ptLum(m[k].c)<.35?' dk':'')});prev.innerHTML='<b class="plbl"><span></span></b>';prev.style.setProperty('--ptc',m[k].c);
    const ps=prev.querySelector('span');ps.textContent=m[k].l;inp.addEventListener('input',()=>ps.textContent=inp.value||PRIO[k].l);
    body.append(h('div',{className:'ptrow'},prev,h('div',{style:'flex:1;min-width:0'},h('div',{className:'sec',style:'margin:0 0 6px'},'Клавиша '+PRIO[k].k+(fr.length?' · зона на доске':' · зоны нет — для всех досок')),inp,sw)))}
  body.append(h('div',{className:'filters',style:'margin-top:10px'},h('button',{className:'btn sm',onclick:()=>{arrangeZones();setTimeout(()=>{closeWin('ptags');tagSettings()},300)}},'Создать зоны на доске')))},{w:440})}

/* ================= v55: первый визит — приветствие, своя доска, язык ================= */
function welcome(){const d=$('#welcome');if(!d)return;const T=window.EN?(s=>window.demoTr(s)):(s=>s);
  $('#wName').value=me();const tl=$('#wTpl');tl.textContent='';let pick='project';
  for(const[k,t]of Object.entries(TEMPLATES)){const b=h('button',{type:'button',className:'wt'+(k===pick?' on':''),onclick:()=>{pick=k;tl.querySelectorAll('.wt').forEach(x=>x.classList.toggle('on',x===b))}},
      h('span',{className:'ti',innerHTML:ic(t.icon,16)}),h('span',{},h('b',{},t.name),h('small',{},t.desc)));b.querySelector('.ti').style.background=t.hue;tl.append(b)}
  $('#wLang').textContent=window.EN?'Русский':'English';
  $('#wLang').onclick=()=>{localStorage.lang=window.EN?'ru':'en';location.reload()};
  const done=()=>{delete localStorage.welcomePending;localStorage.welcomed='1'};
  $('#wSkip').onclick=()=>{done();d.close()};d.onclose=done;
  $('#wGo').onclick=()=>{const n=$('#wName').value.trim();if(n){localStorage.myName=n;updatePeople()}
    const title=$('#wTitle').value.trim()||T('Мой проект');const old=boards[localStorage.welcomeBoard];
    const b=createBoard(title,pick);if(old&&!old.deleted){old.deleted=true;old.delAt=now();touch(old)}delete localStorage.welcomeBoard;
    openBoard(b.id);renderBoardList();done();d.close();setTimeout(()=>fitView(true,true),300);toast(T('Доска создана — она хранится в этом браузере'))};
  d.showModal();setTimeout(()=>$('#wTitle').focus(),50)}

/* v55: английский интерфейс вне демо — содержимое шаблонов и новых карточек тоже по-английски */
if(window.EN){const TD={"Мудборд": "Moodboard", "Референсы — вставьте картинки (Ctrl+V)": "References — paste images (Ctrl+V)", "Цвета": "Colours", "Настроение в трёх словах:\n": "The mood in three words:\n", "<b>Берём:</b><ul><li><br></li></ul><b>Избегаем:</b><ul><li><br></li></ul>": "<b>Keep:</b><ul><li><br></li></ul><b>Avoid:</b><ul><li><br></li></ul>", "План проекта": "Project plan", "Задачи": "Tasks", "Надо сделать": "To do", "Собрать требования": "Gather requirements", "Сделать прототип": "Build a prototype", "В работе": "In progress", "Исследование и референсы": "Research and references", "Готово": "Done", "Идея проекта": "Project idea", "Готовность": "Readiness", "Сдача проекта": "Project delivery", "Риски": "Risks", "Не хватит времени на тесты": "Not enough time for testing", "<b>Цель проекта</b><ul><li>Для кого?</li><li>Что считается успехом?</li></ul>": "<b>Project goal</b><ul><li>Who is it for?</li><li>What counts as success?</li></ul>", "Исследование": "Research", "<b>Гипотеза</b><br>Что мы предполагаем?": "<b>Hypothesis</b><br>What do we assume?", "Факт 1\nЧто подтверждает?": "Fact 1\nWhat supports it?", "Факт 2\nЧто опровергает?": "Fact 2\nWhat contradicts it?", "<b>Вывод</b><br>Что из этого следует?": "<b>Conclusion</b><br>What follows from this?", "Главная идея": "Main idea", "Цели": "Goals", "Аудитория": "Audience", "Идеи": "Ideas", "Процесс": "Process", "Старт": "Start", "Получить заявку": "Receive a request", "Всё понятно?": "Is everything clear?", "Сделать задачу": "Do the task", "Уточнить детали": "Clarify details", "Да": "Yes", "Нет": "No", "Мозговой штурм": "Brainstorm", "Правила: без критики, количество важнее качества, потом голосуем 👍": "Rules: no criticism, quantity over quality, then vote 👍", "Что можно убрать, чтобы стало лучше?": "What could we remove to make it better?", "Какую проблему мы решаем на самом деле?": "What problem are we really solving?", "Что сказал бы самый строгий критик?": "What would the harshest critic say?", "Какая одна деталь сделает проект запоминающимся?": "Which single detail would make it memorable?", "Для кого это точно не предназначено?": "Who is this definitely not for?", "Чего пользователь боится — и как это снять?": "What does the user fear — and how do we remove it?", "Штурм": "Brainstorm", "Лучшее (по голосам)": "Best (by votes)", "Спринт": "Sprint", "Конец спринта": "End of sprint", "Подготовка": "Preparation", "Цели спринта": "Sprint goals", "Распределить задачи": "Assign tasks", "Запуск": "Launch", "Тестирование": "Testing", "Релиз": "Release", "Общий прогресс": "Overall progress", "Ретро: что прошло хорошо?": "Retro: what went well?", "Ретро: что улучшить?": "Retro: what to improve?"};
  const trIn=o=>{if(!o||typeof o!=='object')return;for(const k in o){const v=o[k];if(typeof v==='string'){if(TD[v]!==undefined)o[k]=TD[v]}else if(v&&typeof v==='object')trIn(v)}};
  {const _m=mk;mk=function(d,...a){const it=_m.call(this,d,...a);trIn(it);return it}}
  for(const t of Object.values(TEMPLATES)){const _mk=t.make;t.make=()=>{const r=_mk();trIn(r);return r}}}
/* ================= v57: бирки в отдельном слое поверх всех карточек — не проваливаются под соседнюю ================= */
const ptLayer=(()=>{let l=document.getElementById('ptLayer');if(!l){l=h('div',{id:'ptLayer'});world.append(l)}return l})();
const ptRO=new ResizeObserver(()=>ptKick());
function ptPos(t){const c=t._card;if(!c.isConnected||!c.offsetParent){t.style.display='none';return}t.style.display='';
  t.style.left=(c.offsetLeft+t._ox)+'px';t.style.top=(c.offsetTop+c.offsetHeight-3)+'px'}
function ptClean(){for(const t of[...ptLayer.children])if(!t._card?.isConnected||t._card._ptag!==t){ptTags.delete(t);t.remove()}}
ptEnsure=function(el){const p=el.dataset.prio;let t=el._ptag;if(t&&!t.isConnected)t=el._ptag=null;
  if(!p||!PRIO[p]||el.classList.contains('t-frame')||el.classList.contains('bare')||!skOn()){if(t){ptTags.delete(t);t.remove();el._ptag=null}return}
  if(!t){t=h('div',{className:'ptag'});t.innerHTML='<i class="pstr">'+PT_CORD+'</i><b class="plbl"><span></span></b>';ptLayer.append(t);el._ptag=t;const x=skHash((el.dataset.id||'')+'p');
    Object.assign(t,{_a:.3*((x%2)?1:-1),_w:0,_px:null,_pv:0,_card:el,_ox:16+(x>>>3)%34});ptRO.observe(el)}
  if(t.dataset.p!==p){t.dataset.p=p;if(Math.abs(t._a)<.05)t._w+=.9*((Math.random()<.5)?1:-1)}
  t.classList.toggle('dim',p==='nope');ptPaint(t,p);ptTags.add(t);ptPos(t);ptKick()};
ptStep=function(now){ptRaf=0;const dt=Math.min(.05,ptLast?(now-ptLast)/1000:.016);ptLast=now;let live=false;
  for(const t of ptTags){if(!t.isConnected||!t._card.isConnected){ptTags.delete(t);t.remove();continue}ptPos(t);const x=t._card.offsetLeft;
    const px=t._px??x;const v=(x-px)/dt;const a=(v-(t._pv||0))/dt;t._px=x;t._pv=v;
    const acc=-38*Math.sin(t._a)-2.6*t._w-Math.max(-4000,Math.min(4000,a))*.0045*Math.cos(t._a);t._w+=acc*dt;t._a+=t._w*dt;
    if(t._a>1.1){t._a=1.1;t._w*=-.4}if(t._a<-1.1){t._a=-1.1;t._w*=-.4}
    t.style.transform=`rotate(${(t._a*57.3).toFixed(2)}deg)`;if(Math.abs(t._a)>.002||Math.abs(t._w)>.002||Math.abs(v)>1)live=true;else{t._a=0;t._w=0;t.style.transform=''}}
  if(live)ptKick();else ptLast=0};
for(const old of document.querySelectorAll('#cards .ptag'))old.remove();
{const _cd=cnDone;cnDone=function(){_cd();ptClean()}}
{const _o=openBoard;openBoard=function(...a){const r=_o.apply(this,a);ptClean();return r}}
/* v58: вариант оформления карточки ставится сразу при отрисовке — без мигания */
{const _ri=renderItem;renderItem=function(it,...a){const el=_ri.call(this,it,...a);try{skTag(el)}catch{}return el}}
/* ================= v65: плавные курсоры участников ================= */
/* позиции приходят раз в 50 мс — курсор не прыгает, а плавно догоняет последнюю точку */
{const _sc=showCursor;showCursor=function(pid,name,m){const was=RT.curs[pid],hidden=!was||was.el.style.opacity==='0';_sc(pid,name,m);const c=RT.curs[pid];if(!c||m.b!==cur)return;
  c.tx=m.x;c.ty=m.y;if(hidden||c.x==null){c.x=m.x;c.y=m.y}c.el.style.transform=`translate(${c.x}px,${c.y}px)`;
  if(!c.raf){let last=performance.now();const f=t=>{const dt=Math.min(64,Math.max(1,t-last));last=t;const k=1-Math.pow(.78,dt/16.7);c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k;
      if(Math.abs(c.tx-c.x)+Math.abs(c.ty-c.y)<.4){c.x=c.tx;c.y=c.ty;c.raf=0}else c.raf=requestAnimationFrame(f);c.el.style.transform=`translate(${c.x}px,${c.y}px)`};c.raf=requestAnimationFrame(f)}}}

/* ================= запуск ================= */
(async()=>{setTheme(localStorage.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));buildDock();setTool('select');
  for(const b of await idb.all('boards'))boards[b.id]=b;
  const first=()=>{const EN=window.EN&&!window.DEMO;const b=createBoard(EN?'My first project':'Мой первый проект','project');
    const tip=mk({type:'sticky',c:4,w:270,text:EN?'How to use:\n• click — select, click again — edit\n• drag on the background — select several\n• wheel — zoom, space / middle button — pan\n• double-click the background — add a card\n• P — pen, A — arrow, I — pin, R — rope\n• Ctrl+V — image, link or video\n• full guide: the «Guide» button in the menu':'Как пользоваться:\n• клик — выделить, ещё клик — редактировать\n• рамкой по фону — выделить несколько\n• колесо — зум, пробел/средняя кнопка — двигать холст\n• двойной клик по фону — добавить\n• P — карандаш, A — стрелка, I — пин, R — верёвка\n• Ctrl+V — картинка, ссылка или видео\n• полный гайд — кнопка «Гайд» в меню проектов'},1300,80);b.items[tip.id]=tip;return b};
  if(!Object.values(boards).some(b=>!b.deleted)&&!cfg.token){if(window.DEMO)window.demoSeed();else{const fb=first();if(!localStorage.welcomed){localStorage.welcomePending='1';localStorage.welcomeBoard=fb.id}}}
  const start=boards[localStorage.cur]&&!boards[localStorage.cur].deleted?localStorage.cur:Object.values(boards).find(b=>!b.deleted)?.id;
  if(start)openBoard(start);document.documentElement.classList.add('ready');bootScreen();if(localStorage.welcomePending&&!window.DEMO)setTimeout(welcome,500);setSync(cfg.token?'ok':'off');
  if(cfg.token){await sync();if(!Object.values(boards).some(b=>!b.deleted))openBoard(first().id)}
  setInterval(()=>document.visibilityState==='visible'&&sync(),60000);setInterval(pollCur,4000);
  setInterval(()=>{paintMeta();if(wins.activity)renderWin('activity')},60000);
  setInterval(()=>{if(RT.on&&!openPeers().length)rtHello()},90000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){flushSaves();if(RT.q.size)rtFlush()}sync();if(document.visibilityState==='visible')rtHello()});
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js')})();
