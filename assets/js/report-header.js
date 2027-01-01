// Report navigation is shared by the table and chart pages.
(() => {
 const header=document.querySelector('.unified-header'); if(!header)return;
 const note=document.querySelector('.report>.note');
 if(note){const footer=document.createElement('footer');footer.className='report-footer';note.before(footer);footer.append(note);}
 const icons={"table": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M21 9H3\" /> <path d=\"M21 15H3\" /> </svg>", "timeline": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 3v18h18M18 17V9M13 17V5M8 17v-3\"/></svg>", "comparison": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M7 16h8\" /> <path d=\"M7 11h12\" /> <path d=\"M7 6h3\" /> </svg>", "growth": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"m19 9-5 5-4-4-3 3\" /> </svg>", "heatmap": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M3 15h18\" /> <path d=\"M9 3v18\" /> <path d=\"M15 3v18\" /> </svg>"};
 const table=location.pathname.includes('/table/');
 const nav=document.createElement('nav');nav.className='view-nav';nav.setAttribute('aria-label','Report view');
 for(const [view,label] of [['table','Table'],['timeline','Timeline'],['comparison','Comparison'],['growth','$100'],['heatmap','Heatmap']]){
   const a=document.createElement('a');a.dataset.reportView=view;a.innerHTML=icons[view]+'<span>'+label+'</span>';
   const url=new URL(view==='table'?'../table/':table?'../charts/':'./',location.href);url.search=location.search;
   if(view!=='table')url.searchParams.set('view',view);a.href=url.href;
   const current=table?'table':new URLSearchParams(location.search).get('view')||'timeline';
   if(view===current)a.setAttribute('aria-current','page');
   if(!table&&view!=='table')a.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();const select=document.getElementById('chart-view');select.value=view;select.dispatchEvent(new Event('change'));});
   nav.append(a);
 }
 header.append(nav);
 const controls=document.querySelector('.chart-controls');if(controls){
   const from=controls.querySelector('#from-year')?.closest('label');
   const to=controls.querySelector('#to-year')?.closest('label');
   if(from&&to){const pair=document.createElement('div');pair.className='chart-year-range';from.before(pair);pair.append(from,to);}
   header.append(controls);
 }
 if(table){
   const range=document.createElement('div');range.className='table-year-range';
   for(const [id,label] of [['table-from','From'],['table-to','To']]){
     const field=document.createElement('label');field.textContent=label;const select=document.createElement('select');select.id=id;field.append(select);range.append(field);
   }
   header.append(range);
 }
 const copy=document.createElement('button');copy.type='button';copy.className='chart-share-button';copy.textContent='Copy link';
 if(table){copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);copy.textContent='Copied!';setTimeout(()=>copy.textContent='Copy link',1800);}catch{copy.textContent='Copy from address bar';}});header.append(copy);}
 window.wrapReportSelects=()=>{
   header.querySelectorAll('label select:not(#chart-view)').forEach(select=>{
     if(select.parentElement.classList.contains('report-select-wrap'))return;
     const wrap=document.createElement('span');wrap.className='report-select-wrap';select.before(wrap);wrap.append(select);
   });
 };
 window.wrapReportSelects();
 const heading=document.querySelector('.report-heading');header.prepend(heading);
 const tools=document.createElement('div');tools.className='header-tools';header.append(tools);tools.append(nav);
 const options=document.createElement('details');options.className='header-options';
 const summary=document.createElement('summary');summary.textContent='More';options.append(summary);
 const panel=document.createElement('div');panel.className='header-options-panel';options.append(panel);tools.append(options);
 for(const node of [...header.children])if(node!==heading&&node!==tools)panel.append(node);
 const advanced=document.createElement('div');advanced.className='chart-controls advanced-controls';
 if(controls){
   for(const id of ['scale','spacing'])advanced.append(document.getElementById(id).closest('label'));
   panel.append(advanced);
 }
 let collapsed;
 const fitHeader=()=>{
   const timeline=document.getElementById('chart-view')?.value==='timeline';
   header.classList.toggle('timeline-header',timeline);
   if(controls){
     const destination=timeline?tools:panel;
     if(controls.parentElement!==destination)destination.insertBefore(controls,timeline?options:panel.firstChild);
     advanced.hidden=!timeline;
   }
   const previousOpen=options.open;
   options.open=true;
   panel.style.cssText='position:absolute;visibility:hidden;width:max-content;max-width:none';
   const needed=panel.scrollWidth+nav.scrollWidth+heading.scrollWidth+70;
   panel.style.cssText='';
   const next=timeline||header.clientWidth<needed;
   header.classList.toggle('options-collapsed',next);
   options.open=next?(collapsed===next?previousOpen:false):true;
   collapsed=next;
 };
 let frame;
 const scheduleFit=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fitHeader);};
 new ResizeObserver(scheduleFit).observe(header);
 new MutationObserver(scheduleFit).observe(panel,{childList:true,subtree:true});
 header.addEventListener('change',scheduleFit,true);
 document.addEventListener('click',event=>{if(collapsed&&!options.contains(event.target))options.open=false;});
 options.addEventListener('keydown',event=>{if(event.key==='Escape'&&collapsed){options.open=false;summary.focus();}});
 scheduleFit();
})();
