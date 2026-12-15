document.addEventListener('DOMContentLoaded',()=>{
 const box=document.querySelector('details.rank');
 if(!box)return;
 const target=box.querySelector('summary'), pop=box.querySelector('.rank-pop');
 let hovering=false, timer;
 function close(){clearTimeout(timer);box.open=false;hovering=false}
 box.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (min-width:981px)').matches||box.open)return;
   timer=setTimeout(()=>{box.open=true;hovering=true;pop.style.left='0px';
     const rect=pop.getBoundingClientRect();pop.style.left=Math.min(0,innerWidth-rect.right-18)+'px'},180)
 });
 box.addEventListener('pointerleave',()=>{clearTimeout(timer);if(hovering&&!box.contains(document.activeElement))close()});
 target.addEventListener('click',e=>{clearTimeout(timer);if(hovering){e.preventDefault();hovering=false}});
 document.addEventListener('click',e=>{if(!box.contains(e.target))close()});
 box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.open){close();target.focus()}});
});
