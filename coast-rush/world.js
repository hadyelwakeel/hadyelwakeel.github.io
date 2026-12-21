const crossingReady=ready(wildlife);
let practice=false;
const comboDemo=new URLSearchParams(location.search).get('demo')==='combo';
const railDemo=new URLSearchParams(location.search).get('demo')==='rail';
const route=[['اليابان','كاماكورا',139,35,'coast'],['السعودية','جدّة',39,21,'stage1'],['مصر','إسكندرية',30,31,'stage2'],['مصر','القاهرة · الأهرامات',31,30,'stage4'],['إيطاليا','بوزيتانو',14,41,'stage3'],['السعودية','الرياض',46.7,24.7,'riyadh'],['اليابان','طوكيو',139.7,35.7,'tokyo'],['الصين','سور الصين العظيم',116,40,'china'],['الإمارات','دبي',55,25,'dubai'],['الإمارات','أبوظبي',54,24,'abudhabi'],['أمريكا','نيويورك',-74,40.71,'nyc'],['البرازيل','ريو دي جانيرو',-43.17,-22.91,'rio'],['السعودية','تبوك',36.57,28.38,'tabuk'],['السعودية','المدينة المنورة',39.61,24.47,'madinah'],['السعودية','الدمام',50.1,26.43,'dammam'],['مصر','الأقصر',32.64,25.69,'luxor'],['مصر','أسوان',32.9,24.1,'aswan'],['فلسطين','القدس',35.22,31.78,'quds'],['لبنان','بيروت',35.5,33.9,'beirut'],['تونس','تونس',10.18,36.8,'tunis'],['المغرب','مراكش',-8,31.63,'marrakech'],['فرنسا','باريس',2.35,48.86,'paris'],['السعودية','جازان',42.55,16.89,'jazan'],['روسيا','موسكو',37.62,55.75,'moscow'],['هولندا','أمستردام',4.9,52.37,'holland']];
const demo=({combo:0,rail:0,jeddah:1,alex:2,italy:4,cairo:3,riyadh:5,tokyo:6,china:7,dubai:8,abudhabi:9,nyc:10,usa:10,rio:11,brazil:11,tabuk:12,medina:13,madinah:13,dammam:14,luxor:15,aswan:16,quds:17,palestine:17,beirut:18,tunis:19,marrakech:20,paris:21,jazan:22,moscow:23,holland:24})[new URLSearchParams(location.search).get('demo')];
function coastal(){return level<3||level===4||level===10||level===11||[14,16,18,19].includes(level)}

let records=[best,0,0,0,0],chef=false,level=0,unlocked=0,yaw=0,drag=null;
try{records=JSON.parse(localStorage.rushMap||'null')||records;chef=localStorage.rushChef==='1'}catch{}
if(new URLSearchParams(location.search).get('rider')==='chef'){chef=true;faris=false}
let kitty=false;
try{kitty=localStorage.rushKitty==='1'}catch{}
const chosen=new URLSearchParams(location.search).get('rider');
if(chosen)kitty=chosen==='cat';
if(kitty||chosen==='girl')faris=chef=false;
if(faris)chef=false;
records=route.map((_,i)=>Number(records[i])||0);
function advance(){unlocked=0;while(unlocked<route.length-1&&records[unlocked]>=750)unlocked++}
advance();
const pics=route.map((v,i)=>i?new Image():bg);
let lastScene=-1;
function requestScene(){
 if(lastScene!==level){
   if(lastScene>=0)pics[lastScene]=new Image();
   lastScene=level;
   pics[level].src=route[level][4]+'.png'
 }
 if(!kitty&&!chef&&!faris)loadSkater()
}

