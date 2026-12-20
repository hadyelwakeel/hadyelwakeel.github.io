// Draw every surface feature in metres using the same perspective as the obstacles.
const turns=[[645,810],[612,785],[599,738],[613,735],[621,796],[620,873],[625,868],[626,830],[585,751],[635,764],[628,818],[649,751],[587,748],[620,811],[598,735],[658,737],[618,680],[624,734],[645,687],[625,743],[633,748],[618,760],[612,772],[616,758]];
function cameraZoom(){return 1+.11*(1-Math.exp(-d/55))+.145*d/750}
// Curved-track stages: the whole world layer swings as the rider advances, so the
// road bends and the camera leans into the turn instead of staring down a straight lane.
const curves={21:{len:330,turn:.075,pan:22,amp:120},23:{len:420,turn:.05,pan:14,amp:70}};
function curveAt(id){return curves[id]||null}
function camera(){
 const [cx,cy]=turns[level],zoom=cameraZoom();
 // Steady advance toward the vanishing point, independent of steering.
 g.save();g.translate(cx/1.8,cy/1.8);g.scale(zoom,zoom);g.translate(-cx/1.8,-cy/1.8);
 const cv=curveAt(level);
 if(cv&&mode==='play'){
  const ph=d/cv.len*Math.PI*2,ease=Math.min(1,d/60);
  const rot=Math.sin(ph)*cv.turn*ease,pan=Math.sin(ph)*cv.pan*ease;
  g.translate(250+pan,640);g.rotate(rot);g.translate(-250,-640)
 }
}
const roadDepth=52;
function proj(z,L){
 const [vx,vy]=turns[level],s=Math.max(0,1-z/roadDepth)/(1+z/10),f=Math.max(0,1-s);
 const bend=(level===0||level>=7?1.15:1.94),cv=curveAt(level);
 const sway=cv?cv.amp*(Math.sin((d+z)/cv.len*Math.PI*2)-Math.sin(d/cv.len*Math.PI*2)):0;
 const cx=450+(vx-450)*(s>1&&(level===0||level>=7)?-.7*(s-1):Math.pow(f,bend))+(-14*x+3.6*Math.sin(.04*d))*f+sway*f;
 return [cx+laneWidthNow()*L*s*(1+.17*f),vy+(1427-vy)*s-85*Math.max(0,1-d/16)**2*(1-s),s]
}
function stripe(a,b,lane,half,color){
 const steps=Math.max(1,Math.ceil((b-a)/.95));
 g.beginPath();
 for(let side of [-1,1])for(let k=0;k<=steps;k++){
  let z=side<0?a+(b-a)*k/steps:b-(b-a)*k/steps;
  let [X,Y]=proj(z,lane+side*half);
  g.lineTo(X,Y)
 }
 g.closePath();g.fillStyle=color;g.fill()
}
function roadside(z,k,side){
 if(side===1&&sponsorStops.has(k))return sponsorBoard(z);
 const [X,Y,s]=proj(z,side*1.69);
 if(s<.055)return;
 g.save();g.translate(X,Y);g.scale(s,s);g.globalAlpha=Math.min(1,(s-.055)*8);
 ellipse(14,0,25,6,'#37253c55');
 const marker=k%5===0;
 g.fillStyle='#233e50';g.fillRect(-6,-95,12,96);
 g.fillStyle='#fff3d0';g.fillRect(-7,-90,14,58);
 g.fillStyle='#ff822e';g.fillRect(-7,-77,14,20);
 if(marker){
  g.fillStyle='#fff8ca';g.fillRect(-58,-162,116,78);
  g.fillStyle='#075864';g.fillRect(-54,-158,108,70);
  g.fillStyle='#fff';g.font='bold 35px Arial';g.textAlign='center';g.fillText(k*10+' m',0,-111)
 }
 g.restore()
}
function road(){
 const paint=level===6?'#ffe0b5cc':'#fff9d7cf';
 for(let side of [-1,1]){
  stripe(-3,30,side*1.51,.046,'#5e432a47');
  stripe(-3,30,side*1.51,.029,paint)
 }
 for(let k=Math.floor((d+32)/2.5);k>=Math.floor((d-3)/2.5);k--){
  let z=k*2.5-d;if(z< -3)continue;
  const [X,Y,s]=proj(z,0);g.save();g.globalAlpha=Math.min(1,s*3);
  g.strokeStyle='#49281038';g.lineWidth=2*s;g.beginPath();g.moveTo(proj(z,-1.5)[0],Y);g.lineTo(proj(z,1.5)[0],Y);g.stroke();
  for(let side of [-1,1]){
   if(k%2===0)stripe(z,z+2.35,side*.5,.027,paint);
   stripe(z,z+.68,side*1.51,.038,k%2?'#ff9235':'#fffdeb');
   if(k%4===0&&k>0&&k<=300)roadside(z,k/4,side)
  }
  g.restore()
 }
 const left=750-d;
 if(left<32){
  for(let j=0;j<2;j++)for(let i=0;i<18;i++)stripe(left+j*.52,left+(j+1)*.52,(i-8.5)/6,.084,(i+j)%2?'#fff7db':'#173047')
 }
}
const guidance=['اسحب يمين وشمال للتوجيه • فوق للنط • تحت للزحلقة','سنجاب بيقطع الطريق • انط فوقها أو غيّر مسارك','حاجزين جنب بعض • اختار المسار الفاضي','حاجز بعرض الطريق • انط مع السهم','بوابة كاملة • اسحب لتحت عشان تعدّي','سناجب أسرع وحواجز مزدوجة • راقب الأسهم','تحدّي طوكيو • بدّل بين النط والزحلقة','انط فوق الباندا على السور','راقب السناجب وغيّر مسارك','تحدّي أبوظبي • راقب الأسهم','نيويورك • خد بالك من السناجب','ريو • راقب الأرانب والحواجز','تبوك • انط فوق الحواجز وسط الجبال','المدينة المنورة • بدّل بين النط والزحلقة','كورنيش الدمام • راقب السناجب عند البحر','الأقصر • انط بين المعابد','أسوان • راقب الطريق جنب النيل','القدس • خليك مستعد للحواجز','بيروت • اتزلّق عند البوابة','تونس • راقب الأرانب','مراكش • آخر تحدّي في الرحلة','باريس • راقب الحواجز وسط الشوارع','جازان • راقب السناجب عند البحر','موسكو • راقب الحواجز عند الساحة'];
function course(){
 resetRail();items=[];
 for(let i=0;i<30;i++){
  let z=22+i*24,L=[0,1,-1,1,0,-1,0][(i+level*2)%7];
  if(comboDemo&&level===0&&i<2){
   items.push({z,L:0,high:true},{z:z+7,L:0,high:false});continue
  }
  if(i===(railDemo&&level===0?0:3)||i===12||i===22){
   L=i===12?-1:i===22?1:0;
   items.push({rail:true,z,L,length:28});
   for(let m=6;m<=26;m+=4)items.push({z:z+m,L,coin:true,bonus:true});
   i++;continue
  }
  const animal=level>=1&&i%(level>=5?4:level>=3?5:7)===1;
  const wide=level>=3&&!animal&&i%(level===6?3:6)===2;
  const high=wide?level>=4&&i%2===0&&i%12!==8:!animal&&(i+level)%3===1;
  if(animal)L=level===1||i===1?0:L;
  for(let j=0;j<3;j++)items.push({z:z-12+j*3,L,coin:true});
  if(wide){for(let lane of [-1,0,1])items.push({z,L:lane,high,wide:true});continue}
  items.push({z,L,high,animal,dir:L||((i+level)%2?1:-1)});
  if(level>=2&&i>1&&i%(level>=5?2:3)===0)items.push({z,L:L===0?1:0,high:animal?false:level>=5?!high:high})
 }
}
function crossingLane(o,z){return o.L-o.dir*z/(level>=5?8:10)}

