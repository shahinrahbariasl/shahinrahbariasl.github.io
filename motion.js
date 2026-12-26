(() => {
  const $ = selector => document.querySelector(selector);
  const hero = $('.hero'), canvas = $('#form'), ctx = canvas.getContext('2d');
  const picker = $('.picker'), keys = Array.from(picker.children), play = $('.playform');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = [[59,236,204],[191,136,255],[255,183,96]];
  let scene = 0, playing = !reduce.matches, onScreen = false, frame = 0, last = 0;
  let time = 0, elapsed = 0, angle = 0, target = 0, drag = null, scroll = 0;
  const weight = [1,0,0], velocity = [0,0,0];
  const words = Array.from($('#rotTrack').children).slice(0,3);
  words[0].classList.add('current');
  for(const word of words)word.ontransitionend=e=>{
    if(e.propertyName==='opacity'&&!word.classList.contains('current'))word.classList.remove('leaving');
  };
  const {sin,cos,PI,pow,abs} = Math;
  const TAU = PI*2;
  const curves = 66, points = 96;
  // Each layer shares the same perimeter samples across the three projections.
  const shape = Array.from({length:points},(_,i)=>{
    const x=cos(i*TAU/points), y=sin(i*TAU/points);
    const r=pow(pow(abs(x),9)+pow(abs(y),9),-1/9);
    return [x*r,y*r,x,y];
  });
  // Reuse the sampled outlines between morphs. Transform the paths, not the
  // drawing context, so highlights and stroke widths stay in screen space.
  function outline(index){
    const path=new Path2D();
    for(const point of shape)path.lineTo(point[index],point[index+1]);
    path.closePath();
    return path;
  }
  const plate=outline(0), ring=outline(2);
  function fit(){
    const d=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*d);
    canvas.height=Math.round(canvas.clientHeight*d);
    draw();
  }
  function draw(){
    const w=canvas.width, h=canvas.height;
    if(!w || !h)return;
    const [a,b,c]=weight;
    const [red,green,blue]=colors[0].map((_,i)=>Math.round(colors[0][i]*a+colors[1][i]*b+colors[2][i]*c));
    const tint=(f,alpha)=>'rgba('+[red*f,green*f,blue*f,alpha].join(',')+')';
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
    const scale=w/580;
    ctx.setTransform(scale,0,0,scale,w/2,h/2);
    const t=time, turn=angle+scroll*.82;
    const yaw=.72+turn+.17*sin(.44*t);
    const tilt=.51+.06*sin(.53*t)+.25*scroll;
    const st=sin(tilt), ct=cos(tilt);
    const glow=ctx.createRadialGradient(0,20,0,0,20,254);
    glow.addColorStop(0,tint(.86,.145));glow.addColorStop(1,tint(1,0));
    ctx.fillStyle=glow;ctx.fillRect(-290,-260,580,520);
    const stroke=ctx.createLinearGradient(-205,-92,200,60);
    stroke.addColorStop(0,tint(.8,.68));stroke.addColorStop(.24,tint(1,.96));
    stroke.addColorStop(.4,'#edffff');stroke.addColorStop(.56,tint(.9,.82));
    stroke.addColorStop(.79,tint(.61,.8));stroke.addColorStop(1,tint(1,.96));
    const glass=ctx.createLinearGradient(-180,170,125,-160);
    glass.addColorStop(0,tint(.14,.86));glass.addColorStop(.36,tint(.45,.56));glass.addColorStop(.54,tint(.22,.89));glass.addColorStop(.86,tint(.06,.98));glass.addColorStop(1,tint(.84,.47));
    ctx.lineJoin='round';
    for(let i=0;i<curves;i++){
      const u=i/(curves-1), v=u*2-1, group=Math.floor(i/22)-1, row=i%22;
      const base=-(group*(107+10*cos(t*1.08)+scroll*52)+(row-10.5)*2.92);
      const rotation=yaw+group*.14*sin(.93*t)+.07*v;
      const ca=cos(rotation), sa=sin(rotation);
      const rise=(.5+.5*cos(10*v-t*1.7+turn*4));
      const radius=20+(120+42*sin(5*v+t))*(.35+.65*rise)*pow(1-v*v,.6);
      const waveY=49*sin(v*4+t*.9+turn)-20*v;
      const phase=u*TAU+turn+t*.2, cp=cos(phase), sp=sin(phase);
      const bend=phase*3+t*.38;
      const twist=sin(bend), twistC=cos(bend);
      const path=new Path2D();
      const tx=b*v*246+c*144*cp, ty=a*base*ct+b*waveY+c*144*sp*.94;
      const xx=b*radius*.24+c*83*twistC*cp, xy=b*radius*.18+c*41*twist*cp;
      const yx=c*83*(twistC*sp*.94+twist*.28);
      const yy=b*radius+c*41*(twist*sp*.94-twistC*.28);
      if(a===1){
        path.addPath(plate,{a:149*ca,b:149*sa*st,c:-149*sa,d:149*ca*st,e:tx,f:ty});
      }else if(a===0){
        path.addPath(ring,{a:xx,b:yx,c:xy,d:yy,e:tx,f:ty});
      }else{
        for(const [X,Y,x,y] of shape){
          path.lineTo(tx+a*149*(X*ca-Y*sa)+x*xx+y*xy,
                      ty+a*149*st*(X*sa+Y*ca)+x*yx+y*yy);
        }
        path.closePath();
      }
      const cap=row===21, edge=row===0||cap;
      if(a>.005){
        ctx.globalAlpha=(cap?.94:.16)*a*a;
        ctx.fillStyle=cap?glass:'#031618';ctx.fill(path);
      }
      const specular=.5+.5*cos(u*19-t*1.35);
      ctx.lineWidth=a*(edge?1.75:1.06)+b*1.52+c*1.55;
      ctx.globalAlpha=a*(edge?1:.34+specular*.48)+b*(.65+.35*rise)+c*(.64+.34*specular);
      ctx.strokeStyle=stroke;ctx.stroke(path);
      if(a>.05 && edge){
        ctx.globalAlpha=a*.15;ctx.lineWidth=5;ctx.stroke(path);
        ctx.globalAlpha=a;ctx.lineWidth=1.9;ctx.strokeStyle='#e2ffff';
        ctx.setLineDash([5,1190]);ctx.lineDashOffset=-((t*128+group*91+1200)%1180);ctx.stroke(path);ctx.setLineDash([]);
      }
    }
    // The mark is etched in the local coordinates of the top layer.
    if(a>.02) {
      ctx.save();
      const rotation=yaw+.14*sin(.93*t)+.07;
      const top=-(107+10*cos(t*1.08)+scroll*52+10.5*2.92)*ct;
      ctx.transform(cos(rotation),sin(rotation)*st,-sin(rotation),cos(rotation)*st,0,top);
      ctx.globalAlpha=a*a*.86;
      ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=6;
      ctx.strokeStyle='#b9fff4';ctx.beginPath();
      ctx.moveTo(-39,-32);ctx.lineTo(-70,0);ctx.lineTo(-39,32);
      ctx.moveTo(39,-32);ctx.lineTo(70,0);ctx.lineTo(39,32);
      ctx.moveTo(14,-49);ctx.lineTo(-14,49);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function schedule(){
    if(!frame && onScreen && !document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!onScreen||document.hidden)return;
    const dt=last?Math.min(.05,(now-last)*.001):.016;
    last=now;
    if(playing&&!drag){
      time+=dt;elapsed+=dt;
      if(elapsed>5.8)select((scene+1)%3);
    }
    // Critically damped motion preserves velocity on interrupted selections.
    const rate=12, decay=Math.exp(-dt*rate);
    let moving=false;
    weight.forEach((n,i)=>{
      const end=Number(scene===i), offset=n-end, k=velocity[i]+rate*offset;
      weight[i]=end+(offset+k*dt)*decay;
      velocity[i]=(velocity[i]-rate*k*dt)*decay;
      if(abs(weight[i]-end)>.0005||abs(velocity[i])>.005)moving=true;
    });
    if(!moving){
      weight.forEach((_,i)=>weight[i]=Number(scene===i));
      velocity.fill(0);
    }
    angle=target+(angle-target)*Math.exp(-dt*15);
    draw();
    if((playing&&!drag)||moving||abs(angle-target)>.001)schedule();
    else last=0;
  }
  function select(i){
    if(i!==scene){
      words[scene].classList.remove('current');
      if(!reduce.matches)words[scene].classList.add('leaving');
      words[i].classList.remove('leaving');
      words[i].classList.add('current');
    }
    scene=i;elapsed=0;
    keys.forEach((el,n)=>el.setAttribute('aria-pressed',n===i));
    picker.style.setProperty('--at',i);
    hero.style.setProperty('--ink','rgb('+colors[i].join(',')+')');
    if(reduce.matches){velocity.fill(0);weight.forEach((_,n)=>weight[n]=Number(i===n));draw()}
    else schedule();
  }
  function setPlay(on){
    playing=on;elapsed=0;
    play.setAttribute('aria-label',on?'Pause animation':'Play animation');
    play.querySelector('path').setAttribute('d',on?'M3 2h3.5v12H3zm6.5 0H13v12H9.5z':'M3 1.5 14 8 3 14.5Z');
    if(on)schedule();
  }
  keys.forEach((button,i)=>button.onclick=()=>{setPlay(false);select(i)});
  play.onclick=()=>setPlay(!playing);
  reduce.addEventListener('change',()=>{setPlay(!reduce.matches);select(scene);syncScroll()});
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={start:e.clientX,angle,width:canvas.clientWidth};
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    target=drag.angle+(e.clientX-drag.start)*5/drag.width;
    angle=target;schedule();elapsed=0;
  };
  canvas.onlostpointercapture=()=>{drag=null;schedule()};
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;last=0;if(onScreen)schedule()}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{last=0;schedule()});
  setPlay(playing);
  const doc=document.documentElement;
  const inner=$('.hero-inner'), bar=$('#progress');
  const sections=Array.from(document.querySelectorAll('#work,#research,#music,#photo,#contact'));
  const links=Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  let held=false, current;
  function syncScroll(){
    held=false;
    const max=doc.scrollHeight-doc.clientHeight;
    const y=Math.max(0,scrollY);
    const height=hero.offsetHeight;
    let active=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.36).pop();
    if(y>=max-5)active=$('#contact');
    if(current!==active){
      current=active;
      links.forEach(el=>{
        if(active&&el.hash==='#'+active.id)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');
      });
    }
    bar.style.transform='scaleX('+y/(max||1)+')';
    scroll=reduce.matches?0:Math.min(1,y/height);
    inner.style.transform='translate3d(0,'+(scroll*height*.13)+'px,0)';
    inner.style.opacity=1-scroll**2*.94;
    canvas.style.transform='scale('+(1+scroll*.13)+')';
    if(!playing && !reduce.matches && y<height)schedule();
  }
  addEventListener('scroll',()=>{if(!held){held=true;requestAnimationFrame(syncScroll)}},{passive:true});
  addEventListener('resize',syncScroll);syncScroll();
  const menu=$('#burger'),linksBox=$('#navlinks');
  menu.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();menu.click()}};
  new MutationObserver(()=>menu.setAttribute('aria-expanded',linksBox.classList.contains('open'))).observe(linksBox,{attributes:true,attributeFilter:['class']});
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&linksBox.classList.contains('open'))menu.click();
    if(e.target.matches('.shot')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
  });
})();

