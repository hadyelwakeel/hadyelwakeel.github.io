let breeze=0;
function sea(){
 g.save();g.translate(-10-x*8+Math.sin(d*.04)*2,-10);g.scale(520/941,924/1672);
 const T=breeze,S=Math.sin,C=Math.cos;
 // Reflections stay within the East River and the bay at Rio.
 if(level>14){
   const mask=level===16?'M0 532L186 531 163 485 401 482 278 585 394 653 215 691 0 599Z':level===18?'M0 466L96 467 48 646 152 684 398 656 540 665 453 709 136 751 0 730Z':'M0 473L178 477 120 536 352 551 238 598 177 663 0 649Z';
   g.clip(new Path2D(mask));
   for(let i=0;i<106;i++){
    const light=S(T*2.25+i*31);
    if(light>.18)ellipse((i*67+T*6)%520,468+(i*47)%282,3+light*10,1.4,'rgba(255,244,197,'+light*.83+')')
   }
   g.restore();return
 }
 if(level===14){
   g.clip(new Path2D('M0 621L265 623 437 677 457 714 374 776 0 816Z'));
   for(let i=0;i<100;i++){
     const light=S(T*2.25+i*31);
     if(light>.18)ellipse((i*67+T*6)%466,626+(i*47)%182,2+light*10,1.25,'rgba(237,255,255,'+light*.83+')')
   }
   g.restore();return
 }
 if(level>=10){
   const rio=level===11;
   g.clip(new Path2D(rio?'M184 568 L424 588 560 629 396 694 235 655Z':'M426 736 L717 733 658 806 526 801Z'));
   for(let i=0;i<60;i++){
     const x0=(rio?180:420)+(i*67+T*6)%380,y0=(rio?564:736)+(i*31)%(rio?133:74);
     const light=S(T*2.2+i*31);
     if(light>0)ellipse(x0,y0,2+light*9,1.5,'rgba(255,242,188,'+light*.8+')')
   }
   g.restore();return
 }
 const alex=level===2;
 g.save();g.clip(alex?new Path2D('M0 420 L300 425 300 534 270 592 341 610 220 685 107 710 0 640Z'):new Path2D('M0 257 L300 257 180 345 289 387 415 444 456 522 285 600 0 572Z'));
 // Fixed-height glints glide sideways. Never resample the coast or move it vertically.
 if(alex){
   for(let i=0;i<78;i++){
     const yy=427+(i*59.7)%275;
     const xx=((i*172.704-T*5-d*(.65+(yy-427)/160))%380+380)%380;
     const light=Math.max(0,S(T*1.55+i*47));
     if(light>.3)ellipse(xx,yy,(4+i%13)*light,.95,'rgba(245,253,255,'+.52*light*light+')')
   }
 }else{
 for(let i=0;i<165;i++){
 let xx=(i*172.704+T*9)%490, yy=270+(i*59.7)%325+S(T*1.6+i)*3;
 let j=Math.max(0,S(T*2.7+i*47))**5;
 if(j>.06)ellipse(xx,yy,(2+i%10)*j,1.3*j,'rgba(231,255,255,'+.83*j+')')
 }
 for(let i=0;i<6;i++){
 let q=(T*.23+i/6)%1;g.strokeStyle='rgba(232,255,255,'+(.55*S(q*Math.PI))+')';g.lineWidth=1+3*q;g.beginPath();
 for(let k=0;k<45;k++){let a=Math.min(87,k*2)*.029;g.lineTo(198+(79+q*132)*S(a)+4*S(16*a+T),365+(75+q*104)*(1-C(a))+3*S(24*a-T))}g.stroke()
 }
 }
 if(alex){g.restore();g.save();g.clip(new Path2D('M0 257 L300 257 180 345 289 387 415 444 456 522 285 600 0 572Z'))}
 for(let i=0;i<2;i++){
 let p=(T+8-i*.44)%9;if(p<0||p>1.8)continue;
 let a=p/1.8,xx=40+154*a,yy=467+46*i;
 g.save();g.beginPath();g.rect(0,200,400,yy-200);g.clip();g.translate(xx,yy+22-88*4*a*(1-a));g.rotate(Math.atan((2*a-1)*1.8));g.scale(.83,.83);
 g.fillStyle='#153f61';g.fill(new Path2D('M-28 4 Q-25 -5 -8 -9 L-12 -20 Q-4 -19 1 -10 Q18 -12 23 -4 L31 -2 Q30 1 19 2 Q12 6 6 6 L-4 13 L-2 5 Q-17 1 -27 8 L-35 15 L-35 6 L-45 3Z'));
 ellipse(11,1,11,2,'#83bfd4');ellipse(17,-4,1,1,'#081827');g.restore();
 for(let k=0;k<15;k++){let f=Math.min(a,1-a)*7;if(f<1)ellipse((a<.5?48:182)+(k-7)*4*f,yy-(k%6+1)*16*f*(1-f),2,3,'#ecffffcc')}
 }
 g.restore();
 g.restore()
}
let scrape;let music=true,sound=true,mBus,sBus,wind,roll,seaNoise,beat=0,nextNote=0;
function controls(){
 for(const id of ['music','sound']){
 const btn=document.getElementById(id);
 try{if(localStorage.getItem('coast'+id)==='0'){if(id==='music')music=false;else sound=false}}catch{}
 function sync(){let on=id==='music'?music:sound;btn.textContent=(id==='music'?'♫ موسيقى':'◖ مؤثرات')+(on?' ✓':' ×');btn.setAttribute('aria-pressed',String(on));try{localStorage.setItem('coast'+id,on?'1':'0')}catch{}}
 btn.onclick=()=>{if(id==='music')music=!music;else {sound=!sound;if(!sound)stopCue()}sync()};sync()
 }}