let token=0;
function select(i){
 level=(i+route.length)%route.length;$('p').textContent=guidance[level];best=records[level];drag=null;
 practice=level===demo&&(comboDemo||railDemo||level>unlocked);if(comboDemo&&level===0)$('p').textContent='اسحب لتحت عند البوابة وبعدها لفوق على طول';if(railDemo&&level===0)$('p').textContent='خليك في النص وانط لما سهم السور ينوّر';go.onclick=start;const lock=level>unlocked&&!practice,stamp=++token;
 $('#town').textContent=route[level][1];$('#nation').textContent=route[level][0]+'   •   '+'‎'+(level+1)+' / '+route.length;
 focusMap();
 $('#girl').ariaPressed=String(!chef&&!faris&&!kitty);$('#kitty').ariaPressed=String(kitty);$('#faris').ariaPressed=String(faris);if(faris&&level===0&&!practice)$('p').textContent='اسحب لفوق عشان الجمل ينط، ولتحت عشان يوطّي';if(chef&&level===0&&!practice)$('p').textContent='اسحب لفوق عشان الفرخة تنط، ولتحت عشان تتزحلق';$('#chef').ariaPressed=String(chef);
 $('small').textContent=practice?'تدريب • من غير حفظ النتيجة':lock?'خلّص مرحلة '+route[level-1][1]+' الأول':(best===750?'✓ خلصت المرحلة':'أفضل مسافة '+best+' م')+'   •   ٧٥٠ متر';
 go.disabled=true;go.textContent=lock?'🔒 مقفولة':'تحميل…';
 if(!lock)requestScene();
 if(!lock)Promise.all([ready(pics[level]),...(level===5?[loadRiyadh()]:[]),crossingReady,...(kitty?[]:[stumbleReady]),...(kitty?[catReady]:faris?[mountReady]:chef?[henReady]:[...railFrames.map(ready),...loaded])]).then(()=>{if(stamp===token&&mode==='menu'){prepareScene();go.disabled=false;go.textContent=practice&&comboDemo?'جرّب الزحلقة والنط':practice&&railDemo?'جرّب السور ◀':practice?'جرّب '+(level===3?'الأهرامات':route[level][1])+' ◀':'ابدأ النزلة  ◀'}}).catch(()=>{if(stamp===token){go.textContent='إعادة التحميل';go.disabled=false;go.onclick=()=>location.reload()}})
}
function home(initial){stopCue();if(backdrop)backdrop.hidden=true;
 $('h1').innerHTML='COAST<br><em>RUSH</em>';resetRail();mode='menu';panel.hidden=false;panel.className='home';act='';x=l=h=tilt=d=rideTime=0;
 $('p').textContent='اسحب يمين وشمال للتوجيه • فوق للنط • تحت للزحلقة';
 select(Number.isInteger(initial)?initial:unlocked);yaw=0
}
$('#map').onclick=home;
$('#prev').onclick=()=>select(level-1);$('#next').onclick=()=>select(level+1);
for(let id of ['girl','chef','faris','kitty'])$('#'+id).onclick=()=>{kitty=id==='kitty';chef=id==='chef';faris=id==='faris';try{localStorage.rushKitty=+kitty;localStorage.rushFaris=+faris;localStorage.rushChef=+chef}catch{}select(level)};
const pad=$('#pad'),stage=document.createElement('div');stage.id='archipelago';pad.append(stage);
const countries=[[0,6],[1,5,12,13,14,22],[2,3,15,16],[4],[21],[23],[24],[7],[8,9],[10],[11],[17],[18],[19],[20]];
const countryOf=i=>countries.findIndex(ids=>ids.includes(i));
let selectedCountry=-1,movedAt=-1000;
function part(parent,kind,tag='div'){
 const node=document.createElement(tag);node.className=kind;parent.append(node);return node
}
const scenery=part(stage,'chart'),nav=part(pad,'ports'),cities=part(pad,'cities');
scenery.innerHTML='<svg viewBox="0 0 400 530" preserveAspectRatio="none" aria-hidden="true"><defs><path id="passage" d="M-10 65 Q47 113 76 103 C-24 160 89 197 67 248 S127 356 200 346 C297 341 386 314 342 219 Q292 147 331 105 Q370 95 418 39"/></defs><use href="#passage" class="outline"/><use href="#passage" class="stream"/><use href="#passage" class="runner"/></svg><div class="compass"></div><div class="ship"><svg viewBox="0 0 70 60"><path fill="#57301b" d="M1 42Q32 50 69 38L53 53H15Z"/><path stroke="#3d2017" stroke-width="2" d="M33 48V3M15 48V20M52 46V13"/><path fill="#ffedc5" stroke="#ae7b48" d="M32 7Q11 21 19 41L32 42ZM35 13L49 39L35 42ZM53 17L65 37L53 40ZM14 23L4 41H14Z"/><path fill="#af3219" d="M33 3L49 6L33 10Z"/></svg></div>';
const halo=part(stage,'halo');
const spot=part(stage,'rider');spot.id='riderSpot';
const mini=document.createElement('canvas');mini.width=252;mini.height=324;spot.append(mini);
const miniG=mini.getContext('2d');
function chooseCountry(i){
 const ids=countries[(i+countries.length)%countries.length];
 const first=ids.find(v=>v===demo&&v>unlocked)??ids.find(v=>v<=unlocked&&records[v]!==750);
 select(first??ids.find(v=>v<=unlocked)??ids[0])
}
function shiftCountry(dir){chooseCountry(selectedCountry+dir)}
const zones=countries.map((ids,i)=>{
 const b=part(stage,'country','button'),model=part(b,'model art'+i),label=part(b,'caption','span');
 label.textContent=route[ids[0]][0];
 const flag=part(nav,'port','button');
 flag.textContent=['🇯🇵','🇸🇦','🇪🇬','🇮🇹','🇫🇷','🇷🇺','🇳🇱','🇨🇳','🇦🇪','🇺🇸','🇧🇷','🇵🇸','🇱🇧','🇹🇳','🇲🇦'][i];
 flag.setAttribute('aria-label',label.textContent);
 b.onclick=()=>{if(performance.now()-movedAt<320)return;if(i!==selectedCountry)chooseCountry(i);else if(ids.length>1)select(ids[(ids.indexOf(level)+1)%ids.length])};
 flag.onclick=()=>chooseCountry(i);
 return {ids,b,label,flag}
});
const arNum=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const stagesOf=name=>route.map((r,i)=>i).filter(i=>route[i][0]===name);
const countryNames=[...new Set(route.map(r=>r[0]))];
const globeCountries=countryNames.map(n=>{
 const ids=stagesOf(n);
 return {name:n,count:ids.length,
  lat:ids.reduce((s,i)=>s+route[i][3],0)/ids.length,
  lon:ids.reduce((s,i)=>s+route[i][2],0)/ids.length};
});
let gmap=null;
try{
 gmap=Globe.mount(pad,{
  texture:'globe-clay.jpg',mask:'globe-mask.png',
  stages:route.map(v=>({lat:v[3],lon:v[2],country:v[0]})),
  countries:globeCountries,
  isOpen:n=>stagesOf(n).some(i=>i<=unlocked||records[i]>0||(i===level&&practice)),
  onPick:h=>{
   let bi=-1,bd=1e9;
   route.forEach((r,i)=>{const dl=Math.abs(((r[2]-h.lon+540)%360)-180),da=Math.abs(r[3]-h.lat);
    const d=Math.hypot(dl*Math.cos(h.lat*Math.PI/180),da);if(d<bd){bd=d;bi=i}});
   if(bi>=0&&bd<26)chooseCountry(countryOf(bi));
  }
 });
 document.documentElement.classList.add('globeview');
 const st=document.createElement('div');st.className='globe-stand';pad.append(st);
}catch(e){}
const markers=route.map((v,i)=>{
 const b=part(cities,'city','button');b.innerHTML='<img alt="" src="thumbs/'+route[i][4]+'.jpg"><span></span>';b.onclick=()=>select(i);return b
});
for(let dir of [-1,1]){
 const arrow=part(pad,'turn '+(dir<0?'back':'forward'),'button');
 arrow.setAttribute('aria-label',dir<0?'الدولة السابقة':'الدولة التالية');
 arrow.textContent=dir<0?'‹':'›';arrow.onclick=()=>shiftCountry(dir)
}

