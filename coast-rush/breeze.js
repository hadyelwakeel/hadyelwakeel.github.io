// The road art and moving scenery share a transform. Gameplay stays in lane space.
const vergePivot=300,vergeScale=1.125;
function openVerge(ctx,pivot=vergePivot){
 ctx.translate(pivot*(1-vergeScale),0);ctx.scale(vergeScale,1)
}
function drawPanorama(ctx,img,w,h){
 const split=Math.round(w*vergePivot/520);
 const width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
 const sx=width*split/w;
 ctx.drawImage(img,0,0,sx,height,0,0,split,h);
 ctx.drawImage(img,sx,0,(width-sx)/vergeScale,height,split,0,w-split,h)
}
// Crown bounds on the 260 x 462 scene grid. Trunks stay rooted.
const crowns=[
 [],
 [[0,99,69,176,1.55],[5,180,62,211,.74]],
 [[183,0,235,41,1.08],[181,43,235,86,.82],[103,152,146,182,.65]],
 [],
 [[0,0,60,81,1.65],[0,89,33,126,.8],[224,133,260,166,.7]],
 [[0,0,88,82,1.72],[186,0,260,100,1.64],[9,87,78,147,1.15],[195,85,260,149,1.19],[35,144,85,188,.78],[207,152,240,184,.55]],
 [], [], [[0,0,113,99,1.3],[240,0,260,98,1.4]], [[0,0,114,95,1.3],[240,0,260,97,1.4]],
 [[0,0,116,80,.64],[180,0,260,65,.66]],
 [[0,0,84,85,1.08],[186,0,260,92,1.18],[0,86,53,135,.65]]
,[[0,109,53,181,1.2],[51,150,89,198,.71]],
 [[0,0,86,95,1.42],[0,97,80,180,.9],[40,165,94,216,.55]],
 [[151,0,260,93,1.28],[208,99,260,156,.96],[190,154,240,197,.65]]
,[[0,0,92,65,1],[231,102,260,150,.8]],[[210,20,260,94,1]],[[0,0,115,84,.58]],[[188,0,260,64,1.12],[212,96,260,140,.8]],[[0,0,90,84,.7]],[[0,0,94,91,1],[218,43,260,124,.86]],[],[],[],[]];
function palmsAndBirds(){
 const scene=sceneImage(),T=breeze;
 g.save();g.translate(-10-x*8+Math.sin(d*.04)*2,-10);g.scale(2,2);
 // Feather the motion into the surrounding sky and let leaf tips lag behind the crown.
 let k=0;
 for(const [left,top,right,base,strength] of crowns[level]){
  if(left>=vergePivot/2){g.save();openVerge(g,vergePivot/2)}
  const phase=T*1.83+k++*1.52, gust=.76+.24*Math.sin(T*.92+left);
  for(let y=top;y<base;y+=8){
   let u=(base-y)/(base-top),amp=strength*gust*Math.sin(Math.PI*u);
   let dx=amp*(Math.sin(phase-1.9*u)+.28*Math.sin(phase*2.3-4*u)),dy=.39*amp*Math.cos(phase*1.22-2*u);
   const w=right-left,ht=Math.min(8,base-y);
   const sx=(scene.naturalWidth||scene.width)/260,sy=(scene.naturalHeight||scene.height)/462;
   // Clamp top and side sampling to the source image.
   let a=Math.max(0,left-dx),b=Math.min(260,right-dx);
   g.drawImage(scene,a*sx,Math.max(0,y-dy)*sy,(b-a)*sx,ht*sy,a+dx,y,b-a,ht+.08)
  }
  if(left>=vergePivot/2)g.restore()
 }
 const pass=Math.floor((t+1)/17),time=(t+1)%17;
 const heights=[64,59,55,59,65,66,75,68,55,58,63,52,78,70,65,55,60,50,66,72,57,60,60,60,60,60];
 for(let i=0;i<(pass%2?1:2);i++){
   const u=(time-i*.54)/6.8;if(u<=0||u>=1)continue;
   let X=-12+284*u,Y=heights[level]+i*7+3*Math.sin(u*6+i)+6*Math.sin(u*Math.PI);
   const flap=Math.sin(T*11.5+i*1.7)*(.3+.7*Math.max(0,Math.sin(T*2.7+i))) *3.1;
   g.save();g.translate(pass%2?260-X:X,Y);g.scale((pass%2?-1:1)*(i ? .76 : 1),i ? .76 : 1);
   g.rotate(.12*Math.cos(6*u));g.beginPath();g.moveTo(-5,-1-flap);g.quadraticCurveTo(-2,-2-flap*.55,0,1);g.quadraticCurveTo(2,-2-flap*.55,5,-1-flap);
   g.lineCap='round';g.lineWidth=1.05;g.strokeStyle=level===6?'#ffdfd8ca':'#183347d9';g.stroke();
   ellipse(.3,.8,1.15,.56,level===6?'#ffdfd8ca':'#183347df');g.restore()
 }
 g.restore()
}
// Cache a perspective crop. Keep the skyline vertical and bring the foreground
// back to the middle of the screen where the player's wheels touch the road.
// Levels that get the fake-3D perspective stretch. Dubai is out: the stretch
// flattened its skyline and washed the whole stage out next to Tunis and Beirut.
const warped=[7,9];
let cachedLevel=-1,angled;
function landscape(){
 const img=pics[level];
 if(!warped.includes(level)||!img.naturalHeight)return img;
 if(cachedLevel===level)return angled;
 const w=img.naturalWidth,h=img.naturalHeight;
 angled=document.createElement('canvas');angled.width=w;angled.height=h;
 const ctx=angled.getContext('2d'),horizon=turns[level][1];
 for(let i=0;i<h;i++){
  const depth=Math.max(0,Math.min(1,(1427-(i/h*924-10)*1.8)/(1427-horizon)));
  const offset=(level===8 ? .134 : .188)*Math.pow(depth,1.15),factor=1.01+offset*2;
  ctx.drawImage(img,0,i,w,1,w*((1-factor)/2+offset),i,w*factor,1)
 }
 cachedLevel=level;return angled
}