function setupMix(){
 if(!audio||sBus)return;
 function bus(dst){let a=audio.createGain();a.gain.value=0;a.connect(dst);return a}
 sBus=bus(audio.destination);mBus=bus(audio.destination);
 let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),v=b.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
 function noise(freq,type){let o=audio.createBufferSource(),f=audio.createBiquadFilter(),a=bus(sBus);o.buffer=b;o.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=.75;o.connect(f);f.connect(a);o.start(0,Math.random());return a}
 fxNoise=b;scrape=noise(2660,'bandpass');wind=noise(420,'lowpass');roll=noise(145,'bandpass');seaNoise=noise(1800,'bandpass')
}
let lastAudioUpdate=-1;
function mix(){
 if(!sBus)return;
 let active=mode==='play',now=audio.currentTime;
 function set(a,v){
   if(a.lastTarget===v)return;
   a.lastTarget=v;a.gain.setTargetAtTime(v,now,.045)
 }
 set(sBus,active&&sound?1:0);set(mBus,active&&music?1:0);
 if(!active||now-lastAudioUpdate<.029)return;lastAudioUpdate=now;
 set(wind,.11+d*.00016+.04*h);set(scrape,grind ? .14+.035*Math.sin(d*6):0);set(roll,grind||drop||h>.02?0:(.15+.04*Math.sin(d*4.2)+Math.abs(tilt)*.18));set(seaNoise,!coastal()?0:.022+.012*Math.sin(t*1.5));
 if(!music||nextNote>now+.11)return;
 let when=Math.max(now,nextNote);nextNote=when+.27;
 let i=beat++%64,root=[50,45,47,43,50,45,43,45][i>>3],j=i%8;
 function note(p,l,volume,type){let o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.value=440*2**((p-69)/12);a.gain.setValueAtTime(0,when);a.gain.linearRampToValueAtTime(volume,when+.015);a.gain.exponentialRampToValueAtTime(.0001,when+l);o.connect(a);a.connect(mBus);o.start(when);o.stop(when+l+.02)}
 note(root+[0,7,12,16,19,12,7,14][j]-(root===47&&j===3?1:0),.78,.044,'triangle');
 if(j%4===0)note(root-12,1.2,.085,'sine');
 if(i%4===2)note([78,76,73,76,74,78,79,76,78,81,76,73,71,74,73,69][i>>2],1.13,.027,'sine')
}

