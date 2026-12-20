/* Coast Rush map: hand-made clay globe views (AI art), glowing country markers, drag to spin between views. */
const GlobeMap=(()=>{
  function mount(pad,opt){
    const views=opt.views||[],pins=opt.pins||[];
    const stage=document.createElement('div');stage.className='mapstage';
    const box=document.createElement('div');box.className='artbox';
    const imgs=views.map(v=>{const im=document.createElement('img');im.className='view';im.alt='';im.src=v.src;box.append(im);return im});
    const layer=document.createElement('div');layer.className='pins';
    const els=pins.map(p=>{
      const b=document.createElement('button');
      b.className='pin';b.type='button';
      b.style.left=p.x+'%';b.style.top=p.y+'%';
      b.setAttribute('aria-label',p.country);
      b.innerHTML='<i></i><b>'+p.country+'</b><em>'+(p.count?p.count+' مدن':'')+'</em>';
      b.onclick=e=>{e.stopPropagation();if(performance.now()-lastSwipe<420)return;if(opt.onPick)opt.onPick(p.country)};
      layer.append(b);return b;
    });
    box.append(layer);stage.append(box);pad.append(stage);
    let cur=-1,selected='',lastSwipe=-9;
    function show(i){
      i=(i+views.length)%views.length;cur=i;
      imgs.forEach((im,k)=>im.classList.toggle('on',k===i));
      els.forEach((b,k)=>b.classList.toggle('off',pins[k].view!==i));
    }
    function paint(){
      els.forEach((b,k)=>{
        const p=pins[k];
        b.classList.toggle('sel',p.country===selected);
        b.classList.toggle('dim',!p.open);
      });
    }
    let sx=0,swiping=false;
    stage.addEventListener('pointerdown',e=>{sx=e.clientX;swiping=true});
    stage.addEventListener('pointermove',e=>{
      if(!swiping)return;
      const d=e.clientX-sx;
      if(Math.abs(d)>6)stage.style.setProperty('--dx',d+'px');
    });
    stage.addEventListener('pointerup',e=>{
      if(!swiping)return;
      swiping=false;
      const d=e.clientX-sx;
      stage.style.removeProperty('--dx');
      if(Math.abs(d)>12)lastSwipe=performance.now();
      if(Math.abs(d)>34)show(cur+(d<0?1:-1));
    });
    stage.addEventListener('pointercancel',()=>{swiping=false;stage.style.removeProperty('--dx')});
    show(opt.start||0);
    return {
      focus(country){const k=pins.findIndex(p=>p.country===country);if(k>=0)show(pins[k].view)},
      setSelected(country,count){selected=country||'';pins.forEach(p=>{if(p.country===selected&&count!=null)p.count=count});paint()},
      redraw(){},hit(){return null}
    };
  }
  return {mount};
})();
