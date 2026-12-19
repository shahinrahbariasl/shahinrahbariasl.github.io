(() => {
  const q=(sel,scope=document)=>scope.querySelector(sel);
  const all=sel=>Array.from(document.querySelectorAll(sel));
  const about=q('#about'),parts=Array.from(about.children), crafts=all('.craft');
  const frame=document.createElement('div'), text=document.createElement('div');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  frame.className='focus-frame';text.className='focus-copy';
  const traces=list(4,k=>'<g transform="rotate('+k*90+' 150 150)">'+list(11,i=>{
    const x=76+14.8*i,y=13+6*(i%4),dx=22*(i-5)/5;
    return '<path d="M'+x+' 100V66l'+dx+' -21V'+y+'" fill="none" stroke="#7bfce0" stroke-width=".85"/><circle cx="'+(x+dx)+'" cy="'+y+'" r="2.5" fill="#abffea"/>';
  })+'</g>');
  const cpu='<svg viewBox="0 0 300 300">'+traces+'<rect x="70" y="70" width="160" height="160" rx="20" fill="#072b26" stroke="#58efd166"/></svg>';
  const array='<svg viewBox="0 0 300 300">'+list(14,j=>list(14,i=>'<circle cx="'+(20+i*20)+'" cy="'+(20+j*20)+'" r="3" fill="#bafff780"/>'))+'</svg>';
  const blades='<svg viewBox="0 0 300 300">'+list(9,i=>'<path transform="rotate('+40*i+' 150 150)" d="M150 3Q245 5 277 78Q176 45 110 119Q122 51 150 3Z" fill="#221c20aa" stroke="#ffcb9377"/>')+'</svg>';
  const art=document.createElement('div');art.className='art-space';art.setAttribute('aria-hidden','true');
  art.innerHTML='<div class="scene"><div class="engine"><div>'+array+'</div><div>'+cpu+'</div><div>'+cpu+'</div><div>&lt;/&gt;</div></div></div>'+
    '<div class="scene"><div class="lp"></div><div class="sleeve"><b>MFL</b></div></div>'+
    '<div class="scene"><div class="lens"><div></div><div></div><div></div><div>'+blades+'</div><div></div></div></div>';
  const [engine,disc,lens]=[q('.engine',art),q('.lp',art),q('.lens',art)],sleeve=q('.sleeve',art);
  sleeve.style.backgroundImage=q('.cover').style.backgroundImage+',radial-gradient(ellipse at 66% 22%,#e8bfff,#7821c7 19%,#260853 53%,#050311)';
  const nav=document.createElement('div');nav.className='story-steps';
  const tabs=crafts.map((el,i)=>{
    const btn=document.createElement('button');btn.setAttribute('aria-label','Show '+q('h3',el).textContent);
    btn.onclick=()=>window.scrollTo({top:about.getBoundingClientRect().top+scrollY+(.1+.4*i)*(about.offsetHeight-frame.offsetHeight),behavior:'smooth'});
    nav.append(btn);return btn;
  });
  const colors=['#45e7c7','#c48aff','#ffbd73'];
  const scenes=Array.from(art.children);
  scenes.forEach((scene,i)=>scene.style.setProperty('--glow',colors[i]));
  const iris=q('svg',lens);
  let current=-1, active=false, queued=false;
  const shots=all('.shot'),tracks=all('.waves span'),metrics=all('#work .mcard');
  const sections=all('section.block:not(#about)>.h2, .contact-h'),covers=all('.mtools-grid a');
  const moving=[...sections,...shots,...metrics,...covers,q('.cover'),q('.waves'),...all('.now-card')];
  const visible=new Set();
  const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)});requestFrame()},{rootMargin:'100px'});
  moving.forEach(e=>observer.observe(e));
  const set=(el,x)=>el.style.transform=x;
  function story(p){
    const phase=smooth((p-.21)/.18)+smooth((p-.61)/.18);
    const step=Math.round(phase);
    if(step!==current){
      current=step;frame.style.setProperty('--ink',colors[step]);
      tabs.forEach((b,i)=>b.toggleAttribute('aria-current',i===step));
      crafts.forEach((el,i)=>{
        el.setAttribute('aria-hidden',String(i!==step));
        set(el,'translateY('+Math.sign(i-step)*14+'px)');
      });
      tabs[step].setAttribute('aria-current','step');
    }
    scenes.forEach((scene,i)=>{
      const distance=i-phase,weight=clamp(1-Math.abs(distance));
      scene.style.opacity=weight;
      if(!weight)return;
      set(scene,'translate3d(0,'+distance*35+'%,0) scale('+(1-.38*Math.abs(distance))+')');
      if(i===0){
        const a=smooth((p+.19)/.57);
        set(engine,'rotateX('+(48+a*15)+'deg) rotateZ('+(-62+a*59)+'deg)');
        const gap=1.7+15*Math.sin(a*Math.PI);
        Array.from(engine.children).forEach((el,j)=>set(el,'translateZ('+((j-1.5)*gap)+'cqw)'));
      }else if(i===1){
        const m=clamp((p-.21)/.58),spread=Math.sin(m*Math.PI);
        set(disc,'translateX('+(10+21*spread)+'%) rotate('+(m*255-33)+'deg)');
        set(sleeve,'translateX('+(-1-26*spread)+'%) rotate('+(-14+17*m)+'deg)');
      }else{
        const l=smooth((p-.65)/.48);
        set(lens,'rotateY('+(74-80*l)+'deg) rotateX('+(-20+24*l)+'deg) rotateZ('+(l*80)+'deg)');
        Array.from(lens.children).forEach((el,j)=>set(el,'translateZ('+((j-2)*(1+10*(1-l)))+'cqw)'));
        set(iris,'rotate('+(-l*105)+'deg)');
      }
    });
    set(art,'scale('+(1+smooth((p-1)/.33)*.58)+')');
  }

  // Ease small wheel increments without changing native scroll or delaying jumps.
  let position=null, goal=null, last=0, dirty=true;
  function tick(now){
    queued=false;if(!active)return;
    const h=innerHeight;
    let coords=[];
    if(dirty){
      dirty=false;
      const {top,height}=about.getBoundingClientRect();
      goal=top<h&&top+height>0 ? -top/Math.max(1,height-frame.offsetHeight) : null;
      coords=Array.from(visible,el=>[el,el.getBoundingClientRect()]);
    }
    if(goal===null)position=null;
    else if(position!==goal){
      const dt=last?Math.min(48,now-last):16;
      if(position===null||Math.abs(goal-position)>.32)position=goal;
      else position+=(goal-position)*(1-Math.exp(-dt/44));
      if(Math.abs(goal-position)<.00025)position=goal;
      story(position);
      if(position!==goal)schedule();
    }
    last=now;
    for(const [el,rect] of coords){
      const t=clamp((h-rect.top)/(h+rect.height)), enter=smooth((h-rect.top)/(h*.55));
      if(el.matches('.h2,.contact-h')){
        el.style.scale=String(.86+.14*enter);
        el.style.transformOrigin=el.matches('.h2')?'left center':'center';
        el.style.clipPath='inset(0 0 '+(1-enter)*46+'% 0)';
      }else if(el.matches('.mcard,.now-card')){
        const i=metrics.indexOf(el);
        el.style.translate=(i<0?(el===q('.now-card')?-1:1):(i-1.5))*(1-enter)*22+'px 0';
        el.style.rotate=(i<0?0:(i-1.5)*(1-enter)*4)+'deg';
      }else if(el.matches('.waves')){
        tracks.forEach((bar,i)=>bar.style.transform='scaleY('+(.12+.76*Math.abs(Math.cos(11*t+.13*i)*Math.sin(18*t+i*.72)))+')');
      }else if(el.matches('.cover')){
        el.style.rotate=(t-.5)*22+'deg';el.style.scale=String(.8+.22*enter);
      }else {
        const image=q('img',el);
        if(!image)continue;
        el.style.clipPath='inset('+(1-enter)*25+'% '+(1-enter)*10+'% 0 round 14px)';
        image.style.scale=String(1.2-t*.2);
        image.style.translate='0 '+(1-t)*5+'%';
      }
    }
  }
  function requestFrame(){dirty=true;schedule()}
  function schedule(){if(!queued&&active){queued=true;requestAnimationFrame(tick)}}
  function layout(){
    const next=!reduced.matches && innerHeight>=600;
    if(active!==next){
      position=goal=null;last=0;
      active=next;document.body.classList.toggle('story-live',active);about.classList.toggle('story',active);
      if(active){text.append(...parts,nav);frame.append(text,art);about.append(frame);current=-1}
      else{
        tracks.forEach(bar=>bar.style.removeProperty("transform"));
        about.append(...parts);frame.remove();
        crafts.forEach(el=>{el.removeAttribute('aria-hidden');el.removeAttribute('style')});
        [...moving,...tracks,...all('.shot img,.mtools-grid img')].forEach(el=>['scale','rotate','translate','clip-path','height','transform-origin'].forEach(k=>el.style.removeProperty(k)));
      }
    }
    requestFrame();
  }
  layout();addEventListener('scroll',requestFrame,{passive:true});addEventListener('resize',layout);
  reduced.addEventListener('change',layout);
})();
