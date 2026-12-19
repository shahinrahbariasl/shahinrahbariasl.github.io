(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const demo=document.querySelector('.demo');
  const nodes=[...demo.querySelectorAll('.node span')];
  const paths=[...demo.querySelectorAll('.signal path')];
  let sequence=[];
  function animate(element,frames,options){
    sequence.push(element.animate(frames,options));
  }
  function route(){
    sequence.forEach(a=>a.cancel());
    sequence=[];
    if(reduce.matches)return;
    const charge=document.querySelector('#charges').textContent;
    paths.forEach((path,i)=>{
      const length=path.getTotalLength();
      const color=i===2&&charge==='0'?'#ffb563':i===0?'#c2a4ff':'#60f4d2';
      animate(path,[
        {strokeDashoffset:14,opacity:0,stroke:color},
        {opacity:1,offset:.13,stroke:color},
        {opacity:1,offset:.85,stroke:color},
        {strokeDashoffset:-length,opacity:0,stroke:color}
      ],{duration:i?540:320,delay:i?340:0,easing:'ease-in-out'});
    });
    nodes.forEach((node,i)=>{
      const time=i===0?0:i===1?275:775;
      animate(node,[
        {transform:'scale(1)',boxShadow:'0 0 0 0 transparent'},
        {transform:'scale(1.09)',boxShadow:'0 0 0 5px currentColor',offset:.3},
        {transform:'scale(1)',boxShadow:'0 0 0 13px transparent'}
      ],{delay:time,duration:390,easing:'ease-out'});
    });
    ['#status','#charges'].forEach((s,i)=>animate(demo.querySelector(s),[{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:i?360:265}));
  }
  for(const id of ['replay','reset'])document.getElementById(id).addEventListener('click',route);
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      const block=entry.target;observer.unobserve(block);
      if(reduce.matches)continue;
      if(block===demo){route();continue}
      Array.from(block.children).slice(0,4).forEach((item,i)=>{
        item.animate([{opacity:.15,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,delay:i*55,fill:'backwards',easing:'cubic-bezier(.2,.78,.22,1)'});
      });
    }
  },{rootMargin:'0px 0px -4%'});
  document.querySelectorAll('.band,.demo').forEach(item=>observer.observe(item));
})();