// Keep the original anchors and descriptions, with touch scrolling and keyboard controls.
for (const section of document.querySelectorAll('#work,#music,#photo')) {
  const cards=[...section.querySelectorAll('.init a.icard')].filter(a=>/\/(slice|proofroom|tracescope|intent-lab|knowledge|workflow|cloud|mastering|photo-studio|rollcall|system-design|loadlab|schema|promptlab|api-studio|kafka-lab|groove|audio-splitter|mixlab|release-kit|palette|photolab)\/$/.test(a.pathname));
  if(!cards.length)continue;
  const source=cards[0].parentElement;
  const shelf=document.createElement('div');
  shelf.className='shelf';
  const label=section.querySelector('h2').textContent;
  shelf.innerHTML='<div class="rail"></div><div class="rail-nav"><div class="rail-meter"><i></i></div></div>';
  const rail=shelf.firstElementChild, nav=shelf.lastElementChild, meter=nav.querySelector('i');
  source.after(shelf);
  for(const a of cards){
    const image=document.createElement('img');
    image.src=new URL('../previews/'+a.pathname.split('/').at(-2)+'.jpg',a.href).href;
    image.alt='';image.loading='lazy';image.width=1240;image.setAttribute('decoding','async');
    a.style.setProperty('--tone',a.style.borderLeftColor);
    a.classList.remove('reveal','in');
    a.prepend(image);rail.append(a);
  }
  if(!source.children.length)source.hidden=true;
  if(source.hidden)source.style.display='none';
  const buttons=[-1,1].map(sign=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',(sign<0?'Previous':'Next')+' tools for '+label);
    b.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M7 4l6 6-6 6" stroke="currentColor" stroke-linecap="round" stroke-width="2" transform="rotate('+(sign===1?0:180)+' 10 10)"/></svg>';
    b.onclick=()=>rail.scrollBy({left:sign*(cards[1].offsetLeft-cards[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    nav.append(b);return b;
  });
  function update(){
    const {scrollLeft:x,clientWidth:w,scrollWidth:total}=rail;
    nav.hidden=total<=w+1;buttons[0].disabled=x<1;buttons[1].disabled=x>=total-w-1;
    meter.style.width=(w/total*100)+'%';meter.style.transform='translateX('+(100*x/w)+'%)';
  }
  rail.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(rail);update();
}
