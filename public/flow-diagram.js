const NS='http://www.w3.org/2000/svg',LANES=['User','Agent (instructions)','Knowledge & memory','Tools, flows & workflows','Topics & skills'];
const sv=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
const laneOf=c=>{c=String(c||'').toLowerCase();if(/flow|tool|hook|connected|mcp|api/.test(c))return 3;if(/user/.test(c))return 0;if(/know|memory/.test(c))return 2;if(/topic|skill/.test(c))return 4;if(/instruction|agent|model/.test(c))return 1;return 3};
const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
const wrap=(s,n,m)=>{const L=[];let c='';String(s||'').split(/\s+/).forEach(x=>{if(c&&(c+' '+x).length>n){L.push(c);c=x}else c=(c+' '+x).trim()});if(c)L.push(c);if(L.length>m){L.length=m;L[m-1]=cut(L[m-1],n-1)+'…'}return L};
const sid=(f,i)=>String(f.step!=null&&f.step!==''?f.step:i+1);
function graph(F){
 const N=[{id:'start',component:'user',action:F[0].trigger||'User sends a message',outputs:F[0].inputs||'',num:'START'}];
 if(laneOf(F[0].component)>=2)N.push({id:'agent0',component:'instruction',syn:1,action:'Agent reads the message and decides to use: '+(F[0].component||'a component'),inputs:N[0].outputs,outputs:F[0].inputs||'',num:'AGENT'});
 F.forEach((f,i)=>N.push({...f,id:sid(f,i),num:sid(f,i)+'. '+String(f.component||'').toUpperCase()}));
 N.push({id:'end',component:'user',end:1,action:'User receives the final reply',num:'END'});
 const by={};N.forEach((n,i)=>{n.row=i;by[n.id]=n});
 const E=[],add=(a,b,when)=>{if(a&&b&&!E.some(e=>e.a===a&&e.b===b))E.push({a,b,when:when||''})};
 add(N[0],N[1]);if(N[1].syn)add(N[1],by[sid(F[0],0)]);
 F.forEach((f,i)=>{const a=by[sid(f,i)];let nx=f.next;
  if(!Array.isArray(nx)||!nx.length)nx=!Array.isArray(nx)&&i<F.length-1?[{to:sid(F[i+1],i+1)}]:[{to:'end'}];
  if(nx.length>1)a.decision=1;
  nx.forEach(x=>{if(x==null)return;if(typeof x!=='object')x={to:x};const t=String(x.to==null?'end':x.to).trim().toLowerCase();add(a,t==='end'||t==='0'?by.end:by[t],x.when)})});
 return{N,E}}
