// Riyadh's new environment is an independent perspective layer. All gameplay
// positions are still computed by downhill.js/proj; these props never collide.
const riyadhArt={};
let riyadhLoad=null,riyadhComplete=false,riyadhMiddle=null;
const riyadhShadows={};
let riyadhLeftFrames=null;
const riyadhLayout={left:{edge:1.88,wall:3.05,palm:3.03,flower:2.48,lamp:2.23,building:5.72},right:{edge:1.54,wall:3.76,palm:2.71,flower:2.20,lamp:1.95,building:5.43}};
const riyadhPlants=['palm_01','palm_02','palm_03','palm_04','bougainvillea_pink','bougainvillea_white','shrub_green','flowers_pink'];
const riyadhStatic=['sky','kingdom_tower','faisaliah_tower','skyline','villa_right','street_lamp','sidewalk','wall_texture','road','villa_view_07'];
function loadRiyadh(){
 if(riyadhLoad)return riyadhLoad;
 riyadhLoad=Promise.all([...riyadhStatic,...riyadhPlants].map(name=>{
  const image=new Image();image.src='riyadh-assets/'+name+'.webp';riyadhArt[name]=image;return ready(image);
 })).then(()=>{riyadhBuildShadows();riyadhComplete=true;return true}).catch(()=>{riyadhComplete=false;riyadhLoad=null;return false});
 return riyadhLoad;
}
function riyadhSprite(n,X,Y,H,seed=0,alpha=1){
 const im=riyadhArt[n];if(!im?.naturalWidth||alpha<=.001||H<2)return;
 const wind=riyadhPlants.includes(n),iw=im.naturalWidth/(wind?4:1),ih=im.naturalHeight/(wind?2:1);
 const W=H*iw/ih;
 if(X+W/2<0||X-W/2>900||Y<0||Y-H>1600)return;
 g.globalAlpha=alpha;
 if(wind){
  const f=riyadhFrame(seed);
  g.drawImage(im,f%4*iw,Math.floor(f/4)*ih,iw,ih,X-W/2,Y-H,W,H)
 }else g.drawImage(im,X-W/2,Y-H,W,H);
 g.globalAlpha=1;
}
function riyadhRoadPath(half){
 g.beginPath();
 for(let i=0;i<=38;i++){let [X,Y]=proj(52-i*55/38,-half);if(i===0)g.moveTo(X,Y);else g.lineTo(X,Y)}
 for(let i=0;i<=38;i++){let [X,Y]=proj(-3+i*55/38,half);g.lineTo(X,Y)}
 g.closePath();
}
function riyadhQuad(a,b,c0,e){
 g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c0[0],c0[1]);g.lineTo(e[0],e[1]);g.closePath();
}
// Each strip is attached to absolute metres on the course: no stationary texture.
function riyadhPaving(){
 const step=4.4,base=Math.floor(d/step);
 const A=riyadhLayout.left,B=riyadhLayout.right;
 const zones=[[-15,-A.wall,'road','#cfa777',.48],[-A.wall,-A.edge,'sidewalk','#dfbb8d',.75],[-A.edge,B.edge,'road','#d3a06f',.50],[B.edge,B.wall,'sidewalk','#dfbb8d',.75],[B.wall,15,'road','#cfa777',.48]];
 for(let k=12;k>=-1;k--){
  const z0=(base+k)*step-d,z1=z0+step,far=Math.min(51.95,z1),near=Math.max(-3,z0);
  if(far<=near)continue;
  for(const [lo,hi,name,color,opacity] of zones){
   const a=proj(far,lo),b=proj(far,hi),c0=proj(near,hi),e=proj(near,lo);
   const minX=Math.min(a[0],b[0],c0[0],e[0]),maxX=Math.max(a[0],b[0],c0[0],e[0]),minY=a[1],maxY=e[1];
   if(maxX<0||minX>900||maxY<0||minY>1600||maxY-minY<.1)continue;
   const tex=riyadhArt[name],tw=tex.naturalWidth,th=tex.naturalHeight;
   const sy=(z1-far)/step*th,sh=(far-near)/step*th;
   // Project the same texel positions onto the quadrilateral at each frame.
   // Subdivide the strip in depth for perspective-correct width (without shaders).
   g.save();riyadhQuad(a,b,c0,e);g.clip();g.fillStyle=color;g.fillRect(minX,minY,maxX-minX,maxY-minY+.5);
   g.globalAlpha=opacity;
   const sections= maxY-minY>100?5:maxY-minY>35?3:1;
   for(let j=0;j<sections;j++){
    const zA=far-(far-near)*j/sections,zB=far-(far-near)*(j+1)/sections;
    const A=proj(zA,lo),B=proj(zA,hi),C=proj(zB,hi),D=proj(zB,lo);
    const h=D[1]-A[1];if(h<.1)continue;
    const l=Math.min(A[0],D[0]),r=Math.max(B[0],C[0]);
    g.drawImage(tex,0,sy+sh*j/sections,tw,sh/sections,l,A[1],r-l,h+.55);
   }
   g.restore();
  }
 }
}
function riyadhBackground(){
 const sky=riyadhArt.sky,travel=Math.min(1,d/750);
 // Background remains independent from the foreground, with restrained parallax.
 g.fillStyle='#dcb88b';g.fillRect(0,0,900,1600);
 const sw=sky.naturalWidth,sh=sky.naturalHeight,sy=sh*.10;
 g.drawImage(sky,0,sy,sw,sh-sy,0,0,900,815);
 const baseline=650+travel*23,shift=-x*8,zoom=1+travel*.15;
 riyadhSprite('skyline',460+shift,baseline+70,270*zoom);
 riyadhSprite('kingdom_tower',340+shift,baseline+8,500*zoom);
 riyadhSprite('faisaliah_tower',640+shift,baseline+15,445*zoom);
 // Only distant architecture may remain in the backdrop. No painted road,
 // palm shadows, or close foliage: all of that is reconstructed in world space.
 if(!riyadhMiddle){
  const cv=document.createElement('canvas');cv.width=900;cv.height=1600;
  const m=cv.getContext('2d');m.drawImage(pics[level],0,0,900,1600);
  m.globalCompositeOperation='destination-in';
  const mask=m.createLinearGradient(0,0,0,1600);
  for(const [y,a] of [[0,0],[575,0],[690,.9],[770,1],[865,1],[915,0],[1600,0]])mask.addColorStop(y/1600,'rgba(0,0,0,'+a+')');
  m.fillStyle=mask;m.fillRect(0,0,900,1600);
  // The distant panorama is kept only as a horizon backdrop; the moving
  // compound below occludes its near wall. Avoid cutting holes into the sky.
  riyadhMiddle=cv;
 }
 g.drawImage(riyadhMiddle,-x*5,0,900,1600);
 const gy=proj(51.95,0)[1];g.fillStyle='#d3ae80';g.fillRect(0,gy,900,1600-gy);
 riyadhPaving();
 // Continue the distant residential landscape behind the far wall. Mask the
 // street opening to keep all moving road pixels free of painted-in scenery.
 g.save();g.beginPath();g.rect(0,gy,900,Math.max(0,930-gy));
 for(let i=0;i<=38;i++){const [X,Y]=proj(52-i*55/38,-riyadhLayout.left.edge);if(i===0)g.moveTo(X,Y);else g.lineTo(X,Y)}
 for(let i=0;i<=38;i++){const [X,Y]=proj(-3+i*55/38,riyadhLayout.right.edge);g.lineTo(X,Y)}g.closePath();
 // Separate the horizontal band and street exclusion to avoid filling the
 // street below the band when using the even-odd rule.
 g.clip('evenodd');g.beginPath();g.rect(0,gy,900,Math.max(0,930-gy));g.clip();
 g.drawImage(riyadhMiddle,-x*5,0,900,1600);g.restore();
}
// Pre-tint the exact 8 animation frames once, keeping the original alpha mask.
function riyadhBuildShadows(){
 for(const name of riyadhPlants){
  const im=riyadhArt[name],cv=document.createElement('canvas');
  cv.width=im.naturalWidth;cv.height=im.naturalHeight;
  const c=cv.getContext('2d');c.drawImage(im,0,0);
  c.globalCompositeOperation='source-in';c.fillStyle='#48382d';c.fillRect(0,0,cv.width,cv.height);
  riyadhShadows[name]=cv;
 }
}
function riyadhShadow(o){
 const im=riyadhShadows[o.name];if(!im)return;
 const palm=o.name.startsWith('palm'),z=o.z,L=o.lane;
 // Fixed sun direction in WORLD space. Base and far tip share the same
 // projection used for lane movement, so the shadow travels with the plant.
 const len=o.H/680,spread=palm? .63*len : .22,run=palm? 4.5*len : .6;
 const [X,Y,s]=proj(z,L),tip=proj(Math.min(51,z+run),L+(palm?1.35*len:.32));
 if(s<.008)return;
 const left=proj(z,L-spread),right=proj(z,L+spread),iw=im.width/4,ih=im.height/2;
 const w=right[0]-left[0],vx=tip[0]-X,vy=tip[1]-Y;
 if(!Number.isFinite(w)||w<1||Y<0||Y>1900)return;
 const f=riyadhFrame(o.seed);
 g.save();g.globalAlpha=(palm?.25:.18)*Math.min(1,s*12);
 // Affine projection: bottom middle of silhouette is exactly the trunk root.
 g.transform(w/iw,0,-vx/ih,-vy/ih,X+vx-w/2,Y+vy);
 g.drawImage(im,f%4*iw,Math.floor(f/4)*ih,iw,ih,0,0,iw,ih);
 g.restore();
}
function riyadhFrame(seed){return Math.floor(breeze*8+seed*1.7)%8}

