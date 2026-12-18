(() => {
 'use strict';
 const $=(selector,root=document)=>root.querySelector(selector);
 const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
 const menus=$$('.dd');
 function dismiss(except,restore=false) {
   for(const menu of menus) if (menu!==except && menu.open) {
     menu.open=false;
     if(restore) $('summary',menu).focus({preventScroll:true});
   }
 }
 document.addEventListener('click',event=>dismiss(event.target.closest('a')?null:event.target.closest('.dd')));
 document.addEventListener('focusin',event=>dismiss(event.target.closest('.dd')));
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape') dismiss(null,true);
 });
 // Preserve the reader's location on a language change, using the existing URL paths.
 for (const link of $$('[data-lang]')) {
   link.addEventListener('click',()=>{
     const sections=$$('main .screen, #contacts');
     const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.45).at(-1);
     if(current)link.hash=current.id;
   });
 }
 for (const root of $$('.collection')) {
   const kind=root.dataset.kind;
   const isAI=kind==='ai';
   const panels=$$('.'+kind+'-panel',root);
   const tabs=$$('[data-tab]',root);
   const selector=$('select',root);
   const label=$('.choice',root);
   const options=Array.from(selector.options);
   const arrows=$$('[data-delta]',root);
   function change(i,focus=false){
     const all=options[i].value==='all';
     selector.selectedIndex=i;
     label.textContent=options[i].textContent;
     root.classList.toggle('show-all',all);
     $('.progress',root).textContent=all?options[i].textContent:(i+1)+' / '+panels.length;
     panels.forEach((p,j)=>{p.hidden=!all && j!==i;});
     tabs.forEach((t,j)=>{
       t.tabIndex=i===j?0:-1;
       t.setAttribute('aria-selected',String(i===j));
     });
     if(focus && tabs[i]) tabs[i].focus({preventScroll:true});
   }
   if(isAI){
     $('.tabs',root).setAttribute('role','tablist');
     tabs.forEach((t,j)=>{
       t.setAttribute('role','tab');
       t.setAttribute('aria-controls',panels[j].id);
       panels[j].setAttribute('role','tabpanel');
       panels[j].setAttribute('aria-labelledby',t.id);
       t.addEventListener('click',()=>change(j));
       t.addEventListener('keydown',event=>{
         const idx={Home:0,End:tabs.length-1,ArrowRight:(j+1)%tabs.length,ArrowLeft:(j+tabs.length-1)%tabs.length}[event.key];
         if(idx!==undefined){event.preventDefault();change(idx,true)}
       });
     });
   }
   selector.addEventListener('change',()=>change(selector.selectedIndex));
   arrows.forEach(a=>a.addEventListener('click',()=>change((Math.min(selector.selectedIndex,panels.length)+(Number(a.dataset.delta)===1&&selector.selectedIndex===panels.length?0:Number(a.dataset.delta))+panels.length)%panels.length)));
   change(0);root.classList.add('ready');
 }
 for(const button of $$('[data-expand]')){
   const root=button.closest('.screen');
   const items=$$('details',root);
   const update=()=>button.textContent=items.every(item=>item.open)?button.dataset.none:button.dataset.all;
   button.addEventListener('click',()=>{
     const open=!items.every(item=>item.open);
     items.forEach(item=>item.open=open);
     update();
   });
   items.forEach(item=>item.addEventListener('toggle',update));
   root.classList.add('ready'); update();
 }
 const viewer=$('#viewer'), canvas=$('.canvas',viewer), zoom=$('.zoom',viewer);
 const original=$('.viewer-tools a',viewer);
 if(typeof viewer.showModal==='function'){
   let opener=null;
   const setZoom=on=>{
     viewer.classList.toggle('zoomed',on);
     zoom.setAttribute('aria-label',on?zoom.dataset.out:zoom.dataset.in);
     zoom.setAttribute('aria-pressed',String(on));
     canvas.scrollTo(0,0);
   };
   const toggle=()=>setZoom(!viewer.classList.contains('zoomed'));
   for(const a of $$('a[data-proof]')) a.addEventListener('click',event=>{
     if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
     event.preventDefault(); opener=a;
     const img=new Image();
     img.src=a.href;img.alt=$('img',a).alt;img.addEventListener('click',toggle);
     original.href=a.href;canvas.replaceChildren(img);setZoom(false);
     viewer.showModal();
   });
   zoom.addEventListener('click',toggle);
   $('.close',viewer).addEventListener('click',()=>viewer.close());
   viewer.addEventListener('click',e=>{if(e.target===viewer||e.target===canvas)viewer.close()});
   viewer.addEventListener('close',()=>{canvas.replaceChildren();if(opener)opener.focus({preventScroll:true})});
 }
 if('IntersectionObserver' in window){
   const links=$$('.quick a');
   const spy=new IntersectionObserver(entries=>{
     for(const e of entries){
       const link=links.find(a=>a.hash==='#'+e.target.id);
       if(link)link.classList.toggle('active',e.isIntersecting);
     }
   },{rootMargin:'-18% 0px -64%'});
   for(const a of links)spy.observe($(a.hash));
 }
})();