const wildlife=new Image();
wildlife.src='skate/crossing.png';
const animals=[
 {name:'الباندا',row:0,width:138,rate:9,feet:274},
 {name:'السنجاب',row:1,width:146,rate:15,feet:595},
 {name:'الفرخة',row:2,width:136,rate:13,feet:916},
 {name:'الأرنب',row:3,width:151,rate:11,feet:1218}
];
function species(){return animals[[0,1,2,2,3,1,0,0,1,3,1,3,3,1,1,2,2,3,1,3,1,1,1,1][level]]}
function drawAnimal(o,z){
 const lane=crossingLane(o,z);
 if(Math.abs(lane)>2.25)return;
 const [X,Y,s]=proj(z,lane),a=species();
 const cycle=rideTime*a.rate+o.z*.11,frame=Math.floor(cycle)%4;
 const left=[0,314,628,936,1254],top=[40,340,641,957];
 const sx=left[frame],sy=top[a.row],w=left[frame+1]-sx;
 const k=a.width/314,hop=(a.row===3?10:4)*(1-Math.cos((cycle-1)*Math.PI/2));
 g.save();g.translate(X,Y);g.scale(s*o.dir,s);
 g.globalAlpha=Math.min(1,(2.25-Math.abs(lane))*2);
 ellipse(0,0,a.width*.43,10,'#36203669');
 g.scale(k,k);
 g.drawImage(wildlife,sx,sy,w,288,-w/2,sy-a.feet-hop,w,288);
 g.restore()
}
const laneWidthBase=272, railHeight=109,deckLift=railHeight-36;
// Newer city stages ride a wider three-lane road; original stages keep their width.
const wideRoad=new Set([18,21,22,23]);
function laneWidthNow(){return wideRoad.has(level)?laneWidthBase*1.28:laneWidthBase}
let grind=null,grindTime=0,drop=0,launch=0;
const railFrames=Array.from({length:4},()=>new Image());
function resetRail(){grind=null;drop=launch=grindTime=0}
function beginRail(o){
 o.hit=true;grind=o;grindTime=0;act='';h=age=0;x=l=o.L;tilt=0;beep(870,390)
}
function railStep(dt){
 if(grind){
  grindTime+=dt;
  if(d>=grind.z+grind.length){grind=null;drop=.42;launch=0}
 }else if(drop>0){drop=Math.max(0,drop-dt);if(!drop)beep(128,48)}
 if(act!=='jump')launch=0
}
function railLift(){
 if(grind)return deckLift;
 if(drop)return (deckLift)*(1-(1-drop/.42)**2)+23*Math.sin(Math.PI*drop/.42);
 return launch*Math.max(0,1-(Math.max(0,age-takeoff)/(touch-takeoff))**2)
}
function railDraw(o,z){
 const far=Math.min(42,z+o.length),near=Math.max(-2.3,z);
 if(far<=near)return;
 function point(Z,H){let [a,b,k]=proj(Z,o.L);return [a,b-H*k,k]}
 function bar(p,q,w,col){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}
 g.save();g.lineCap='round';
 for(let i=0;i<=o.length;i+=4){
  const Z=z+i;if(Z<near||Z>far)continue;
  let foot=point(Z,0),top=point(Z,faris||chef?deckLift:railHeight),k=foot[2];
  ellipse(foot[0]+12*k,foot[1],36*k,7*k,'#392a2666');
  bar(foot,top,19*k,'#203649');bar(foot,top,8*k,'#9bb6c9');
  bar(point(Z,8),point(Z,30),18*k,'#f59018');
  ellipse(foot[0],foot[1],22*k,6*k,'#172e3f')
 }
 for(let q=far;q>near;q-=.55){
  const p=Math.max(near,q-.55),k=proj(p,0)[2];
  bar(point(p,0),point(q,0),15*k,'#37261936');
  if(faris||chef){
   const [ax,ay]=point(p,deckLift),[bx,by,j]=point(q,deckLift);
   g.fillStyle='#744125';g.fillRect(ax-100*k,ay,200*k,13*k);
   g.fillStyle=Math.round((far-q)/.55)%2?'#e8ad5f':'#c98749';
   g.beginPath();g.moveTo(ax-100*k,ay);g.lineTo(ax+100*k,ay);g.lineTo(bx+100*j,by);g.lineTo(bx-100*j,by);g.closePath();g.fill();
   for(let side of [-1,1])bar([ax+side*96*k,ay],[bx+side*96*j,by],6*k,'#fff1bf');
   continue
  }
  for(const [H,w,color] of [[railHeight-13,28,'#152c41'],[railHeight-9,20,'#7898ab'],[railHeight-2,8,'#e7fdff']])
   bar(point(p,H),point(q,H),w*k,color)
 }
 if(!faris&&!chef&&z>=near){
  let [a,b,k]=point(near,railHeight-12);
  ellipse(a,b,15*k,15*k,'#ffbc32');ellipse(a,b,9*k,9*k,'#192c41')
 }
 g.restore()
}
function railRider(X,Y){
 const frame=grind?(grindTime<.12?Math.floor(grindTime*66):8+Math.floor((grindTime-.12)*24)%32):40+Math.min(7,Math.floor((.42-drop)*20));
 const sheet=railFrames[Math.floor(frame/12)];
 const sc=1.93*skaterScale;
 g.save();g.translate(X,Y-railLift()*(1+(1-skaterScale)*36/deckLift));g.scale(sc,sc);
 g.drawImage(sheet,frame%4*320,Math.floor(frame%12/4)*400,320,400,-160,-380,320,400);g.restore();
 if(!grind)return;
 g.save();g.translate(X,Y-railHeight);g.lineCap='round';
 for(let i=0;i<12;i++){
  let q=(grindTime*4.7+i*.271)%1,a=(i%2?1:-1)*(24+13*(i%6));
  g.strokeStyle=i%2?'#ffd038':'#fffbc1';g.lineWidth=4*(1-q)+.4;
  g.beginPath();g.moveTo(q*a,64*q*q-16*q);g.lineTo((q+.12)*a,64*q*q-9*q);g.stroke()
 }
 g.restore()
}