// Only the sides of the original painting scroll. Unwrap the facade and one
// stone railing bay once. Their screen-space silhouettes never depend on time.
let alexSides;
function prepareAlex(){
 const pic=pics[2];
 if(alexSides||!pic.naturalHeight)return;
 const sx=pic.naturalWidth/520,sy=pic.naturalHeight/924;
 function layer(w,h){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   return el.getContext('2d')
 }
 const facade=layer(384,384),rail=layer(384,160),post=layer(76,148);
 const points=[[399,431,60,-21],[426,449,100,-13],[453,466,141,-8],[480,485,175,-4],[520,511,218,0]];
 function at(a,v,k){
   let i=1;while(i<a.length-1&&v>a[i][k])i++;
   const l=a[i-1],r=a[i],t=(v-l[k])/(r[k]-l[k]);
   return l.map((n,j)=>n+(r[j]-n)*t)
 }
 for(let i=0;i<384;i++){
   const [u,y,h]=at(points,-12.9+12.7*i/383,3);
   facade.drawImage(pic,u*sx,(y-1.16*h)*sy,1.3,1.18*h*sy,i,0,1,384)
 }
 const fade=facade.createLinearGradient(0,0,0,125);
 fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
 facade.globalCompositeOperation='destination-in';facade.fillStyle=fade;facade.fillRect(0,0,384,384);
 // The top cap and curb are aligned separately so the stones cannot bob.
 for(let i=0;i<384;i++){
   const t=(i%96)/96,u=131+35*t;
   const top=414.3+1.6*t,base=464-12*t;
   rail.drawImage(pic,u*sx,top*sy,1.15,(base-top)*sy,i,0,1,160)
 }
 post.beginPath();
 for(const [u,v] of [[1,12],[37,0],[74,9],[74,24],[65,27],[68,131],[40,144],[12,139],[10,26],[1,24]])post.lineTo(u,v);
 post.closePath();post.clip();
 post.drawImage(pic,94*sx,395*sy,38*sx,74*sy,0,0,76,148);
 const left=[],right=[];
 const profile=[[0,402,520,0],[55,398,494,1.76],[110,395,470,3.95],[176,403,449,7.7],[215,406,440,11.1],[244,408,432,14.9],[266,409,426,19]];
 for(let u=0;u<266;u+=5){
   const [,top,base,z]=at(profile,u,0);
   const next=at(profile,u+5,0)[3];
   left.push({u,top,h:base-top,z,w:(next-z)*36,alpha:Math.min(1,(266-u)/38)})
 }
 for(let u=399;u<520;u+=4){
   const [,y,h,z]=at(points,u,0),a=Math.min(1,(u-399)/46);
   right.push({u,y:y-1.16*h,h:h*1.18,z:.75*z-.25*21*wallDistance(2,1,(520-u)/121)/560,alpha:a*a*(3-2*a)})
 }
 alexSides={left,right,profile,at,facade:facade.canvas,rail:rail.canvas,post:post.canvas}
 // Upload immutable textures once where supported. The canvases are also
 // usable while uploads finish and on older browsers.
 if(typeof createImageBitmap==='function'){
   for(const key of ['rail','post','facade']){
     createImageBitmap(alexSides[key]).then(bitmap=>{alexSides[key]=bitmap}).catch(()=>{})
   }
 }
}
// One full projected roadside span per visible road depth. All textures
// sample the same travelled metres as the lane markings, including on pause.
function sideTravel(span){return d/roadDepth*span}
function corniche(){
 if(!alexSides)prepareAlex();
 if(!alexSides)return;
 const {left,right,profile,at,facade,rail,post}=alexSides;
 g.save();g.translate(-10-x*8+Math.sin(d*.04)*2,-10);
 g.save();openVerge(g);
 const buildingTravel=sideTravel(21);
 for(const c of right){
   const phase=(c.z-buildingTravel+12.9)/12.7;
   const p=381*Math.abs((phase%2+2)%2-1);
   g.globalAlpha=c.alpha;
   g.drawImage(facade,Math.min(372,p),0,12,384,c.u,c.y,4.35,c.h)
 }
 g.restore();
 const travel=sideTravel(profile[profile.length-1][3]);
 for(const c of left){
   g.globalAlpha=c.alpha;
   g.drawImage(rail,((c.z+travel)*36)%96,0,c.w,160,c.u,c.top,5.4,c.h)
 }
 // Each pier moves as a rigid sprite, growing toward the near end of the curb.
 for(let z=20-travel%4;z>=-1;z-=4){
   if(z>19)continue;
   const [u,top,base]=at(profile,z,3),h=base-top;
   g.globalAlpha=Math.min(1,(266-u)/38);
   g.drawImage(post,u-.244*h,top-.21*h,.49*h,1.05*h)
 }
 g.restore()
}