/* city row: finger-drag slider with momentum + snap */
let cDrag=null,cVel=0,cRaf=0,cMoved=0;
function cityCenterOf(b){const pr=cities.getBoundingClientRect(),cr=b.getBoundingClientRect();return (cr.left-pr.left)-(pr.width-cr.width)/2}
function cityScrollBy(d){cities.scrollLeft+=d}
function cityStop(){if(cRaf)cancelAnimationFrame(cRaf);cRaf=0}
function citySnap(){
 const cards=[...cities.querySelectorAll('.city')].filter(b=>!b.hidden);
 let best=null,bd=1e9;
 cards.forEach(b=>{const d=Math.abs(cityCenterOf(b));if(d<bd){bd=d;best=b}});
 if(best&&bd>1){const d=cityCenterOf(best);
  try{cities.scrollTo({left:cities.scrollLeft+d,behavior:'smooth'})}catch(_){cityScrollBy(d)}}
}
function cityGlide(v){
 cityStop();
 const step=()=>{cityScrollBy(v);v*=0.95;
  if(Math.abs(v)<0.5){cRaf=0;citySnap();return}
  cRaf=requestAnimationFrame(step)};
 cRaf=requestAnimationFrame(step);
}
cities.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 cityStop();cMoved=0;cVel=0;
 cDrag={x:e.clientX,sl:cities.scrollLeft,t:performance.now()};
 try{cities.setPointerCapture(e.pointerId)}catch(_){}
},{passive:true});
cities.addEventListener('pointermove',e=>{
 if(!cDrag)return;
 const dx=e.clientX-cDrag.x,now=performance.now(),dt=Math.max(8,now-cDrag.t);
 cMoved=Math.max(cMoved,Math.abs(dx));
 cities.scrollLeft=cDrag.sl-dx;
 cVel=-dx/dt*16;
 cDrag.x=e.clientX;cDrag.t=now;
},{passive:true});
const cityEnd=e=>{
 if(!cDrag)return;
 const v=cVel;cDrag=null;
 if(Math.abs(v)>0.6)cityGlide(v);else citySnap();
};
cities.addEventListener('pointerup',cityEnd,{passive:true});
cities.addEventListener('pointercancel',()=>{cDrag=null;citySnap()},{passive:true});
cities.addEventListener('click',e=>{if(cMoved>8){e.stopPropagation();e.preventDefault()}},true);
cities.addEventListener('dragstart',e=>e.preventDefault());
cities.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){cityStop();cities.scrollLeft+=e.deltaX}},{passive:true});
const title=part(pad,'atlasTitle');
function focusMap(){
 if(gmap&&gmap.refresh)gmap.refresh();
 const idx=countryOf(level),changed=idx!==selectedCountry;
 selectedCountry=idx;cities.className=idx===1||idx===2?'cities saudi':'cities';
 zones.forEach(({ids,b,flag,label},i)=>{
   const delta=(i-idx+18)%12-6;
   const lit=ids.some(v=>v<=unlocked||records[v]>0||(v===level&&practice));
   const done=ids.every(v=>records[v]===750);
   const state=lit?(done?'complete':'lit'):'dim';
   const position=delta===0?'center':delta===-1?'west':delta===1?'east':delta<0?'farWest':'farEast';
   b.className='country '+state+' '+position;
   b.tabIndex=Math.abs(delta)>1?-1:0;
   b.setAttribute('aria-hidden',String(Math.abs(delta)>1));
   b.setAttribute('aria-label',label.textContent+(lit?'':' مقفولة'));
   flag.className='port '+state;flag.setAttribute('aria-current',String(!delta));
 });
 markers.forEach((b,i)=>{
   b.hidden=countryOf(i)!==idx;
   const open=i<=unlocked||i===level&&practice;
   b.className='city '+(open?'lit':'dim');
   b.querySelector('span').textContent=(records[i]===750?'✓ ':open?'':'🔒 ')+route[i][1];
   b.setAttribute('aria-current',String(i===level))
 });
 const cur=markers[level];
 if(cur&&!cur.hidden){const centre=()=>{const d=cityCenterOf(cur);if(Math.abs(d)>1){cityStop();cityScrollBy(d)}};
  centre();requestAnimationFrame(centre);setTimeout(centre,140)}
 const locked=level>unlocked&&!practice;
 title.innerHTML='<b>'+route[level][0]+'</b><span>•  '+arNum(stagesOf(route[level][0]).length)+' مدن</span>';
 if(gmap){const cn=route[level][0];gmap.setSelected(cn);if(changed)gmap.focus(globeCountries.find(c=>c.name===cn)?.lon||0)}
 halo.hidden=spot.hidden=locked;
 if(changed&&spot.animate)spot.animate([{opacity:0,transform:'translateY(-14%)'},{opacity:1,transform:'none'}],{duration:630});
}
pad.onpointerdown=e=>{
 if(e.target.closest('.ports,.turn,.cities'))return;
 drag=[e.clientX,e.clientY,e.pointerId,e.target.closest('button')]
};
pad.onpointermove=e=>{
 if(!drag||drag[2]!==e.pointerId)return;
 const dx=e.clientX-drag[0];
 if(Math.abs(dx)>8)pad.setPointerCapture(e.pointerId);
 yaw=Math.max(-1,Math.min(1,dx/110));
};
pad.onpointerup=e=>{
 if(!drag||drag[2]!==e.pointerId)return;
 const dx=e.clientX-drag[0];drag=null;
 if(Math.abs(dx)>30){movedAt=performance.now();shiftCountry(dx<0?1:-1)}
};
pad.onpointercancel=()=>drag=null;
function world(){
 if(!drag)yaw*=.8;
 if(Math.abs(yaw)<.002)yaw=0;
 if(yaw||stage.style.transform){
   stage.style.transform=yaw?'translateX('+yaw*10+'%) rotateY('+yaw*8+'deg)':''
 }
 const sheet=kitty?catSheet:faris?mount:chef?hen:sheets[Math.floor(rideTime*24)%144/12|0];
 if(spot.hidden||!sheet?.naturalWidth)return;
 miniG.clearRect(0,0,252,324);
 miniG.save();miniG.translate(126,295);miniG.scale(.395,.395);renderRider(0,0,miniG);miniG.restore()
}
if(gmap){pad.onpointerdown=pad.onpointermove=pad.onpointerup=pad.onpointercancel=null}
