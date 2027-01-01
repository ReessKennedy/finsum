'use strict';
document.title='Key Economic Measures (1921-Present)';
document.querySelector('.report-heading h2').innerHTML='<span class="title-main">Timeline</span>';
setupThemeSettings();
setupChartInfo();
const heatmapHelp=document.createElement('p');heatmapHelp.textContent='The heatmap compares selected metrics across years. Green indicates positive percentages, red negative percentages, and a neutral cell means zero. Hatched cells mean missing data. Color intensity uses the same scale for every measure and saturates at ±50% to keep outliers from washing out the rest. Hover, focus, or tap a cell for its exact percentage. These are the exported measures and may use different return conventions.';document.getElementById('chart-info-dialog').append(heatmapHelp);
const names={s_and_p:'S&P 500',nasdaq:'Nasdaq',russell_2000:'Russ 2000',dow_jones:'Dow Jones',ft_wilshire_5000:'WSHIRE 5000',msci_eafe:'MSCI EAFE',us_10_year_treasury:'US 10-year',btc:'Bitcoin',Gold:'Gold',dxy:'DXY',us_reits:'US REITs',eth:'Ethereum',xrp:'XRP',copper:'Copper',silver:'Silver',wti_crude:'WTI Crude',henry_hub_gas:'Henry Hub Gas',us_energy_equities:'Energy Equities',us_technology:'Technology',us_healthcare:'Healthcare',us_financials:'Financials',us_materials:'Materials',us_communication_services:'Communication',us_consumer_discretionary:'Cons Dis',us_consumer_staples:'Cons Staples',us_utilities:'Utilities',us_industrials:'Industrials'};
function setupChartColumns(){const controls=document.querySelector('.chart-controls');if(!controls||document.getElementById('chart-columns'))return;const label=document.createElement('label');label.id='chart-columns-label';label.textContent='Per row ';const select=document.createElement('select');select.id='chart-columns';for(const value of [1,2,3,4]){const option=document.createElement('option');option.value=value;option.textContent=value;if(value===2)option.selected=true;select.append(option);}label.append(select);controls.append(label);}
const $=id=>document.getElementById(id), svgNS='http://www.w3.org/2000/svg';
setupChartColumns();
wrapReportSelects();
const shareButton=document.createElement('button');shareButton.type='button';shareButton.className='chart-share-button';shareButton.textContent='Copy link';shareButton.title='Copy a link to this chart view';
shareButton.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);shareButton.textContent='Copied!';setTimeout(()=>shareButton.textContent='Copy link',1800);}catch{shareButton.textContent='Copy from address bar';setTimeout(()=>shareButton.textContent='Copy link',2500);}});
document.querySelector('.header-options-panel').append(shareButton);
let rows=[], keys=[], visible=new Set();
const format=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
const tooltip=document.createElement('div');tooltip.className='chart-tooltip';tooltip.hidden=true;document.body.append(tooltip);
function showTooltip(rect,text,x,y,tone){tooltip.textContent=text;tooltip.className=`chart-tooltip ${tone}`;tooltip.hidden=false;const box=tooltip.getBoundingClientRect();tooltip.style.left=`${Math.max(8,Math.min(window.innerWidth-box.width-8,x+12))}px`;tooltip.style.top=`${Math.max(8,y-box.height-10)}px`;}
function hideTooltip(){tooltip.hidden=true;}
function bindTooltip(rect,text,tone){rect.addEventListener('pointerenter',event=>showTooltip(rect,text,event.clientX,event.clientY,tone));rect.addEventListener('pointermove',event=>showTooltip(rect,text,event.clientX,event.clientY,tone));rect.addEventListener('pointerleave',hideTooltip);rect.addEventListener('focus',()=>{const box=rect.getBoundingClientRect();showTooltip(rect,text,box.left+box.width/2,box.top,tone);});rect.addEventListener('blur',hideTooltip);}
const urlFields={view:'chart-view',year:'comparison-year',from:'from-year',to:'to-year',scale:'scale',spacing:'spacing',columns:'chart-columns'};
const reportDefaults={growth:{from:2000}};
function applyUrlState(){
 const params=new URLSearchParams(location.search);
 for(const [param,id] of Object.entries(urlFields)){const value=params.get(param),control=$(id);if(value!==null&&[...control.options].some(option=>option.value===value))control.value=value;}
 if(params.has('metrics'))visible=new Set(params.get('metrics').split(',').filter(key=>keys.includes(key)));
}
function updateUrl(){
 const url=new URL(location.href);
 for(const [param,id] of Object.entries(urlFields))url.searchParams.set(param,$(id).value);
 url.searchParams.set('metrics',keys.filter(key=>visible.has(key)).join(','));
 history.replaceState(null,'',url);
}
function el(tag,attrs={}) {const node=document.createElementNS(svgNS,tag); for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,String(v)); return node;}
function save(){try{reportSettings.set('visibleColumns',keys.filter(k=>visible.has(k)));$('save-status').textContent='Column selection saved.';}catch{$('save-status').textContent='Could not save column selection.';}}
function renderComparison(selected){
 const year=Number($('comparison-year').value), row=rows.find(r=>Number(r.title)===year);
 if(!row){$('message').textContent='No data for this year.';return;}
 const entries=selected.map(key=>({key,name:names[key]||key.replaceAll('_',' '),value:row[key]}));
 entries.sort((a,b)=>{const av=typeof a.value==='number'&&Number.isFinite(a.value),bv=typeof b.value==='number'&&Number.isFinite(b.value);return av&&bv?b.value-a.value:av?-1:bv?1:a.name.localeCompare(b.name);});
 const extent=Math.max(1,...entries.map(e=>typeof e.value==='number'&&Number.isFinite(e.value)?Math.abs(e.value):0));
 const chart=document.createElement('div');chart.className='comparison-chart';chart.setAttribute('aria-label',`Selected metrics in ${year}, sorted from highest to lowest`);
 const heading=document.createElement('h3');heading.textContent=`${year} annual comparison`;chart.append(heading);
 for(const {key,name,value} of entries){
  const valid=typeof value==='number'&&Number.isFinite(value),item=document.createElement('div');item.className='comparison-row';
  const label=document.createElement('span');label.className='comparison-name';label.textContent=name;
  const track=document.createElement('span');track.className='comparison-track';
  if(valid){const bar=document.createElement('span');bar.className=`comparison-bar ${value<0?'comparison-negative':'comparison-positive'}`;bar.style.width=`${Math.abs(value)/extent*50}%`;bar.style.left=value<0?`${50-Math.abs(value)/extent*50}%`:'50%';track.append(bar);}
  const amount=document.createElement('span');amount.className='comparison-value';amount.textContent=valid?`${value>0?'+':''}${format(value)}%`:'—';
  const remove=document.createElement('button');remove.type='button';remove.className='comparison-remove';remove.textContent='×';remove.title=`Hide ${name}`;remove.setAttribute('aria-label',`Hide ${name} from comparison`);
  remove.addEventListener('click',()=>{visible.delete(key);render();save();});
  item.append(label,track,amount,remove);chart.append(item);
 }
 $('charts').append(chart);
}
function renderGrowth(selected,filtered,start,end){
 const width=900,height=340,right=18,top=0,bottom=38,plotH=height-top-bottom;
 const colors=Array.from({length:8},(_,index)=>`var(--growth-series-${index+1})`);
 const series=selected.map((key,index)=>{let amount=100,started=false;const points=[];for(const row of filtered){const value=row[key];if(typeof value!=='number'||!Number.isFinite(value)){if(started)points.push(null);started=false;continue;}if(!started){amount=100;started=true;}amount*=1+value/100;points.push({year:Number(row.title),amount});}return {key,name:names[key]||key.replaceAll('_',' '),points,color:colors[index%colors.length]};});
 const all=series.flatMap(item=>item.points.filter(Boolean).map(point=>point.amount));
 if(!all.length){$('message').textContent='No complete data is available for the selected period.';return;}
 const max=Math.max(100,...all),min=Math.min(0,...all),range=max-min||1;

 const card=document.createElement('article');card.className='growth-chart';card.setAttribute('aria-label',`Growth of $100 from ${start} to ${end}`);
 const years=end-start+1,overview=document.createElement('section');overview.className='growth-overview';overview.innerHTML=`<h2>Growth of <span class="growth-overview-value">$100</span> over <span class="growth-overview-value">${years} yrs</span> for <span class="growth-overview-value">${selected.length}</span> investment area options</h2>`;
 const legend=document.createElement('div');legend.className='growth-legend';for(const item of series){const entry=document.createElement('span');entry.innerHTML=`<i style="background:${item.color}"></i>${item.name}`;legend.append(entry);}
 const svg=el('svg',{viewBox:`0 0 ${width} ${height}`,role:'img','aria-label':`Hypothetical growth of $100 for selected metrics from ${start} to ${end}`});
 const defs=el('defs'),arrow=el('marker',{id:'growth-callout-arrow',viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:6,markerHeight:6,orient:'auto',markerUnits:'userSpaceOnUse'});arrow.append(el('path',{d:'M0 0L8 4L0 8Z',fill:'context-stroke'}));defs.append(arrow);svg.append(defs);
 card.append(svg,legend);$('charts').append(overview,card);
 const left=0,plotW=width-left-right;
 legend.style.marginLeft=`${left/width*100}%`;
 const x=year=>left+(year-start)/(end-start||1)*plotW, y=amount=>top+(max-amount)/range*plotH;
 for(let decade=Math.ceil(start/10)*10;decade<=end;decade+=10){svg.append(el('line',{x1:x(decade),y1:top,x2:x(decade),y2:y(100),stroke:'var(--chart-grid)','stroke-width':1,'stroke-dasharray':'2 4'}));}
 for(const amount of [...new Set([max,100])]){const pos=y(amount);const line=el('line',{x1:left,y1:pos,x2:width-right,y2:pos,stroke:amount===100?'var(--chart-axis)':'var(--chart-grid)','stroke-width':amount===100?1.2:1});svg.append(line);}
 const tickCount=Math.min(6,end-start+1),tickStep=(end-start)/Math.max(1,tickCount-1);for(let i=0;i<tickCount;i++){const year=Math.round(start+i*tickStep),label=el('text',{x:x(year),y:height-bottom+12,'text-anchor':i===0?'start':i===tickCount-1?'end':'middle',class:'axis-label'});label.textContent=year;svg.append(label);}
 for(const item of series){const segments=[];let segment=[];for(const point of item.points){if(point)segment.push(point);else if(segment.length){segments.push(segment);segment=[];}}if(segment.length)segments.push(segment);for(const segment of segments){const d=segment.map((point,index)=>`${index?'L':'M'}${x(point.year)},${y(point.amount)}`).join(' ');svg.append(el('path',{d,fill:'none',stroke:item.color,'stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'}));for(const point of segment){const circle=el('circle',{cx:x(point.year),cy:y(point.amount),r:3,fill:item.color,tabindex:'0','aria-label':`${item.name}, ${point.year}: $${format(point.amount)}`});bindTooltip(circle,`${item.name} · ${point.year}: $${format(point.amount)}`,'positive');svg.append(circle);}}}
 const initialX=x(start),initialY=y(100),calloutX=left+1,calloutY=Math.max(42,initialY-58),pointerStartX=calloutX+6;svg.append(el('path',{d:`M${pointerStartX},${calloutY+27} L${initialX},${initialY}`,fill:'none',stroke:'var(--header-text)','stroke-width':1.2,'stroke-linecap':'round','marker-end':'url(#growth-callout-arrow)'}));const initialLabel=el('text',{x:calloutX,y:calloutY,'text-anchor':'start',class:'axis-label',fill:'var(--header-text)'}),initialAmount=el('tspan',{x:calloutX,dy:0}),initialCaption=el('tspan',{x:calloutX,dy:14});initialAmount.textContent='$100';initialCaption.textContent='initial investment';initialLabel.append(initialAmount,initialCaption);initialLabel.setAttribute('style','fill:var(--header-text);font-size:11px;font-weight:400');svg.append(initialLabel);
 const leader=series.map(item=>({item,point:[...item.points].reverse().find(point=>point&&point.year===end)})).filter(entry=>entry.point).sort((a,b)=>b.point.amount-a.point.amount)[0];if(leader){const targetX=x(leader.point.year),targetY=y(leader.point.amount),labelX=width-right-62,labelY=14,lineStartX=labelX+5,lineStartY=labelY+8,dx=targetX-lineStartX,dy=targetY-lineStartY,length=Math.hypot(dx,dy)||1,lineEndX=targetX-dx/length*18,lineEndY=targetY-dy/length*18-4;svg.append(el('path',{d:`M${lineStartX},${lineStartY} L${lineEndX},${lineEndY}`,fill:'none',stroke:'var(--chart-positive)','stroke-width':1.4,'stroke-linecap':'round','marker-end':'url(#growth-callout-arrow)'}));const maxLabel=el('text',{x:labelX,y:labelY,'text-anchor':'end',class:'axis-label'}),amountLine=el('tspan',{x:labelX,dy:0}),captionLine=el('tspan',{x:labelX,dy:14});amountLine.textContent=`$${Math.round(leader.point.amount).toLocaleString('en-US')}`;captionLine.textContent='leading return';maxLabel.append(amountLine,captionLine);maxLabel.setAttribute('style','fill:var(--chart-positive);font-size:11px;font-weight:400');svg.append(maxLabel);}
 const summary=document.createElement('section');summary.className='growth-summary';const tableWrap=document.createElement('div');tableWrap.className='growth-table-wrap';const table=document.createElement('table');table.className='growth-table';table.innerHTML='<thead><tr><th scope="col">Metric</th><th scope="col"><span>Initial</span><span>investment</span></th><th scope="col"><span>Final</span><span>value</span></th><th scope="col"><span>Avg.</span><span>return</span></th></tr></thead>';
 const body=document.createElement('tbody');for(const item of series){const firstIndex=item.points.findIndex(Boolean),firstPoint=firstIndex<0?null:item.points[firstIndex],endPoint=[...item.points].reverse().find(point=>point&&point.year===end),actualStart=firstPoint?.year??null,complete=actualStart!==null&&item.points.slice(firstIndex).every(Boolean)&&endPoint?.year===end,annualized=complete&&endPoint.amount>0?Math.pow(endPoint.amount/100,1/(end-actualStart+1))-1:null;const row=document.createElement('tr');const values=[[item.name,item.name],['$100','$100 initial investment'],[endPoint?`$${Math.round(endPoint.amount).toLocaleString('en-US')}`:'—',endPoint?`Value at end: $${endPoint.amount}, ${actualStart}–${end}`:'No value at end'],[annualized===null?'—':`${Math.round(annualized*100)}%`,annualized===null?'Annualized return unavailable':`Annualized return: ${annualized*100}%`]];for(const [value,full] of values){const cell=document.createElement('td');cell.textContent=value;cell.title=full;row.append(cell);}body.append(row);}table.append(body);tableWrap.append(table);summary.append(tableWrap);$('charts').append(summary);
}
function renderHeatmap(selected,start,end){
 const section=document.createElement('section');section.className='heatmap-section';
 const heading=document.createElement('h3');heading.textContent=`Annual percentage heatmap · ${start}–${end}`;section.append(heading);
 const legend=document.createElement('div');legend.className='heatmap-legend';
 for(const [label,color] of [['−50% or less','var(--heatmap-negative)'],['0%','var(--heatmap-neutral)'],['+50% or more','var(--heatmap-positive)']]){const item=document.createElement('span'),swatch=document.createElement('i');swatch.style.background=color;item.append(swatch,document.createTextNode(label));legend.append(item);}
 const missing=document.createElement('span');missing.innerHTML='<i class="heatmap-missing"></i>Missing';legend.append(missing);section.append(legend);
 const wrap=document.createElement('div');wrap.className='heatmap-scroll';wrap.tabIndex=0;wrap.setAttribute('aria-label','Annual percentage heatmap, scroll horizontally for more years');
 const table=document.createElement('table');table.className='heatmap-table';table.setAttribute('aria-label',heading.textContent);const thead=document.createElement('thead'),header=document.createElement('tr'),corner=document.createElement('th');corner.textContent='Measure';corner.scope='col';header.append(corner);
 for(let year=start;year<=end;year++){const th=document.createElement('th');th.scope='col';th.textContent=year;header.append(th);}thead.append(header);table.append(thead);
 const byYear=new Map(rows.map(row=>[Number(row.title),row])),body=document.createElement('tbody');
 for(const key of selected){const tr=document.createElement('tr'),label=document.createElement('th');label.scope='row';label.textContent=names[key]||key.replaceAll('_',' ');tr.append(label);
  for(let year=start;year<=end;year++){const value=byYear.get(year)?.[key],valid=typeof value==='number'&&Number.isFinite(value),td=document.createElement('td'),cell=document.createElement('button');cell.type='button';cell.className='heatmap-cell';
   const text=`${label.textContent} · ${year}: ${valid?`${value>0?'+':''}${format(value)}%`:'No data'}`;cell.setAttribute('aria-label',text);
   if(valid){const strength=Math.min(Math.abs(value)/50,1)*100,target=value<0?'var(--heatmap-negative)':'var(--heatmap-positive)';cell.style.backgroundColor=`color-mix(in srgb, ${target} ${strength}%, var(--heatmap-neutral))`;if(value===0){cell.textContent='0';cell.style.color='var(--heatmap-zero-text)';}}
   else{cell.classList.add('heatmap-missing');cell.textContent='—';}
   bindTooltip(cell,text,valid&&value!==0?(value<0?'negative':'positive'):'');cell.addEventListener('click',()=>{const box=cell.getBoundingClientRect();showTooltip(cell,text,box.left,box.top,valid&&value!==0?(value<0?'negative':'positive'):'');});td.append(cell);tr.append(td);
  }body.append(tr);
 }table.append(body);wrap.append(table);wrap.addEventListener('scroll',hideTooltip);section.append(wrap);$('charts').append(section);
}
function render(){
 hideTooltip();
 updateSelectAll();
 updateUrl();
 const view=$('chart-view').value,comparison=view==='comparison',growth=view==='growth',heatmap=view==='heatmap';
 document.querySelectorAll('.timeline-control').forEach(node=>node.hidden=comparison||((growth||heatmap)&&!node.classList.contains('growth-control')));
 document.querySelectorAll('.comparison-control').forEach(node=>node.hidden=!comparison);
 $('chart-columns-label').hidden=comparison||growth||heatmap;
 document.querySelectorAll('[data-report-view]').forEach(link=>{if(link.dataset.reportView===view)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
 $('charts').classList.toggle('heatmap-mode',heatmap);
 $('charts').classList.toggle('comparison-mode',comparison);
 $('charts').classList.toggle('growth-mode',growth);
 $('charts').style.setProperty('--chart-columns',$('chart-columns').value);
 $('columns').replaceChildren(); for(const [group,members] of groupMetrics(keys)){$('columns').append(createGroupHeading(group,members,visible,(groupMembers,checked)=>{groupMembers.forEach(key=>checked?visible.add(key):visible.delete(key));render();save();}));for(const key of members){const label=document.createElement('label'),box=document.createElement('input'); box.type='checkbox';box.checked=visible.has(key);box.addEventListener('change',()=>{box.checked?visible.add(key):visible.delete(key);render();save();});label.append(box,document.createTextNode(names[key]||key.replaceAll('_',' ')));$('columns').append(label);}}
 const start=Number($('from-year').value),end=Number($('to-year').value); $('charts').replaceChildren();
 $('message').textContent='';
 const selected=keys.filter(k=>visible.has(k)), filtered=rows.filter(r=>Number(r.title)>=start&&Number(r.title)<=end);
 updateReportHeading(view,selected.length,start,end,Number($('comparison-year').value));
 if(!selected.length){$('message').textContent='Select at least one metric to display charts.';return;}
 if(comparison){renderComparison(selected);return;}
 if(start>end){$('message').textContent='Choose a starting year no later than the ending year.';return;}
 if(growth){renderGrowth(selected,filtered,start,end);return;}
 if(heatmap){renderHeatmap(selected,start,end);return;}
 const all=filtered.flatMap(r=>selected.map(k=>r[k]).filter(v=>typeof v==='number'&&Number.isFinite(v)));
 const bounds=values=>{let min=Math.min(0,...values),max=Math.max(0,...values);if(min===max){min=-1;max=1;}return [min,max];};
 const shared=bounds(all);
 for(const key of selected){
  const values=filtered.map(r=>r[key]).filter(v=>typeof v==='number'&&Number.isFinite(v));
  const card=document.createElement('article');card.className='chart-card';const heading=document.createElement('h3');heading.append(document.createTextNode(names[key]||key.replaceAll('_',' ')));const range=document.createElement('span');range.className='chart-range';range.textContent=`${start}–${end}`;heading.append(range);card.append(heading);
  if(!values.length){const p=document.createElement('p');p.className='chart-empty';p.textContent='No data for this period.';card.append(p);$('charts').append(card);continue;}
  const [min,max]=$('scale').value==='shared'?shared:bounds(values), width=900,height=180,left=65,right=12,top=15,bottom=27,plotW=width-left-right,plotH=height-top-bottom;
  const transform = $('spacing').value === 'log' ? v => Math.sign(v) * Math.log1p(Math.abs(v)) : v => v;
  const scaledMin=transform(min), scaledMax=transform(max);
  const y=v=>top+(scaledMax-transform(v))/(scaledMax-scaledMin)*plotH, zero=y(0);
  const svg=el('svg',{viewBox:`0 0 ${width} ${height}`,role:'img','aria-label':`${names[key]||key}: annual figures from ${start} to ${end}`});
  for(const [val,pos] of [[max,top],[0,zero],[min,top+plotH]]) {if(val===0&&(zero===top||zero===top+plotH))continue;const line=el('line',{x1:left,y1:pos,x2:width-right,y2:pos,stroke:'var(--chart-axis)','stroke-width':1.2});svg.append(line);const t=el('text',{x:left-8,y:Math.max(10,Math.min(height-bottom+4,pos+4)),'text-anchor':'end',class:'axis-label'});t.textContent=`${format(val)}%`;svg.append(t);}
  const span=end-start+1,step=plotW/span, barWidth=Math.max(1,step*.72);
  for(const row of filtered){const value=row[key];if(typeof value!=='number'||!Number.isFinite(value))continue;const x=left+(Number(row.title)-start)*step+(step-barWidth)/2, pos=y(value), tooltipText=`${row.title}: ${format(value)}%`;const rect=el('rect',{x,y:Math.min(pos,zero),width:barWidth,height:Math.max(1,Math.abs(pos-zero)),fill:value<0?'var(--chart-negative)':'var(--chart-positive)',tabindex:'0','aria-label':tooltipText});bindTooltip(rect,tooltipText,value<0?'negative':'positive');svg.append(rect);}
  const tickCount=Math.min(6,span), tickStep=(span-1)/Math.max(1,tickCount-1);for(let i=0;i<tickCount;i++){const year=Math.round(start+i*tickStep),x=left+(year-start)*step;const t=el('text',{x,y:height-5,'text-anchor':i===0?'start':i===tickCount-1?'end':'middle',class:'axis-label'});t.textContent=year;svg.append(t);}
  card.append(svg);$('charts').append(card);
 }
}
$('select-all').addEventListener('change',event=>{visible=event.target.checked?new Set(keys):new Set();render();save();});for(const id of ['chart-view','comparison-year','from-year','to-year','scale','spacing','chart-columns'])$(id).addEventListener('change',render);
(async()=>{try{const response=await fetch('../../../data/yearly-data.json',{cache:'no-store'});if(!response.ok)throw Error('Could not load yearly data.');const data=await response.json();if(!Array.isArray(data))throw Error('Invalid data format.');rows=data.filter(r=>r&&/^\d{4}$/.test(String(r.title))).sort((a,b)=>Number(a.title)-Number(b.title));if(!rows.length)throw Error('No yearly records found.');keys=[...new Set(rows.flatMap(r=>Object.keys(r).filter(k=>k!=='title')))];visible=new Set(keys);try{const saved=reportSettings.get('visibleColumns');if(Array.isArray(saved))visible=new Set(saved.filter(k=>keys.includes(k)));}catch{$('save-status').textContent='Could not load saved settings.';}
 const years=[...new Set(rows.map(r=>Number(r.title)))];for(const id of ['from-year','to-year','comparison-year'])for(const year of years){const opt=document.createElement('option');opt.value=year;opt.textContent=year;$(id).append(opt);}const initialView=new URLSearchParams(location.search).get('view')||'timeline',defaultFrom=reportDefaults[initialView]?.from;$('from-year').value=defaultFrom&&years.includes(defaultFrom)?defaultFrom:years[0];$('to-year').value=years[years.length-1];$('comparison-year').value=years[years.length-1];applyUrlState();render();}catch(e){$('message').textContent=`Unable to load charts: ${e.message}`;}})();