// Each profile traces the upper and lower masonry edges in a 365px-wide
// reference crop, starting 305px down the painting. Distances start at the
// outside of the frame. Only the pixels between those edges are animated.
const sideProfiles=[
 [[[0,154,268],[75,123,215],[145,102,165],[173,97,143],[224,90,112]],[[0,108,147],[28,104,131],[53,99,119],[61,99,114]]],
 [[[0,108,159],[53,94,133],[112,83,108],[177,68,89],[228,61,72]],[[0,43,175],[31,57,152],[65,68,127],[92,74,108],[101,76,95]]],
 null,
 [[[0,26,153],[47,57,125],[95,87,104],[145,80,88]],[[0,35,157],[44,69,131],[82,81,111],[111,82,93]]],
 [[[0,124,176],[73,121,146],[142,112,125],[203,96,107],[236,90,95]],[[0,27,163],[48,75,140],[78,99,124],[89,105,114]]],
 [[[0,104,182],[57,113,163],[129,124,146],[204,130,137]],[[0,91,184],[55,116,153],[93,124,136]]],
 [[[0,96,186],[69,111,164],[128,121,145],[195,124,132]],[[0,111,180],[41,120,153],[79,122,138]]],
 [[[0,108,195],[60,115,171],[123,125,152],[187,131,140],[220,132,136]],[[0,126,167],[42,128,153],[92,132,142],[110,132,137]]],
 [[[0,103,183],[64,112,168],[128,120,151],[190,125,141],[222,128,137]],[[0,108,173],[38,119,156],[76,127,142],[94,128,137]]],
 [[[0,103,182],[64,112,167],[128,120,150],[190,125,141],[222,128,137]],[[0,108,173],[38,119,156],[76,127,142],[94,128,137]]],
 [[[0,116,183],[80,115,164],[133,124,149],[176,127,143],[219,130,135]],[[0,117,182],[54,120,158],[84,127,146],[104,131,137]]],
 [[[0,103,180],[68,111,163],[126,120,146],[165,125,139],[219,129,132]],[[0,104,184],[48,116,158],[75,124,146],[98,128,135]]]
,
 [[[0,119,172],[110,105,134],[185,95,106],[228,87,92]],[[0,116,160],[53,106,133],[100,98,114],[115,91,99]]],
 [[[0,110,183],[69,115,148],[142,121,132],[200,123,127]],[[0,103,177],[52,116,151],[93,123,134],[112,124,128]]],
 [[[0,114,168],[86,104,137],[170,96,111],[225,86,91]],[[0,104,151],[60,96,122],[93,89,103],[110,85,90]]]
,
 [[[0,111,168],[115,114,142],[205,100,111],[252,87,90]],[[0,114,156],[50,110,134],[92,100,109]]],
 [[[0,96,158],[116,88,117],[203,75,87],[239,63,67]],[[0,105,155],[65,84,106],[98,70,76]]],
 [[[0,105,156],[105,99,130],[193,94,107],[232,82,87]],[[0,60,151],[60,83,117],[105,87,94]]],
 [[[0,114,153],[90,102,120],[180,89,103],[240,77,81]],[[0,91,123],[54,84,101],[96,76,80]]],
 [[[0,118,167],[110,100,126],[191,92,103],[242,81,85]],[[0,109,165],[61,98,130],[101,89,100]]],
 [[[0,124,165],[108,117,137],[192,106,115],[247,94,98]],[[0,122,163],[60,114,137],[100,104,113]]]
,
 [[[0,124,165],[108,117,137],[192,106,115],[247,94,98]],[[0,122,163],[60,114,137],[100,104,113]]],[[[0,124,165],[108,117,137],[192,106,115],[247,94,98]],[[0,122,163],[60,114,137],[100,104,113]]],[[[0,124,165],[108,117,137],[192,106,115],[247,94,98]],[[0,122,163],[60,114,137],[100,104,113]]],[[[0,124,165],[108,117,137],[192,106,115],[247,94,98]],[[0,122,163],[60,114,137],[100,104,113]]],[[[0,124,165],[108,117,137],[192,106,115],[247,94,98]],[[0,122,163],[60,114,137],[100,104,113]]]];