// A real continuous projected compound wall: one world-aligned plane, not
// freestanding front-facing billboard segments sitting on the pavement.
function riyadhWall(side,layout){
 const L=side*layout.wall,outer=L+side*.12,step=3.45;
 const tex=riyadhArt.wall_texture,base=Math.floor(d/step);
 const height=340,cap=18;
 function panel(a,b,c,e,color){riyadhQuad(a,b,c,e);g.fillStyle=color;g.fill()}
 function face(z1,z0,l,h){
  const a=proj(z1,l),b=proj(z0,l);
  return [[a[0],a[1]-h*a[2]], [b[0],b[1]-h*b[2]],b,a];
 }
 for(let k=Math.ceil(52/step);k>=-2;k--){
  const z0=Math.max(-4,(base+k)*step-d),z1=Math.min(51.8,(base+k+1)*step-d);
  if(z1<=z0)continue;
  const [a,b,c,e]=face(z1,z0,L,height);
  if(Math.max(a[0],b[0],c[0],e[0])<0||Math.min(a[0],b[0],c[0],e[0])>900)continue;
  const minX=Math.min(a[0],b[0],c[0],e[0]),maxX=Math.max(a[0],b[0],c[0],e[0]),minY=Math.min(a[1],b[1],c[1],e[1]),maxY=Math.max(a[1],b[1],c[1],e[1]);
  g.save();riyadhQuad(a,b,c,e);g.clip();g.fillStyle=side<0?'#d4ab7c':'#d9b288';g.fillRect(minX,minY,maxX-minX+.5,maxY-minY+.5);
  if(maxX-minX>1&&maxY-minY>1){g.globalAlpha=.8;g.drawImage(tex,minX,minY,maxX-minX+.5,maxY-minY+.5)}
  g.restore();
  const A=proj(z1,outer),B=proj(z0,outer);
  panel(a,b,[B[0],B[1]-(height+cap)*B[2]],[A[0],A[1]-(height+cap)*A[2]],'#f2cc98');
  panel([a[0],a[1]+9*e[2]],[b[0],b[1]+9*c[2]],b,a,'#ad784b');
  // Stone posts belong to the same continuous wall and repeat by world distance.
  if(k%2===0&&z0>-3.9){
   const q=proj(z0,L),w=18*q[2],h=(height+30)*q[2];
   g.fillStyle='#b88658';g.fillRect(q[0]-w*.6,q[1]-h,w*1.3,h);
   g.fillStyle='#e7be8e';g.fillRect(q[0]-w*.6,q[1]-h,w,h);
   g.fillStyle='#f1d1a6';g.fillRect(q[0]-w*.85,q[1]-h-8*q[2],w*1.8,12*q[2]);
  }
 }
}
// Bound each billboard's footprint inside its own allocated strip. No leaf or
// flower can intrude into a gameplay lane; buildings never cross the wall.
function riyadhFit(o,layout,inside){
 const im=riyadhArt[o.name],wind=riyadhPlants.includes(o.name);
 if(!im?.naturalWidth)return o;
 const ratio=(im.naturalWidth/(wind?4:1))/(im.naturalHeight/(wind?2:1));
 const L=Math.abs(o.lane),clear=inside?Math.min(L-layout.edge-.12,layout.wall-L-.07):L-layout.wall-.12;
 o.H=Math.min(o.H,Math.max(20,2*clear*laneWidthNow()/ratio));
 return o;
}
// Use the exact left-hand compound in the original Riyadh illustration.
// Wall, palms, bougainvillea and buildings form one opaque depth layer;
// the original road pixels are excluded by tracing the wall's ground edge.
function riyadhLeftBuild(){
 const source=pics[level];if(!source?.naturalWidth)return null;
 const W=640,H=560,frames=[];
 const sw=source.naturalWidth/941,sh=source.naturalHeight/1672;
 const edge=[[8,1025,510],[75,1007,493],[145,986,459],[220,966,401],[290,947,342],[360,932,278],[425,919,229]];
 function sample(x,row){let i=0;while(i<edge.length-2&&x>edge[i+1][0])i++;const a=edge[i],b=edge[i+1],f=(x-a[0])/(b[0]-a[0]);return a[row]+(b[row]-a[row])*Math.max(0,Math.min(1,f))}
 for(let n=0;n<8;n++){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
  // Eight closely spaced angle samples, rectifying the receding source wall.
  // This is an angle-dependent lookup, not an artificial side-to-side wave.
  const view=(n-3.5)/7;
  for(let u=0;u<W;u+=2){
   const t=(u+.5)/W,x=8+417*(t+.035*view*Math.sin(Math.PI*t));
   const y=sample(x,1),height=sample(x,2),nx=Math.min(425,x+1.6);
   ctx.drawImage(source,x*sw,(y-height)*sh,Math.max(.5,(nx-x)*sw),height*sh,u,0,2.2,H);
  }
  ctx.globalCompositeOperation='destination-in';
  const gradient=ctx.createLinearGradient(0,0,0,H);gradient.addColorStop(0,'rgba(0,0,0,0)');gradient.addColorStop(.12,'#000');gradient.addColorStop(1,'#000');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
  frames.push(cv);
 }
 return frames;
}
// Each panel is fixed to absolute course distance and projected in narrow
// vertical strips, like a long textured wall. The plants and homes in the
// image advance together; the original horizontal wall never floats.
function riyadhLeftCompound(){
 if(!riyadhLeftFrames)riyadhLeftFrames=riyadhLeftBuild();
 if(!riyadhLeftFrames)return;
 const L=-riyadhLayout.left.wall,span=13.8,sub=40,base=Math.floor(d/span);
 const height=1120;
 for(let k=5;k>=-1;k--){
  const origin=(base+k)*span-d;
  if(origin>52||origin+span< -4)continue;
  // Use the nearest available view frame for the angle of this world section.
  const middle=origin+span*.5;
  const frame=Math.min(7,Math.max(0,Math.round((1-Math.max(0,Math.min(1,middle/50)))*7)));
  const im=riyadhLeftFrames[frame],iw=im.width,ih=im.height;
  // Far-to-near rendering ensures neighbouring panels occlude naturally.
  for(let i=sub-1;i>=0;i--){
   const za=Math.max(-4,origin+i*span/sub),zb=Math.min(51.8,origin+(i+1)*span/sub);
   if(zb<=za)continue;
   const a=proj(za,L),b=proj(zb,L),dx=b[0]-a[0];
   if(dx<.08||b[0]<-5||a[0]>905)continue;
   const ha=height*a[2],hb=height*b[2],h=(ha+hb)*.5;
   if(h<1)continue;
   const ua=(za-origin)/span*iw,ub=(zb-origin)/span*iw;
   // Slight overlap on the side-plane avoids raster cracks between strips.
   g.save();g.transform(1,(b[1]-a[1])/dx,0,1,a[0],a[1]-h);
   g.drawImage(im,ua,0,Math.max(.1,ub-ua),ih,0,0,dx+.65,h);g.restore();
  }
 }
}
function riyadhProps(){
 const buildings=[],plants=[],lamps=[],step=6.9,first=Math.floor((d-8)/step),last=Math.ceil((d+52)/step);
 for(let k=first;k<=last;k++){
  const z=k*step-d;if(z>51||z< -7)continue;
  for(const side of [-1,1]){
   const L=side<0?riyadhLayout.left:riyadhLayout.right;
   const id=Math.abs(k*7+(side>0?11:0)),pick=id%4;
   if(side<0){if(k%3===1)lamps.push(riyadhFit({name:'street_lamp',lane:-L.lamp,z:z+2.3,H:330,seed:id},L,true));continue}
   if(k%3!==2||k%5===1)buildings.push(riyadhFit({name:k%4===0?'villa_view_0'+(side<0?1:7):(side<0?'villa_left':'villa_right'),lane:side*L.building,z:z+1.8,H:1050,seed:id},L,false));
   plants.push(riyadhFit({name:'palm_0'+(pick+1),lane:side*L.palm,z,H:[680,570,410,470][pick],seed:id},L,true));
   plants.push(riyadhFit({name:riyadhPlants[4+(id+1)%4],lane:side*L.flower,z:z-.9,H:[185,200,153,110][pick],seed:id},L,true));
   if(k%3===1)lamps.push(riyadhFit({name:'street_lamp',lane:side*L.lamp,z:z+2.3,H:330,seed:id},L,true));
  }
 }
 for(const layer of [buildings,plants,lamps])layer.sort((a,b)=>b.z-a.z);
 for(const o of plants)if(o.z>=-5&&o.z<51)riyadhShadow(o);
 function render(layer,contact){
  for(const o of layer){
   if(o.z< -5||o.z>=52)continue;
   const [X,Y,s]=proj(o.z,o.lane);if(s<=0)continue;
   const alpha=Math.min(1,Math.max(0,(s-.009)*32));if(alpha<.01)continue;
   if(contact){g.globalAlpha=alpha*.46;ellipse(X,Y,34*s,7*s,'#513b2c66');g.globalAlpha=1}
   riyadhSprite(o.name,X,Y,o.H*s,o.seed,alpha);
  }
 }
 render(buildings,false);
 riyadhLeftCompound();riyadhWall(1,riyadhLayout.right);
 render(lamps,true);render(plants,true);
}
function paintRiyadh(){
 if(backdrop)backdrop.hidden=true;
 g.save();g.scale(500/900,500/900);riyadhBackground();riyadhProps();g.restore();
}