// One-shot effects have their own path because the ambient bus fades after a win.
const cues=new Map();
let nextCall=0,callVariant=0,currentCue=null;
function loadCues(){
 if(!audio||!audio.decodeAudioData)return;
 for(const key of ['camel0','camel1','victory']){
  if(cues.has(key))continue;
  const task=fetch(key+'.mp3').then(r=>{if(!r.ok)throw Error(key);return r.arrayBuffer()})
   .then(bytes=>audio.decodeAudioData(bytes)).catch(()=>{cues.delete(key);return null});
  cues.set(key,task)
 }
}
function stopCue(){
 const old=currentCue;currentCue=null;
 if(!old?.node)return;
 old.gain.gain.setTargetAtTime(0,audio.currentTime,.012);
 old.node.stop(audio.currentTime+.06)
}
async function playCue(key){
 if(!sound||!audio||!cues.has(key))return;
 stopCue();
 const request=currentCue={},clip=await cues.get(key);
 if(request!==currentCue||!sound||!clip||document.hidden)return;
 const win=key==='victory';
 if(win?mode!=='win':mode!=='play'||!faris||act)return;
 const node=request.node=audio.createBufferSource(),gain=request.gain=audio.createGain();
 node.buffer=clip;node.playbackRate.value=win?1:.94+Math.random()*.12;
 gain.gain.value=win ? .51 : .42;
 node.connect(gain);gain.connect(audio.destination);
 node.onended=()=>{node.disconnect();gain.disconnect();if(currentCue===request)currentCue=null};
 node.start()
}
function camelCall(){
 if(!faris||!sound||!audio||t<nextCall||act||drop||grind||d>700)return;
 if(items.some(o=>!o.coin&&!o.hit&&o.z>=d&&o.z-d<12))return;
 nextCall=t+11+Math.random()*5;
 playCue('camel'+callVariant);
 callVariant=1-callVariant
}

// Short Foley gestures. The noise sample is shared with the wind generator.
let fxNoise;
function rushFx(kind){
 if(!sound||!audio||!fxNoise||!audio.createBiquadFilter)return;
 const now=audio.currentTime;
 function part(type,from,to,len,vol,delay=0,bus=sBus){
  const start=now+delay,noise=type==='air';
  const src=noise?audio.createBufferSource():audio.createOscillator(),amp=audio.createGain();
  let osc=src;
  if(noise){
   src.buffer=fxNoise;osc=audio.createBiquadFilter();osc.type='bandpass';osc.Q.value=1.1;
   src.connect(osc)
  }else src.type=type;
  osc.frequency.setValueAtTime(from,start);osc.frequency.exponentialRampToValueAtTime(to,start+len);
  amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(vol,start+len*.19);
  amp.gain.exponentialRampToValueAtTime(.0001,start+len);
  osc.connect(amp);amp.connect(bus);
  src.start(start);src.stop(start+len+.01)
 }
 switch(kind){
 case 'descent':part('air',310,2000,1.22,.25);part('air',1700,240,.94,.17,.31);break;
 case 'jump':part('air',530,3400,.42,.21);if(chef)for(let j=0;j<3;j++)part('air',1750,370,.17,.22,j*.12);break;
 case 'slide':part('air',2450,330,.79,.25);part('air',840,340,.36,.17,.13);break;
 case 'land':part('sine',155,55,.18,.19);part('air',1280,220,.16,.24);break;
 case 'turn':part('air',710,2200,.19,.13);break;
 case 'look':part('triangle',490,895,.21,.037);part('triangle',895,410,.34,.044,.19);part('sine',1790,820,.3,.016,.19);break;
 case 'birds':for(let j=0;j<3;j++)part('sine',1590+210*j,3400,.105,.034,j*.14,audio.destination);break;
 case 'bonk':part('sine',320,65,.23,.19,0,audio.destination);part('triangle',178,492,.26,.064,.13,audio.destination);break;
 }
}