sideProfiles[24]=[];
const wallDepth=[[[0.0,7.33,14.93,22.84,31.05,39.61,48.51,57.8,67.48,77.6,88.17,99.23,110.83,123.0,135.77,149.19,163.31,178.19,193.9,210.49,228.05,246.74,266.77,288.08,310.8,334.88,360.2,387.39,416.65,448.23,482.41,519.54,560.0],[0.0,7.31,14.91,22.8,31.0,39.54,48.43,57.7,67.37,77.46,88.02,99.06,110.62,122.74,135.47,148.84,162.9,177.72,193.35,209.87,227.35,245.89,265.57,286.52,308.85,332.71,358.26,385.69,415.21,447.1,481.63,519.13,560.0]],[[0.0,7.53,15.36,23.48,31.93,40.73,49.89,59.43,69.29,79.51,90.19,101.36,113.06,125.34,138.22,151.75,165.89,180.56,196.04,212.4,229.71,248.06,267.55,288.29,310.41,334.05,359.47,386.75,416.12,447.81,482.12,519.39,560.0],[0.0,7.26,14.79,22.62,30.76,39.23,48.06,57.25,66.85,76.87,87.34,98.29,109.75,121.78,134.4,147.67,161.63,176.34,191.86,208.26,225.62,244.01,263.52,284.28,306.41,330.06,355.38,382.57,411.82,443.39,478.86,517.68,560.0]],[[0.0,7.49,15.27,23.35,31.76,40.5,49.61,59.08,68.9,79.16,89.89,101.11,112.86,125.19,137.94,151.28,165.33,180.13,195.75,212.25,229.72,248.24,267.77,288.53,310.66,334.3,359.63,386.89,416.24,447.91,482.19,519.42,560.0],[0.0,7.3,14.89,22.76,30.96,39.48,48.36,57.62,67.27,77.35,87.89,98.93,110.52,122.67,135.42,148.83,162.93,177.79,193.46,209.96,227.43,245.96,265.63,286.56,308.87,332.72,358.29,385.74,415.27,447.15,481.67,519.15,560.0]],[[0.0,7.5,15.28,23.37,31.78,40.53,49.64,59.14,69.05,79.4,90.22,101.36,112.93,125.07,137.81,151.2,165.29,180.14,195.81,212.36,229.89,248.46,267.99,288.78,310.94,334.62,359.98,387.2,416.49,448.1,482.32,519.49,560.0],[0.0,7.32,14.92,22.82,31.03,39.58,48.48,57.75,67.43,77.54,88.1,99.15,110.72,122.84,135.51,148.83,162.85,177.62,193.21,209.67,227.11,245.59,265.21,286.1,308.41,332.32,357.94,385.43,415.02,446.96,481.53,519.08,560.0]],[[0.0,7.41,15.11,23.1,31.42,40.07,49.08,58.48,68.27,78.51,89.18,100.17,111.68,123.76,136.43,149.75,163.76,178.53,194.11,210.58,227.99,246.45,266.05,286.91,309.15,332.91,358.36,385.67,415.14,447.05,481.6,519.11,560.0],[0.0,7.29,14.85,22.71,30.88,39.39,48.25,57.48,67.11,77.17,87.68,98.68,110.2,122.28,134.95,148.28,162.3,177.08,192.68,209.17,226.63,245.14,264.79,285.71,308.01,331.83,357.34,384.73,414.2,446.3,481.07,518.84,560.0]],[[0.0,7.35,14.98,22.92,31.16,39.74,48.68,58.0,67.72,77.86,88.4,99.43,110.98,123.09,135.81,149.17,163.23,178.04,193.68,210.2,227.68,246.21,265.88,286.82,309.14,332.99,358.53,385.95,415.45,447.29,481.76,519.2,560.0],[0.0,7.31,14.91,22.8,31.01,39.54,48.44,57.7,67.37,77.47,88.03,99.07,110.63,122.76,135.49,148.86,162.94,177.77,193.43,209.96,227.45,245.99,265.68,286.64,308.97,332.84,358.4,385.83,415.35,447.22,481.71,519.17,560.0]],[[0.0,7.32,14.93,22.83,31.04,39.59,48.49,57.77,67.45,77.56,88.13,99.19,110.77,122.91,135.65,149.05,163.15,178.0,193.67,210.24,227.77,246.35,266.02,286.95,309.26,333.1,358.63,386.03,415.52,447.34,481.8,519.22,560.0],[0.0,7.32,14.91,22.81,31.02,39.56,48.45,57.72,67.4,77.5,88.06,99.1,110.67,122.8,135.53,148.92,163.0,177.82,193.45,209.98,227.46,246.0,265.69,286.64,308.98,332.85,358.4,385.83,415.36,447.22,481.71,519.17,560.0]],[[0.0,7.4,15.07,23.05,31.35,39.98,48.97,58.34,68.12,78.29,88.85,99.9,111.47,123.6,136.33,149.72,163.8,178.64,194.29,210.77,228.22,246.72,266.36,287.27,309.55,333.36,358.86,386.22,415.68,447.47,481.88,519.26,560.0],[0.0,7.31,14.9,22.78,30.98,39.51,48.39,57.66,67.32,77.41,87.95,98.98,110.54,122.66,135.38,148.75,162.82,177.65,193.29,209.83,227.33,245.88,265.58,286.55,308.9,332.78,358.35,385.8,415.33,447.19,481.69,519.16,560.0]],[[0.0,7.31,14.9,22.79,30.99,39.53,48.41,57.68,67.34,77.44,88.0,99.05,110.63,122.76,135.5,148.89,162.98,177.83,193.5,210.02,227.51,246.04,265.73,286.67,309.01,332.87,358.42,385.84,415.36,447.22,481.71,519.17,560.0],[0.0,7.31,14.9,22.79,30.99,39.52,48.41,57.68,67.34,77.43,87.98,99.02,110.58,122.7,135.41,148.78,162.84,177.67,193.3,209.83,227.32,245.87,265.56,286.52,308.86,332.73,358.29,385.74,415.28,447.16,481.67,519.15,560.0]],[[0.0,7.31,14.9,22.79,30.99,39.53,48.42,57.68,67.35,77.44,88.0,99.06,110.63,122.77,135.51,148.9,163.0,177.84,193.51,210.04,227.52,246.06,265.74,286.69,309.02,332.88,358.43,385.85,415.37,447.23,481.72,519.17,560.0],[0.0,7.31,14.9,22.79,30.99,39.52,48.41,57.68,67.34,77.43,87.98,99.02,110.58,122.7,135.41,148.78,162.84,177.67,193.3,209.83,227.32,245.87,265.56,286.52,308.86,332.73,358.29,385.74,415.28,447.16,481.67,519.15,560.0]],[[0.0,7.31,14.9,22.79,30.99,39.52,48.41,57.67,67.34,77.43,87.98,99.01,110.58,122.72,135.47,148.87,162.97,177.82,193.5,210.06,227.55,246.09,265.77,286.72,309.05,332.91,358.46,385.88,415.4,447.25,481.73,519.18,560.0],[0.0,7.31,14.9,22.79,30.99,39.52,48.41,57.67,67.34,77.43,87.98,99.01,110.57,122.69,135.41,148.78,162.85,177.67,193.31,209.84,227.33,245.88,265.58,286.53,308.88,332.75,358.31,385.76,415.29,447.17,481.68,519.15,560.0]],[[0.0,7.31,14.91,22.8,31.0,39.54,48.43,57.7,67.37,77.47,88.03,99.1,110.69,122.85,135.62,149.03,163.14,178.02,193.71,210.24,227.72,246.25,265.93,286.87,309.19,333.03,358.57,385.98,415.48,447.31,481.78,519.2,560.0],[0.0,7.32,14.91,22.8,31.01,39.55,48.44,57.71,67.38,77.48,88.03,99.08,110.64,122.77,135.5,148.88,162.95,177.77,193.4,209.93,227.41,245.96,265.65,286.6,308.93,332.8,358.36,385.8,415.33,447.2,481.69,519.16,560.0]]];
// Interpolate the arc lengths measured along the curb meshes in Blender.
function wallDistance(id,side,f){
 const row=wallDepth[id>=12?([5,4,1,5,1,4,1,1,5,1,5,5,1][id-12]??5):id][side],x=Math.max(0,Math.min(32,f*32)),j=Math.min(31,x|0);
 return row[j]+(row[j+1]-row[j])*(x-j)
}
// Per-stage left-side top insets (scene units) that keep planting out of the band.
const sideTrim={};
let activeSides=null;
function freezeTexture(obj,key){
 if(typeof createImageBitmap!=='function')return;
 const source=obj[key];
 createImageBitmap(source).then(img=>{if(obj[key]===source)obj[key]=img;else img.close()}).catch(()=>{})
}
function prepareSides(){
 if(!pics[level]?.naturalHeight)return;
 if(level===2){prepareAlex();return}
 if(activeSides?.id===level)return;
 const scene=pics[level],scale=520/365;
 const W=scene.naturalWidth||scene.width,H=scene.naturalHeight||scene.height;
 const sides=sideProfiles[level].map((points,side)=>{
   // Terrace planting hangs over the wall in the painting. On the left of Dubai the
   // bougainvillea was baked into the scrolling band and slid along the wall face.
   // Start that band under the overhang so only wall stone travels.
   const trim=sideTrim[level]&&side===0?sideTrim[level]:null;
   if(trim)points=points.map((p,i)=>[p[0],p[1]+(trim[Math.min(i,trim.length-1)]),p[2]]);
   const end=points[points.length-1][0];
   function edge(u){
     let i=1;
     while(i<points.length-1&&points[i][0]<u)i++;
     const a=points[i-1],b=points[i],f=(u-a[0])/(b[0]-a[0]);
     return [305+scale*(a[1]+f*(b[1]-a[1])),305+scale*(a[2]+f*(b[2]-a[2]))]
   }
   // Bake a seamless mirrored stretch of each wall into a single texture.
   const tile=document.createElement('canvas');tile.width=768;tile.height=192;
   const ctx=tile.getContext('2d');
   for(let i=0;i<384;i++){
     const p=side?383-i:i;
     const fraction=level===0 ? .55:level===3 ? .36:level===4 ? .43:level===6 ? .52:.59;
     const u=end*(.018+fraction*p/(560-p*.46));
     const [top,bottom]=edge(u);
     let left=(side?365-u:u)*W/365;
     if(warped.includes(level)){
       const depth=Math.max(0,Math.min(1,(1427-((top+bottom)/2-10)*1.8)/(1427-turns[level][1])));
       const factor=1.01+2*(level===8 ? .134:.188)*depth**1.15;
       left=(left+.005*W)/factor
     }
     for(const j of [i,767-i])ctx.drawImage(scene,left,top*H/924,1.4,(bottom-top)*H/924,j,0,1,192)
   }
   const mask=ctx.createLinearGradient(0,0,0,192);
   const feather=side?(level===7 ? .06:.28):(trim ? .34:.055);
   mask.addColorStop(0,'transparent');mask.addColorStop(feather,'black');
   mask.addColorStop(side ? .82:.94,'black');mask.addColorStop(1,'transparent');
   ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,768,192);
   const strips=[],count=Math.ceil(end*scale/4),width=end*scale/count;
   const uv=f=>wallDistance(level,side,f);
   for(let j=0;j<count;j++){
     const f=(j+.5)/count,[top,bottom]=edge(end*f);
     const start=uv(j/count),stop=uv((j+1)/count);
     strips.push([side?520-(j+1)*width:j*width,top,width+.32,bottom-top,side?-stop:start,stop-start,Math.min(1,(1-f)*(side?4:8))*(side?(level===3 ? .44:level===4 ? .68:.85):level===3 ? .55:1)])
   }
   const out={right:!!side,tile,strips,span:(side?-1:1)*uv(1)};
   freezeTexture(out,'tile');return out
 });
 activeSides={id:level,sides}
}
function passingSides(){
 if(activeSides?.id!==level)prepareSides();
 if(activeSides?.id!==level)return;
 g.save();g.translate(-10-x*8+Math.sin(d*.04)*2,-10);
 for(const side of activeSides.sides){
   if(side.right){g.save();openVerge(g)}
   const offset=sideTravel(side.span);
   const stride=2;
   for(let j=0;j<side.strips.length;j+=stride){
     const s=side.strips[j],next=stride===2?side.strips[j+1]:null;
     const dx=next?Math.min(s[0],next[0]):s[0],w0=next?s[2]+next[2]-.32:s[2];
     const sx=next?Math.min(s[4],next[4]):s[4],sw=next?s[5]+next[5]:s[5];
     const u=((offset+sx)%768+768)%768;
     g.globalAlpha=s[6];
     if(u+sw<=768)g.drawImage(side.tile,u,0,sw,192,dx,s[1],w0,s[3]);
     else{
       const w=w0*(768-u)/sw;
       g.drawImage(side.tile,u,0,768-u,192,dx,s[1],w,s[3]);
       g.drawImage(side.tile,0,0,u+sw-768,192,dx+w,s[1],w0-w,s[3])
     }
   }
   if(side.right)g.restore()
 }
 g.restore()
}

