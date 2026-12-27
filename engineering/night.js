// Switches the header between its paper and night looks as dark sections pass under it.
(()=>{
const head=document.querySelector('#nav,body>header:not(.hero),nav.nav');if(!head)return;
const rooms=[...document.querySelectorAll('.night')];let q=false;
function paint(){q=false;const y=head.getBoundingClientRect().bottom-10;
head.classList.toggle('over-night',rooms.some(r=>{const b=r.getBoundingClientRect(),a=+(r.dataset.in||0),z=+(r.dataset.out||0);return b.top+a<y&&b.bottom-z>y}))}
const ask=()=>{if(!q){q=true;requestAnimationFrame(paint)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);paint();
})();
