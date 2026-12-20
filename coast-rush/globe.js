/* Coast Rush world globe: clay sphere selector built from a baked 2048x1024 clay texture. */
const Globe=(()=>{
  const DEG=Math.PI/180;
  let cv,ctx,dot,dotCtx,S=0,tex=null,mask=null,ids=null,TW=0,TH=0,MW=0,MH=0,IW=0,IH=0;
  let u0,rowT,rowM,shade,count=0;
  let rot=0,tilt=.30,spin=true,spinAt=0,target=null;
  let opt={},stages=[],selectedId='';
  let raf=0,lastT=0,ready=false,lastDrawn=-9;

  function buildLUT(){
    const n=S*S;
    u0=new Float32Array(n);rowT=new Int32Array(n);rowM=new Int32Array(n);shade=new Float32Array(n);
    const ct=Math.cos(tilt),st=Math.sin(tilt);
    const L=[-0.40,0.50,0.77];const ln=Math.hypot(L[0],L[1],L[2]);L[0]/=ln;L[1]/=ln;L[2]/=ln;
    for(let y=0;y<S;y++){
      const dy=(y+.5)/S*2-1;
      for(let x=0;x<S;x++){
        const i=y*S+x, dx=(x+.5)/S*2-1, r2=dx*dx+dy*dy;
        if(r2>1){rowT[i]=-1;rowM[i]=-1;continue}
        const px=dx,py=-dy,pz=Math.sqrt(1-r2);
        const y0=py*ct+pz*st, z0=-py*st+pz*ct;
        const lat=Math.asin(Math.max(-1,Math.min(1,y0)));
        let u=Math.atan2(px,z0)/(2*Math.PI)+.5;u-=Math.floor(u);
        const v=.5-lat/Math.PI;
        u0[i]=u;
        rowT[i]=Math.min(TH-1,(v*TH)|0)*TW;
        rowM[i]=Math.min(MH-1,(v*MH)|0)*MW;
        const d=px*L[0]+py*L[1]+pz*L[2];
        shade[i]=(0.80+0.40*Math.max(0,d))*(0.87+0.13*Math.sqrt(pz));
      }
    }
    count=n;
  }

  function loadTex(){
    const files=[opt.texture,opt.mask,opt.ids].filter(Boolean), imgs=files.map(()=>new Image());
    const wantIds=files.length>2;
    let left=files.length;
    const done=()=>{ if(--left) return;
      TW=imgs[0].naturalWidth;TH=imgs[0].naturalHeight;
      MW=imgs[1].naturalWidth;MH=imgs[1].naturalHeight;
      IW=wantIds?imgs[2].naturalWidth:0;IH=wantIds?imgs[2].naturalHeight:0;
      const grab=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;
        const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data};
      tex=grab(imgs[0],TW,TH);mask=grab(imgs[1],MW,MH);ids=wantIds?grab(imgs[2],IW,IH):null;
      ready=true;S=0;ensureSize();
      if(opt.onReady)opt.onReady();
      draw();
    };
    imgs.forEach((im,i)=>{im.onload=done;im.onerror=()=>{opt.onError&&opt.onError(files[i])};im.decoding='async';im.src=files[i]});
  }

  function ensureSize(){
    if(!cv)return;
    const w=cv.clientWidth||340;
    const want=Math.min(560,Math.round(w*Math.min(2.5,window.devicePixelRatio||1)));
    if(want!==S&&TW){S=want;cv.width=S;cv.height=S;dot.width=S;dot.height=S;buildLUT();}
  }

  function project(latDeg,lonDeg){
    const lat=latDeg*DEG,lon=lonDeg*DEG+rot;
    const x=Math.cos(lat)*Math.sin(lon),y=Math.sin(lat),z=Math.cos(lat)*Math.cos(lon);
    const ct=Math.cos(tilt),st=Math.sin(tilt);
    const y2=y*ct-z*st,z2=y*st+z*ct;
    return {x:(x*.5+.5)*S,y:(.5-y2*.5)*S,z:z2};
  }

  function draw(){
    if(!ready||!ctx||!S)return;
    const n=S*S,out=ctx.createImageData(S,S),o=out.data;
    const rr=-rot/(2*Math.PI),rf=rr-Math.floor(rr);
    for(let i=0;i<n;i++){
      const rt=rowT[i];
      if(rt<0)continue;
      let t=u0[i]+rf; if(t>=1)t-=1;
      const k=(rt+((t*TW)|0))<<2;
      const m=(rowM[i]+((t*MW)|0))<<2;
      const sh=shade[i];
      let r=tex[k]*sh,g=tex[k+1]*sh,b=tex[k+2]*sh;
      if(mask[m]>127){ r*=1.06;g*=1.0;b*=0.95; }   // stage country: a touch warmer
      o[i<<2]=r;o[i<<2|1]=g;o[i<<2|2]=b;o[i<<2|3]=255;
    }
    ctx.putImageData(out,0,0);
    lastDrawn=rot;
    drawDots();
  }

  function drawDots(){
    dotCtx.clearRect(0,0,S,S);
    for(const s of stages){
      const p=project(s.lat,s.lon);
      if(p.z<=.06)continue;
      const front=Math.min(1,(p.z-.06)/.42);
      const on=selectedId&&s.country===selectedId;
      const R=(on?6.4:3.4)*(S/380);
      const g=dotCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,R*4.6);
      g.addColorStop(0,'rgba(255,240,196,'+(0.9*front).toFixed(3)+')');
      g.addColorStop(.30,'rgba(255,199,96,'+(0.46*front).toFixed(3)+')');
      g.addColorStop(1,'rgba(255,170,60,0)');
      dotCtx.fillStyle=g;dotCtx.beginPath();dotCtx.arc(p.x,p.y,R*4.6,0,7);dotCtx.fill();
      dotCtx.fillStyle='rgba(255,249,222,'+(0.95*front).toFixed(3)+')';
      dotCtx.beginPath();dotCtx.arc(p.x,p.y,R*.5,0,7);dotCtx.fill();
    }
  }

  function tick(t){
    raf=requestAnimationFrame(tick);
    const dt=Math.min(.05,(t-(lastT||t))/1000);lastT=t;
    let moved=false;
    if(target!==null){
      let d=target-rot;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
      if(Math.abs(d)<.004){rot=target;target=null}
      else{rot+=d*Math.min(1,dt*6.5);moved=true}
    }else if(spin&&t>spinAt){rot+=dt*.075;moved=true}
    if(moved&&Math.abs(rot-lastDrawn)>.004&&cv.offsetParent)draw();
  }

  function hit(cx,cy){
    if(!ready)return null;
    const r=cv.getBoundingClientRect();
    const dx=((cx-r.left)/r.width)*2-1,dy=((cy-r.top)/r.height)*2-1;
    if(dx*dx+dy*dy>1)return null;
    const px=dx,py=-dy,pz=Math.sqrt(Math.max(0,1-dx*dx-dy*dy));
    const ct=Math.cos(tilt),st=Math.sin(tilt);
    const y0=py*ct+pz*st,z0=-py*st+pz*ct;
    const lat=Math.asin(Math.max(-1,Math.min(1,y0)));
    let lon=Math.atan2(px,z0)-rot;
    lon=((lon+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
    let u=lon/(2*Math.PI)+.5;u-=Math.floor(u);
    const v=.5-lat/Math.PI;
    if(!ids)return {id:0,lat:lat/DEG,lon:lon/DEG,land:true};
    const ix=Math.min(IW-1,(u*IW)|0),iy=Math.min(IH-1,(v*IH)|0),k=(iy*IW+ix)<<2;
    return {id:ids[k]+ids[k+1]*256,lat:lat/DEG,lon:lon/DEG,land:ids[k+2]>110};
  }

  let drag=null;
  function bind(){
    cv.addEventListener('pointerdown',e=>{
      drag={x:e.clientX,px:e.clientX,moved:0,id:e.pointerId};
      cv.setPointerCapture(e.pointerId);spin=false;target=null;
    });
    cv.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.px;drag.px=e.clientX;drag.moved+=Math.abs(dx);
      rot+=dx*.0075;draw();
    });
    cv.addEventListener('pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const tap=drag.moved<9;drag=null;spinAt=performance.now()+6000;
      if(tap){const h=hit(e.clientX,e.clientY);if(h&&opt.onPick)opt.onPick(h)}
    });
    cv.addEventListener('pointercancel',()=>{drag=null});
  }

  function mount(pad,o){
    opt=o;stages=o.stages||[];selectedId=o.selected||'';
    const wrap=document.createElement('div');wrap.className='globe-wrap';
    cv=document.createElement('canvas');cv.className='globe-canvas';
    dot=document.createElement('canvas');dot.className='globe-dots';
    wrap.append(cv,dot);pad.append(wrap);
    ctx=cv.getContext('2d');dotCtx=dot.getContext('2d');
    S=0;loadTex();bind();raf=requestAnimationFrame(tick);
    return {
      focus(lon){target=-lon*DEG;spin=false;spinAt=performance.now()+7000},
      setSelected(id){selectedId=id||'';draw()},
      redraw(){S=0;ensureSize();draw()},
      hitAt:(x,y)=>hit(x,y)
    };
  }
  return {mount};
})();