// Roadside art only. Distances are in tens of metres, between distance markers.
const sponsorLogo=new Image();
sponsorLogo.src='secret-taste.webp';
const sponsorStops=new Set([3,19,36,53,69]);
function sponsorBoard(z){
 const [X,Y,s]=proj(z,1.72);
 if(!sponsorLogo.naturalWidth||s<.095||X-154*s>900)return;
 g.save();
 g.translate(X,Y);
 g.scale(s,s);
 g.globalAlpha=Math.min(1,(s-.095)*9);
 ellipse(14,0,65,12,'#25233166');
 const block=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 block(-16,-270,32,270,'#202731');
 block(-12,-270,9,265,'#a5b1b0');
 block(-32,-22,64,22,'#323b43');
 block(-32,-21,64,7,'#ff9926');
 g.transform(1,-.055,0,1,0,0);
 function panelAt(x,y,w,h,r,color){
  g.fillStyle=color;g.beginPath();
  if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
  g.fill()
 }
 panelAt(-146,-564,302,344,25,'#422822');
 panelAt(-153,-574,302,344,25,'#131b24');
 panelAt(-146,-567,288,330,19,'#ff9410');
 panelAt(-139,-560,274,256,14,'#fff');
 g.drawImage(sponsorLogo,-131,-550,258,234);
 g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
 g.fillStyle='#211b18';g.font='900 41px Arial, sans-serif';
 g.fillText('المذاق السري',-2,-272,262);
 g.restore()
}
