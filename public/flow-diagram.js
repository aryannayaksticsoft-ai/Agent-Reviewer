const NS='http://www.w3.org/2000/svg',LANES=['User','Agent (instructions)','Knowledge & memory','Tools, flows & workflows','Topics & skills'];
const sv=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
const laneOf=c=>{c=String(c||'').toLowerCase();if(/flow|tool|hook|connected|mcp|api/.test(c))return 3;if(/user/.test(c))return 0;if(/know|memory/.test(c))return 2;if(/topic|skill/.test(c))return 4;if(/instruction|agent|model/.test(c))return 1;return 3};
const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
const wrap=(s,n,m)=>{const L=[];let c='';String(s||'').split(/\s+/).forEach(x=>{if(c&&(c+' '+x).length>n){L.push(c);c=x}else c=(c+' '+x).trim()});if(c)L.push(c);if(L.length>m){L.length=m;L[m-1]=cut(L[m-1],n-1)+'…'}return L};
const flowSteps=F=>{const o=[{component:'user',action:F[0].trigger||'User sends a message',outputs:F[0].inputs||''}];F.forEach(f=>{const p=o[o.length-1];if(laneOf(p.component)===0&&laneOf(f.component)>=2)o.push({component:'instruction',syn:1,action:'Agent reads the message and decides to use: '+(f.component||'a component'),inputs:p.outputs||'',outputs:f.inputs||''});o.push(f)});o.push({component:'user',end:1,action:'User receives the final reply',inputs:o[o.length-1].outputs||''});let k=0;o.forEach((f,i)=>f.num=i===0?'START':f.end?'END':f.syn?'AGENT':++k+'. '+String(f.component||'').toUpperCase());return o};
function diagram(F0){
 const F=flowSteps(F0),LW=190,TOP=46,RH=104,NH=70,NW=164,n=F.length,H=TOP+n*RH+6,W=LW*5;
 const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Execution flow diagram'});svg.style.minWidth='820px';svg.style.width='100%';svg.style.fontFamily="'Public Sans',system-ui,sans-serif";
 svg.append(sv('rect',{width:W,height:H,fill:'var(--card)'}));
 const d=sv('defs'),m=sv('marker',{id:'ah',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'});m.append(sv('path',{d:'M0 0L10 5L0 10z',fill:'var(--mute)'}));d.append(m);svg.append(d);
 LANES.forEach((t,i)=>{svg.append(sv('rect',{x:i*LW,y:0,width:LW,height:H,fill:'var(--soft)',opacity:i%2?.35:.75}),sv('text',{x:i*LW+LW/2,y:27,'text-anchor':'middle','font-size':12,'font-weight':700,fill:`var(--c${i})`},t))});
 const P=F.map((f,i)=>{const l=laneOf(f.component);return{f,l,cx:l*LW+LW/2,y:TOP+i*RH+12}});
 for(let i=0;i<n-1;i++){const a=P[i],b=P[i+1],x1=a.cx,y1=a.y+NH,x2=b.cx,y2=b.y,ym=y1+(y2-y1)/2,same=x1===x2;
  const e=sv('path',{d:same?`M${x1} ${y1}L${x2} ${y2}`:`M${x1} ${y1}L${x1} ${ym}L${x2} ${ym}L${x2} ${y2}`,fill:'none',stroke:'var(--mute)','stroke-width':1.6,'marker-end':'url(#ah)'});
  const call=a.l<=1&&b.l>=2,back=a.l>=2&&b.l<=1;if(back)e.setAttribute('stroke-dasharray','5 4');svg.append(e);
  const txt=cut(call?b.f.inputs:back?a.f.outputs:(a.f.outputs||b.f.inputs),32);
  if(txt){const t=sv('text',{x:same?x1+8:(x1+x2)/2,y:same?ym+3:ym-5,'text-anchor':same?'start':'middle','font-size':10.5,fill:'var(--mute)'},(call?'call: ':back?'returns: ':'')+txt);t.style.paintOrder='stroke';t.style.stroke='var(--card)';t.style.strokeWidth='4px';svg.append(t)}}
 P.forEach((p,i)=>{const g=sv('g'),x=p.cx-NW/2;
  g.append(sv('title',{},`${p.f.num}: ${p.f.component}\nStarts when: ${p.f.trigger||''}\n${p.f.action||''}\nIn: ${p.f.inputs||''}\nOut: ${p.f.outputs||''}`),
   sv('rect',{x,y:p.y,width:NW,height:NH,rx:8,fill:'var(--card)',stroke:`var(--c${p.l})`,'stroke-width':2}),
   sv('text',{x:x+9,y:p.y+17,'font-size':10.5,'font-weight':700,fill:`var(--c${p.l})`},p.f.num));
  wrap(p.f.action,24,3).forEach((l,j)=>g.append(sv('text',{x:x+9,y:p.y+34+j*14,'font-size':11.5,fill:'var(--ink)'},l)));svg.append(g)});
 return svg}
const mm=s=>String(s||'').replace(/["\n\r\[\]{}|]/g,' ').trim().slice(0,70);
function mermaid(F0){const F=flowSteps(F0);let s='flowchart TD\n';F.forEach((f,i)=>{s+=`  S${i}["${f.syn?'':mm(f.num)+' '}${mm(f.action)}"]\n`;if(i){const a=F[i-1];s+=`  S${i-1} -->|"${mm(a.outputs||f.inputs)}"| S${i}\n`}});return s}
function saveSvg(svg){const cs=getComputedStyle(document.documentElement);const x=new XMLSerializer().serializeToString(svg).replace(/var\(--([\w-]+)\)/g,(m,k)=>cs.getPropertyValue('--'+k).trim()||'#888');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([x],{type:'image/svg+xml'}));a.download='execution-flow.svg';a.click();URL.revokeObjectURL(a.href)}