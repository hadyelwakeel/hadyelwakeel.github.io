const mount = new Image();
mount.src='skate/faris.png';
const mountReady=ready(mount);
let faris=false;
try {faris=localStorage.rushFaris==='1'}catch{}
if(new URLSearchParams(location.search).get('rider')==='faris')faris=true;

// Sheet is 3 x 4. Anchor each pose at its own hoof contact, not the tile edge.
const hoof=[[198,357],[546,353],[871,353],[215,716],[548,716],[878,716],
 [213,1078],[545,991],[866,1075],[174,1410],[500,1381],[836,1419]];
const hen=new Image();
hen.src='skate/hen.png';
const henReady=ready(hen);
const claws=[[179,351],[540,350],[891,350],[182,710],[540,710],[898,710],
 [182,1073],[544,1017],[899,1074],[181,1397],[541,1407],[900,1431]];
function mountedRider(X,Y,ctx){
 const menu=mode==='menu',run=chef?[1,3,2,4,5,3,2,4]:[1,2,3,4,5,4,3,2],cycle=rideTime*(chef?10:12);
 let f=run[Math.floor(cycle)%8],bob=7*Math.abs(Math.sin(cycle*Math.PI/4));
 if(chef)bob=10*Math.abs(Math.sin(cycle*Math.PI/2));
 if(menu){f=0;bob=3*Math.sin(breeze*3)}
 else if(act==='jump'){f=age<.24?6:age<.67?7:age<.91?8:3;bob=0}
 else if(act==='slide'){f=age<.17?9:age<.79?10:11;bob=0}
 else if(drop){f=8;bob=0}
 const sx=f%3*362,sy=Math.floor(f/3)*362,[cx,cy]=(chef?claws:hoof)[f];
 const size=menu?2.03:1.05;
 ctx.save();
 ctx.translate(X,Y-bob-(menu?0:railLift()+h*jumpPeak()));
 if(!menu)ctx.rotate(tilt*.14-.018*x+(!act ? .014*Math.sin(cycle*Math.PI/4):0));
 ctx.scale(size,size);
 ctx.drawImage(chef?hen:mount,sx,sy,362,362,sx-cx,sy-cy,362,362);
 ctx.restore();
}
function hoofDust(ctx,X,Y){
 if(grind||drop||h>0||mode!=='play')return;
 ctx.save();
 for(let i=0;i<12;i++){
  const u=(rideTime*2.6+i*.317)%1;
  ctx.fillStyle='rgba(255,226,165,'+(.41*(1-u))+')';
  ctx.beginPath();ctx.arc(X+(i%2?1:-1)*(17+u*(43+i*3)),Y+37*u-i*1.4,3+u*11,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}