function diagram(F0){
 const{N,E}=graph(F0),LW=190,TOP=46,RH=104,NH=70,NW=164,n=N.length,H=TOP+n*RH+6;
 N.forEach((p,i)=>{p.l=laneOf(p.component);p.cx=p.l*LW+LW/2;p.y=TOP+i*RH+12;p.stubs=0});
 const stub=e=>e.b.row-e.a.row!==1,M=E.some(e=>stub(e)&&e.a.l===4)?200:0,W=LW*5+M;
 const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Execution flow diagram'});svg.style.minWidth=(820+M*.5)+'px';svg.style.width='100%';svg.style.fontFamily="'Public Sans',system-ui,sans-serif";
 svg.append(sv('rect',{width:W,height:H,fill:'var(--card)'}));
 const d=sv('defs');[['ah','var(--mute)'],['ah2','var(--c2)']].forEach(([id,c])=>{const m=sv('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'});m.append(sv('path',{d:'M0 0L10 5L0 10z',fill:c}));d.append(m)});svg.append(d);
 LANES.forEach((t,i)=>svg.append(sv('rect',{x:i*LW,y:0,width:LW,height:H,fill:'var(--soft)',opacity:i%2?.35:.75}),sv('text',{x:i*LW+LW/2,y:27,'text-anchor':'middle','font-size':12,'font-weight':700,fill:`var(--c${i})`},t)));
 const halo=t=>{t.style.paintOrder='stroke';t.style.stroke='var(--card)';t.style.strokeWidth='4px';return t};
 E.forEach(e=>{const a=e.a,b=e.b,cond=!!e.when,col=cond?'var(--c2)':'var(--mute)',mk=`url(#${cond?'ah2':'ah'})`;
  if(!stub(e)){const x1=a.cx,y1=a.y+NH,x2=b.cx,y2=b.y,ym=y1+(y2-y1)/2,same=x1===x2,back=a.l>=2&&b.l<=1,call=a.l<=1&&b.l>=2;
   const p=sv('path',{d:same?`M${x1} ${y1}L${x2} ${y2}`:`M${x1} ${y1}L${x1} ${ym}L${x2} ${ym}L${x2} ${y2}`,fill:'none',stroke:col,'stroke-width':1.6,'marker-end':mk});if(back&&!cond)p.setAttribute('stroke-dasharray','5 4');svg.append(p);
   let t=cond?'◆ '+cut(e.when,34):cut(call?b.inputs:back?a.outputs:(a.outputs||b.inputs),32);if(!cond&&t)t=(call?'call: ':back?'returns: ':'')+t;
   if(t)svg.append(halo(sv('text',{x:same?x1+8:(x1+x2)/2,y:same?ym+3:ym-5,'text-anchor':same?'start':'middle','font-size':10.5,'font-weight':cond?700:400,fill:cond?'var(--c2)':'var(--mute)'},t)))}
  else{const x=a.cx+NW/2,y=a.y+22+a.stubs++*18,self=a===b,dest=b.end?'END':self?'repeat this step':'step '+b.id;
   svg.append(sv('path',{d:`M${x} ${y}L${x+22} ${y}`,fill:'none',stroke:col,'stroke-width':1.6,'marker-end':mk}));
   svg.append(sv('text',{x:x+27,y:y+4,'font-size':10.5,'font-weight':cond?700:400,fill:cond?'var(--c2)':'var(--mute)'},(self?'↺ ':'→ ')+dest+(cond?': '+cut(e.when,30):'')))}});
 N.forEach(p=>{const g=sv('g'),x=p.cx-NW/2,dx=p.decision?14:9;
  g.append(sv('title',{},`${p.num}${p.decision?' (decision)':''}\nStarts when: ${p.trigger||''}\n${p.action||''}\nIn: ${p.inputs||''}\nOut: ${p.outputs||''}`),
   sv('rect',{x,y:p.y,width:NW,height:NH,rx:p.decision?20:8,fill:'var(--card)',stroke:`var(--c${p.l})`,'stroke-width':2}),
   sv('text',{x:x+dx,y:p.y+17,'font-size':10.5,'font-weight':700,fill:`var(--c${p.l})`},p.num+(p.decision?'  ◆ decision':'')));
  wrap(p.action,p.decision?22:24,3).forEach((l,j)=>g.append(sv('text',{x:x+dx,y:p.y+34+j*14,'font-size':11.5,fill:'var(--ink)'},l)));svg.append(g)});
 return svg}
const mm=s=>String(s||'').replace(/["\n\r\[\]{}|]/g,' ').trim().slice(0,70);
function mermaid(F0){const{N,E}=graph(F0);let s='flowchart TD\n';N.forEach((f,i)=>{const t=`${f.syn?'':mm(f.num)+' '}${mm(f.action)}`;s+=`  N${i}${f.decision?`{"${t}"}`:`["${t}"]`}\n`});E.forEach(e=>{const t=e.when||e.a.outputs;s+=`  N${e.a.row} -->${t?`|"${mm(t)}"|`:''} N${e.b.row}\n`});return s}
function saveSvg(svg){const cs=getComputedStyle(document.documentElement);const x=new XMLSerializer().serializeToString(svg).replace(/var\(--([\w-]+)\)/g,(m,k)=>cs.getPropertyValue('--'+k).trim()||'#888');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([x],{type:'image/svg+xml'}));a.download='execution-flow.svg';a.click();URL.revokeObjectURL(a.href)}