// Only retain a display-sized bitmap for the selected scene.
let surface=null;
function sceneImage(){return surface?.id===level&&surface.bitmap||landscape()}
function prepareScene(){
 if(!pics[level]?.naturalHeight||surface?.id===level)return;
 surface?.bitmap?.close?.();
 const selected=surface={id:level};
 if(level<7||level>9){angled=null;cachedLevel=-1}
 const img=landscape();
 prepareSides();
 mountBackdrop();
 if(typeof createImageBitmap==='function'){
   createImageBitmap(img,{resizeWidth:750,resizeHeight:1333,resizeQuality:'high'}).then(bitmap=>{
     if(surface===selected)selected.bitmap=bitmap;else bitmap.close()
   }).catch(()=>{})
 }
}

// Keep the opaque panorama on its own compositor layer. Draw it once per
// selection. The foreground and the CSS transform share one projection.
// The painted backdrop is padded on both sides so a stage can pan it sideways
// with the rider without ever running off the edge of the painting.
const backdropPad=280,backdropW=941,backdropH=1672,backdropCssW=(backdropW+2*backdropPad)/backdropW*520;
let scenePan=0,sceneBob=0;
let backdrop;
function mountBackdrop(){
 if(!c.parentElement)return;
 if(!backdrop){
   backdrop=document.createElement('canvas');
   backdrop.width=backdropW+2*backdropPad;backdrop.height=backdropH;
   backdrop.setAttribute('aria-hidden','true');
   backdrop.style.cssText='position:absolute;top:0;left:'+(-(backdropCssW-520)/10)+'%;width:'+backdropCssW/5+'%;height:103.95%;transform-origin:0 0;pointer-events:none;will-change:transform';
   c.style.position='relative';
   c.parentElement.insertBefore(backdrop,c)
 }
 const ctx=backdrop.getContext('2d'),pad=document.createElement('canvas');
 pad.width=backdropW;pad.height=backdropH;
 drawPanorama(pad.getContext('2d'),landscape(),backdropW,backdropH);
 ctx.clearRect(0,0,backdrop.width,backdrop.height);
 ctx.drawImage(pad,backdropPad,0);
 ctx.save();ctx.translate(backdropPad,0);ctx.scale(-1,1);ctx.drawImage(pad,0,0);ctx.restore();
 ctx.save();ctx.translate(backdropPad+backdropW,0);ctx.scale(-1,1);ctx.drawImage(pad,-backdropW,0);ctx.restore();
 backdrop.hidden=true
}
function paintPanorama(){
 const offset=-10-x*8+Math.sin(d*.04)*2;
 if(!backdrop){g.save();g.translate(offset,-10);drawPanorama(g,sceneImage(),520,924);g.restore();return}
 const [cx,cy]=turns[level],z=cameraZoom();
 const dx=offset*z+cx/1.8*(1-z)-scenePan,dy=-10*z+cy/1.8*(1-z)+sceneBob;
 if(backdrop.hidden)backdrop.hidden=false;
 backdrop.style.transform='translate3d('+dx/backdropCssW*100+'%,'+dy/9.25+'%,0) scale('+z+')'
}
