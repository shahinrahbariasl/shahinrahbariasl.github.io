(() => {
  const header=document.querySelector('header');
  function update(){
    header.style.setProperty('--read',Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
  }
  update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const seen=new IntersectionObserver(items=>{
    for(const {target,isIntersecting} of items)if(isIntersecting){
      seen.unobserve(target);
      target.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.2,.76,.24,1)'});
    }
  });
  document.querySelectorAll('.guide>.table,.guide>h2,.guide>.callout,.guide>ol>li').forEach(node=>seen.observe(node));
})();
