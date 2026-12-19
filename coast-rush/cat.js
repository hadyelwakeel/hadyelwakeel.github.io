const catSheet=new Image(),reaction=new Image();
catSheet.src='skate/cat.png';reaction.src='skate/oops.png';
const cleanCat=document.createElement('canvas');
let catMatte=false,lookAt=-1,fallTime=0,fallHeight=0;
const catReady=Promise.all([ready(catSheet),ready(reaction)]).then(()=>{
 const ctx=cleanCat.getContext('2d');
 cleanCat.width=cleanCat.height=1254;
 ctx.drawImage(catSheet,0,0);
 const pixels=ctx.getImageData(0,0,1254,1254);
 if(!pixels)return;
 const a=pixels.data;
 for(let i=0;i<a.length;i+=4){
  const white=Math.min(a[i],a[i+1],a[i+2]);
  a[i+3]=Math.min(a[i+3],Math.max(0,(224-white)*5));
 }
 ctx.putImageData(pixels,0,0);catMatte=true
});
function catLook(){
 if(!kitty||act||grind||drop||lookAt>=0||d<24)return;
 if(!items.some(o=>!o.coin&&!o.hit&&o.z>d&&o.z-d<16)){lookAt=t;rushFx('look')}
}
function advanceFall(dt){
 if(mode!=='lost'||!panel.hidden)return;
 let old=fallTime;fallTime+=dt;if(old<.62&&fallTime>=.62)rushFx('birds');
 for(const [at,pitch] of [[.4,120],[1.16,1120]]){
  if(old<at&&fallTime>=at)beep(pitch,pitch===120?44:pitch*1.43)
 }
 if(fallTime>=1.85)panel.hidden=false
}
function circleBirds(ctx,front){
 for(let i=0;i<3;i++){
  const a=fallTime*6+i*2*Math.PI/3,near=Math.sin(a);
  if((near>=0)!==front)continue;
  ctx.save();ctx.translate(133*Math.cos(a),-321+29*near+8*Math.sin(17*fallTime+i));
  ctx.scale((near>0?-1:1)*(1+.14*near),1+.14*near);
  function dot(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fillStyle=c;ctx.fill()}
  dot(20,-3,12,5,'#ff7523');dot(0,0,21,15,'#9f531a');dot(0,-2,20,14,'#ffdc39');dot(10,-10,12,12,'#ffeb5c');
  dot(14,-13,3,4,'#271c26');dot(-10,-3-9*Math.sin(31*fallTime),12,7,'#fff3ac');ctx.restore()
 }
}
const catSlideEnd=.91;
function catRider(X,Y,ctx){
 const menu=mode==='menu',lost=mode==='lost',u=t-lookAt;
 let sheet=catMatte?cleanCat:catSheet,f=Math.floor(rideTime*11)%8,cell=313.5;
 let rise=railLift()+h*jumpPeak(),angle=.14*tilt;
 if(menu){f=15;rise=4*Math.sin(breeze*3);angle=.03*Math.sin(breeze*2)}
 else if(lost){
  sheet=reaction;cell=443.5;
  f=fallTime<.14?4:fallTime<.4?5:fallTime<.59?6:7;
  const p=Math.min(1,fallTime/.4);
  rise=fallHeight*(1-p*p)+73*4*p*(1-p)+Math.max(0,1-(fallTime-.4)*5)*Math.abs(Math.sin(16*(fallTime-.4)))*12*(p===1);
  angle=p<1?-.32*Math.sin(p*Math.PI):.05*Math.sin(fallTime*19);
 }else if(act==='jump')f=age<.18?8:age<.32?9:age<.7?10:age<.86?11:8;
 else if(act==='slide')f=age<.05&&!atGate()?12:age<catSlideEnd?13:14;
 else if(grind||drop)f=drop?10:8;
 else if(lookAt>=0&&u<.8){sheet=reaction;cell=443.5;f=Math.floor(u*5)}
 const alt=sheet===reaction;
 const bottom=alt?[421,425,426,426,423,401,415,415][f]:[304,303,303,303,305,305,305,305,300,300,271,225,284,283,291,305][f];
 const size=menu?710:367;
 ctx.save();ctx.translate(X,Y-rise);
 if(lost&&fallTime>.54)circleBirds(ctx,false);
 ctx.save();ctx.rotate(angle);
 if(!alt&&f<8&&Math.floor(rideTime*11/8)%2)ctx.scale(-1,1);
 ctx.drawImage(sheet,cell*(f%4)+3,cell*Math.floor(f/4)+3,cell-6,cell-6,-size/2,-size*bottom/cell,size,size);
 ctx.restore();
 if(lost&&fallTime>.54)circleBirds(ctx,true);
 ctx.restore()
}

const stumbleSheet=new Image();
stumbleSheet.src='skate/stumble.png';
const stumbleReady=ready(stumbleSheet);
const falls=[
 {feet:[341,331,335,335],zoom:1.18,lift:87,spin:.31,orbit:358},
 {feet:[701,698,694,697],zoom:1.04,lift:64,spin:-.20,orbit:355},
 {feet:[1074,1072,1061,1064],zoom:1.06,lift:48,spin:.16,orbit:372}
];
function stumbleRider(X,Y,ctx){
 const row=chef?1:faris?2:0,pose=falls[row],sec=fallTime;
 const frame=sec<.13?0:sec<.40?1:sec<.59?2:3;
 const p=Math.min(1,sec/.4),land=Math.max(0,sec-.4);
 const lift=fallHeight*(1-p*p)+pose.lift*4*p*(1-p)+Math.abs(Math.sin(land*16))*24*Math.exp(-land*6);
 const spin=pose.spin*Math.sin(p*Math.PI)+Math.sin(land*19)*.09*Math.exp(-land*2.2);
 const origin=row*362,base=pose.feet[frame]-origin;
 const cx=Math.min(195,900-X)-Math.min(195,X);
 ctx.save();ctx.translate(X+cx*p,Y-lift);
 function orbit(front){
  ctx.save();ctx.translate(-spin*pose.orbit,321-pose.orbit);
  circleBirds(ctx,front);ctx.restore()
 }
 if(sec>.54)orbit(false);
 ctx.save();ctx.rotate(spin);ctx.scale(pose.zoom,pose.zoom);
 ctx.drawImage(stumbleSheet,frame*362,origin,362,362,-181,-base,362,362);
 ctx.restore();
 if(sec>.54)orbit(true);
 ctx.restore()
}
