'use strict';
document.title='Key Economic Measures (1921-Present)';
document.querySelector('.report-heading h2').innerHTML='<span class="title-main">Key Economic Measures</span> <span class="title-period">(1921-Present)</span>';
setupThemeSettings();
setupChartInfo();
const names={s_and_p:'S&P 500',nasdaq:'Nasdaq',russell_2000:'Russ 2000',dow_jones:'Dow Jones',ft_wilshire_5000:'WSHIRE 5000',msci_eafe:'MSCI EAFE',us_10_year_treasury:'US 10-year',btc:'Bitcoin',Gold:'Gold',dxy:'DXY',us_reits:'US REITs',eth:'Ethereum',xrp:'XRP',copper:'Copper',silver:'Silver',wti_crude:'WTI Crude',henry_hub_gas:'Henry Hub Gas',us_energy_equities:'Energy Equities',us_technology:'Technology',us_healthcare:'Healthcare',us_financials:'Financials',us_materials:'Materials',us_communication_services:'Communication',us_consumer_discretionary:'Cons Dis',us_consumer_staples:'Cons Staples',us_utilities:'Utilities',us_industrials:'Industrials'};
function setupChartColumns(){const controls=document.querySelector('.chart-controls');if(!controls||document.getElementById('chart-columns'))return;const label=document.createElement('label');label.id='chart-columns-label';label.textContent='Charts per row ';const select=document.createElement('select');select.id='chart-columns';for(const value of [1,2,3,4]){const option=document.createElement('option');option.value=value;option.textContent=value;if(value===2)option.selected=true;select.append(option);}label.append(select);controls.append(label);}
const $=id=>document.getElementById(id), svgNS='http://www.w3.org/2000/svg';
setupChartColumns();
const shareButton=document.createElement('button');shareButton.type='button';shareButton.className='chart-share-button';shareButton.textContent='Copy link';shareButton.title='Copy a link to this chart view';
shareButton.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);shareButton.textContent='Copied!';setTimeout(()=>shareButton.textContent='Copy link',1800);}catch{shareButton.textContent='Copy from address bar';setTimeout(()=>shareButton.textContent='Copy link',2500);}});
document.querySelector('.chart-controls').append(shareButton);
const scaleNote=document.createElement('p');scaleNote.className='chart-scale-note';document.querySelector('.chart-controls').after(scaleNote);
let rows=[], keys=[], visible=new Set(), timer;
const format=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
const tooltip=document.createElement('div');tooltip.className='chart-tooltip';tooltip.hidden=true;document.body.append(tooltip);
function showTooltip(rect,text,x,y,tone){tooltip.textContent=text;tooltip.className=`chart-tooltip ${tone}`;tooltip.hidden=false;const box=tooltip.getBoundingClientRect();tooltip.style.left=`${Math.max(8,Math.min(window.innerWidth-box.width-8,x+12))}px`;tooltip.style.top=`${Math.max(8,y-box.height-10)}px`;}
function hideTooltip(){tooltip.hidden=true;}
function bindTooltip(rect,text,tone){rect.addEventListener('pointerenter',event=>showTooltip(rect,text,event.clientX,event.clientY,tone));rect.addEventListener('pointermove',event=>showTooltip(rect,text,event.clientX,event.clientY,tone));rect.addEventListener('pointerleave',hideTooltip);rect.addEventListener('focus',()=>{const box=rect.getBoundingClientRect();showTooltip(rect,text,box.left+box.width/2,box.top,tone);});rect.addEventListener('blur',hideTooltip);}
const urlFields={view:'chart-view',year:'comparison-year',from:'from-year',to:'to-year',scale:'scale',spacing:'spacing',columns:'chart-columns'};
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
function save(){clearTimeout(timer); $('save-status').textContent='Saving…'; timer=setTimeout(async()=>{try{const r=await fetch('settings.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visibleColumns:keys.filter(k=>visible.has(k))})}); if(!r.ok) throw Error(); $('save-status').textContent='Column selection saved.';}catch{$('save-status').textContent='Could not save column selection.';}},250);}
function renderComparison(selected){
 const year=Number($('comparison-year').value), row=rows.find(r=>Number(r.title)===year);
 if(!row){$('message').textContent='No data for this year.';return;}
 const entries=selected.map(key=>({key,name:names[key]||key.replaceAll('_',' '),value:row[key]}));
 entries.sort((a,b)=>{const av=typeof a.value==='number'&&Number.isFinite(a.value),bv=typeof b.value==='number'&&Number.isFinite(b.value);return av&&bv?b.value-a.value:av?-1:bv?1:a.name.localeCompare(b.name);});
 const extent=Math.max(1,...entries.map(e=>typeof e.value==='number'&&Number.isFinite(e.value)?Math.abs(e.value):0));
 const chart=document.createElement('div');chart.className='comparison-chart';chart.setAttribute('aria-label',`Selected measures in ${year}, sorted from highest to lowest`);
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
function render(){
 hideTooltip();
 updateSelectAll();
 updateUrl();
 const comparison=$('chart-view').value==='comparison';
 scaleNote.textContent=comparison?'Annual percentage comparison uses one shared linear scale.':$('scale').value==='shared'?'Shared scale: every timeline chart uses the same vertical range.':'Individual scales: each timeline chart uses its own vertical range.';
 document.querySelectorAll('.timeline-control').forEach(node=>node.hidden=comparison);
 document.querySelectorAll('.comparison-control').forEach(node=>node.hidden=!comparison);
 $('chart-columns-label').hidden=comparison;
 $('charts').classList.toggle('comparison-mode',comparison);
 $('charts').style.setProperty('--chart-columns',$('chart-columns').value);
 $('columns').replaceChildren(); for(const [group,members] of groupMetrics(keys)){$('columns').append(createGroupHeading(group,members,visible,(groupMembers,checked)=>{groupMembers.forEach(key=>checked?visible.add(key):visible.delete(key));render();save();}));for(const key of members){const label=document.createElement('label'),box=document.createElement('input'); box.type='checkbox';box.checked=visible.has(key);box.addEventListener('change',()=>{box.checked?visible.add(key):visible.delete(key);render();save();});label.append(box,document.createTextNode(names[key]||key.replaceAll('_',' ')));$('columns').append(label);}}
 const start=Number($('from-year').value),end=Number($('to-year').value); $('charts').replaceChildren();
 $('message').textContent='';
 const selected=keys.filter(k=>visible.has(k)), filtered=rows.filter(r=>Number(r.title)>=start&&Number(r.title)<=end);
 if(!selected.length){$('message').textContent='Select at least one metric to display charts.';return;}
 if(comparison){renderComparison(selected);return;}
 if(start>end){$('message').textContent='Choose a starting year no later than the ending year.';return;}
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
  for(const [val,pos] of [[max,top],[0,zero],[min,top+plotH]]) {if(val===0&&(zero===top||zero===top+plotH))continue;const line=el('line',{x1:left,y1:pos,x2:width-right,y2:pos,stroke:'#647b8d','stroke-width':1.2});svg.append(line);const t=el('text',{x:left-8,y:Math.max(10,Math.min(height-bottom+4,pos+4)),'text-anchor':'end',class:'axis-label'});t.textContent=`${format(val)}%`;svg.append(t);}
  const span=end-start+1,step=plotW/span, barWidth=Math.max(1,step*.72);
  for(const row of filtered){const value=row[key];if(typeof value!=='number'||!Number.isFinite(value))continue;const x=left+(Number(row.title)-start)*step+(step-barWidth)/2, pos=y(value), tooltipText=`${row.title}: ${format(value)}%`;const rect=el('rect',{x,y:Math.min(pos,zero),width:barWidth,height:Math.max(1,Math.abs(pos-zero)),fill:value<0?'#c66068':'#27946f',tabindex:'0','aria-label':tooltipText});bindTooltip(rect,tooltipText,value<0?'negative':'positive');svg.append(rect);}
  const tickCount=Math.min(6,span), tickStep=(span-1)/Math.max(1,tickCount-1);for(let i=0;i<tickCount;i++){const year=Math.round(start+i*tickStep),x=left+(year-start)*step;const t=el('text',{x,y:height-5,'text-anchor':i===0?'start':i===tickCount-1?'end':'middle',class:'axis-label'});t.textContent=year;svg.append(t);}
  card.append(svg);$('charts').append(card);
 }
}
$('select-all').addEventListener('change',event=>{visible=event.target.checked?new Set(keys):new Set();render();save();});for(const id of ['chart-view','comparison-year','from-year','to-year','scale','spacing','chart-columns'])$(id).addEventListener('change',render);
(async()=>{try{const response=await fetch('yearly-data.json',{cache:'no-store'});if(!response.ok)throw Error('Could not load yearly data.');const data=await response.json();if(!Array.isArray(data))throw Error('Invalid data format.');rows=data.filter(r=>r&&/^\d{4}$/.test(String(r.title))).sort((a,b)=>Number(a.title)-Number(b.title));if(!rows.length)throw Error('No yearly records found.');keys=[...new Set(rows.flatMap(r=>Object.keys(r).filter(k=>k!=='title')))];visible=new Set(keys);try{const r=await fetch('settings.php',{cache:'no-store'});if(r.ok){const settings=await r.json();if(Array.isArray(settings.visibleColumns))visible=new Set(settings.visibleColumns.filter(k=>keys.includes(k)));}}catch{$('save-status').textContent='Could not load saved settings.';}
 const years=[...new Set(rows.map(r=>Number(r.title)))];for(const id of ['from-year','to-year','comparison-year'])for(const year of years){const opt=document.createElement('option');opt.value=year;opt.textContent=year;$(id).append(opt);}$('from-year').value=years[0];$('to-year').value=years[years.length-1];$('comparison-year').value=years[years.length-1];applyUrlState();render();}catch(e){$('message').textContent=`Unable to load charts: ${e.message}`;}})();
