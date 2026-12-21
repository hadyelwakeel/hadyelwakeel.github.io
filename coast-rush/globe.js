/* Coast Rush map: one clay globe that turns under the finger. */
const Globe=(()=>{
  const DEG=Math.PI/180;
  let cv,ctx,dot,dotCtx,S=0,tex=null,mask=null,TW=0,TH=0,MW=0,MH=0;
  let u0,rowT,rowM,shade,ready=false,lastDrawn=-9;
  let rot=-0.90,tilt=.26,vel=0,dragging=false,raf=0,lastT=0;
  let opt={},stages=[],countries=[],selected='';

  function buildLUT(){
    const n=S*S;
    u0=new Float32Array(n);rowT=new Int32Array(n);rowM=new Int32Array(n);shade=new Float32Array(n);
    const ct=Math.cos(tilt),st=Math.sin(tilt);
    const L=[-0.42,0.50,0.76],ln=Math.hypot(L[0],L[1],L[2]);L[0]/=ln;L[1]/=ln;L[2]/=ln;
    for(let y=0;y<S;y++){
      const dy=(y+.5)/S*2-1;
      for(let x=0;x<S;x++){
        const i=y*S+x,dx=(x+.5)/S*2-1,r2=dx*dx+dy*dy;
        if(r2>1){rowT[i]=-1;rowM[i]=-1;continue}
        const px=dx,py=-dy,pz=Math.sqrt(1-r2);
        const y0=py*ct+pz*st,z0=-py*st+pz*ct;
        const lat=Math.asin(Math.max(-1,Math.min(1,y0)));
        let u=Math.atan2(px,z0)/(2*Math.PI)+.5;u-=Math.floor(u);
        const v=.5-lat/Math.PI;
        u0[i]=u;
        rowT[i]=Math.min(TH-1,(v*TH)|0)*TW;
        rowM[i]=Math.min(MH-1,(v*MH)|0)*MW;
        const d=px*L[0]+py*L[1]+pz*L[2];
        shade[i]=(0.98+0.14*Math.max(0,d))*(0.90+0.10*Math.sqrt(pz));
      }
    }
  }

  function loadTex(){
    const files=[opt.texture,opt.mask],imgs=files.map(()=>new Image());
    let left=files.length;
    const done=()=>{ if(--left)return;
      TW=imgs[0].naturalWidth;TH=imgs[0].naturalHeight;
      MW=imgs[1].naturalWidth;MH=imgs[1].naturalHeight;
      const grab=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;
        const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data};
      tex=grab(imgs[0],TW,TH);mask=grab(imgs[1],MW,MH);
      ready=true;S=0;ensureSize();
      if(opt.onReady)opt.onReady();
      draw();
    };
    imgs.forEach((im,i)=>{im.onload=done;im.onerror=()=>opt.onError&&opt.onError(files[i]);im.decoding='async';im.src=files[i]});
  }

  function ensureSize(){
    if(!cv)return;
    const w=cv.clientWidth||340;
    const want=Math.min(720,Math.round(w*Math.min(2.4,window.devicePixelRatio||1)));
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
    const rf=(-rot/(2*Math.PI))%1,fr=rf<0?rf+1:rf;
    for(let i=0;i<n;i++){
      const rt=rowT[i];
      if(rt<0)continue;
      let t=u0[i]+fr; if(t>=1)t-=1;
      const k=(rt+((t*TW)|0))<<2, m=(rowM[i]+((t*MW)|0))<<2, sh=shade[i];
      let r=tex[k]*sh,g=tex[k+1]*sh,b=tex[k+2]*sh;
      if(mask[m]>127){r*=1.05;g*=1.0;b*=0.96}
      o[i<<2]=r;o[i<<2|1]=g;o[i<<2|2]=b;o[i<<2|3]=255;
    }
    ctx.putImageData(out,0,0);
    lastDrawn=rot;
    drawArt();
  }

  function roundRect(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
  }

  function drawArt(){
    const g=dotCtx,sz=S/380;
    g.clearRect(0,0,S,S);
    /* tiny clay landmarks + city lights */
    for(const s of stages){
      const p=project(s.lat,s.lon);
      if(p.z<=.10)continue;
      const z=p.z, k=Math.min(1,(z-.10)/.45);
      const h=(6+4*z)*sz;
      const gl=g.createRadialGradient(p.x,p.y,0,p.x,p.y,h*2.6);
      gl.addColorStop(0,'rgba(255,228,160,'+(0.60*k).toFixed(2)+')');
      gl.addColorStop(.4,'rgba(255,180,70,'+(0.26*k).toFixed(2)+')');
      gl.addColorStop(1,'rgba(255,170,60,0)');
      g.fillStyle=gl;g.beginPath();g.arc(p.x,p.y,h*2.6,0,7);g.fill();
    }
    /* country names as they come round */
    const vis=countries.map(c=>({c,p:project(c.lat,c.lon)})).filter(v=>v.p.z>.22).sort((a,b)=>b.p.z-a.p.z);
    vis.slice(0,4).forEach(({c,p},i)=>{
      const on=c.name===selected, a=Math.min(1,(p.z-.22)/.35);
      const fs=(on?13.5:11)*sz, pad=(on?7:5)*sz;
      g.font='bold '+fs+'px Arial,sans-serif';
      const label=c.name+(on?' · '+c.count+' مدن':'');
      const tw=g.measureText(label).width;
      const x=p.x, y=p.y-((on?34:26)*sz);
      g.globalAlpha=on?1:a*(i<2?1:.7);
      const gr=g.createLinearGradient(x-tw/2,y-pad,x+tw/2,y+fs+pad);
      if(on){gr.addColorStop(0,'#ffe6ae');gr.addColorStop(1,'#e9a52c')}
      else{gr.addColorStop(0,'rgba(28,20,14,.88)');gr.addColorStop(1,'rgba(12,9,6,.88)')}
      g.fillStyle=gr;
      roundRect(g,x-tw/2-pad*1.6,y-pad,tw+pad*3.2,fs+pad*1.9,(fs+pad*1.9)/2);g.fill();
      g.strokeStyle=on?'rgba(255,246,220,.9)':'rgba(240,192,113,.45)';
      g.lineWidth=(on?1.6:1)*sz;g.stroke();
      g.fillStyle=on?'#3a2200':'#ffe6b8';
      g.textAlign='center';g.textBaseline='middle';
      g.fillText(label,x,y+(fs+pad*1.9)/2-pad*0.9);
    });
    g.globalAlpha=1;
  }

  function tick(t){
    raf=requestAnimationFrame(tick);
    const dt=Math.min(.05,(t-(lastT||t))/1000);lastT=t;
    if(!dragging&&Math.abs(vel)>0.0002){
      rot+=vel;vel*=Math.pow(.90,dt*60);
      if(Math.abs(rot-lastDrawn)>.002&&cv.offsetParent)draw();
    }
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
    return {lat:lat/DEG,lon:lon/DEG};
  }

  let sx=0,moved=0,lastX=0,lastMove=0;
  function bind(){
    cv.addEventListener('pointerdown',e=>{
      dragging=true;vel=0;sx=e.clientX;lastX=e.clientX;moved=0;
      try{cv.setPointerCapture(e.pointerId)}catch(_){}
    });
    cv.addEventListener('pointermove',e=>{
      if(!dragging)return;
      const dx=e.clientX-lastX;lastX=e.clientX;moved+=Math.abs(dx);
      rot+=dx*.0072;
      const now=performance.now();
      vel=dx*.0072*Math.max(1,Math.min(3,16/(now-lastMove+1)));
      lastMove=now;
      if(cv.offsetParent)draw();
    });
    cv.addEventListener('pointerup',e=>{
      if(!dragging)return;
      dragging=false;
      if(moved<9){const h=hit(e.clientX,e.clientY);if(h&&opt.onPick)opt.onPick(h)}
      if(performance.now()-lastMove>90)vel=0;
    });
    cv.addEventListener('pointercancel',()=>{dragging=false;vel=0});
  }

  function mount(pad,o){
    opt=o;stages=o.stages||[];countries=o.countries||[];selected=o.selected||'';
    const wrap=document.createElement('div');wrap.className='globe-wrap';
    cv=document.createElement('canvas');cv.className='globe-canvas';
    dot=document.createElement('canvas');dot.className='globe-dots';
    wrap.append(cv,dot);pad.append(wrap);
    ctx=cv.getContext('2d');dotCtx=dot.getContext('2d');
    loadTex();bind();raf=requestAnimationFrame(tick);
    return {
      focus(lon){rot=-lon*DEG},
      setSelected(name){selected=name||'';if(cv.offsetParent)draw()},
      redraw(){S=0;ensureSize();draw()},
      hitAt:(x,y)=>hit(x,y)
    };
  }
  return {mount};
})();
