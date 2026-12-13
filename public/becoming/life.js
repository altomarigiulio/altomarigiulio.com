document.documentElement.classList.remove('no-js');
const stage = document.querySelector('.stage');
const route = document.querySelector('.journey');
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', {alpha:false});
const back = document.createElement('canvas');
const quote = document.querySelector('h1');
const verse = document.querySelector('#verse');
const hint = document.querySelector('.hint');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tau = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));
function ease(a,b,x){const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
function hash(i){const x=Math.sin(i*43.174+6.39)*98765.4321;return x-Math.floor(x)}
function dot(x,y,w,h,color,g=ctx){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x0,y0,x1,y1,color){ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}

// The scroll is measured in screens. The seed lives until BURST, the first
// star settles at FIRST, then every STEP of scroll lights the next one.
const BURST = 1.75, FIRST = 2.3, STEP = .34;
const index = {};
const nodes = [...document.querySelectorAll('.sky li')].map((li,i)=>{
 const d = li.dataset, button = document.createElement('button');
 button.type = 'button'; button.textContent = d.short;
 li.prepend(button);
 const node = {li,i,button,kind:d.kind,from:d.from,wide:[+d.x,+d.y],tall:[+d.px,+d.py],x:0,y:0,light:0,glow:0,
   start:i?FIRST+(i-1)*STEP:BURST+.15,end:i?FIRST+(i-1)*STEP+STEP*.8:FIRST};
 index[d.id] = node;
 button.addEventListener('click',()=>openStory(node));
 button.addEventListener('focus',()=>{if(node.light<.6)visit(node)});
 button.addEventListener('pointerenter',()=>hover=i);
 button.addEventListener('pointerleave',()=>hover=-1);
 return node;
});
nodes.forEach(node=>node.parent=index[node.from]||null);
const lastArrival=nodes[nodes.length-1].end;
const span=lastArrival+1.25;
route.style.height = 'calc('+(span+1)+' * 100vh)';
function visit(node){
 scrollTo({top:route.offsetTop+(node.end+.04)*stage.clientHeight,behavior:reduced.matches?'auto':'smooth'});
}

let frame=0,last=0,time=0,v=0,beat=0,spin=0,burstStart=null,b=0,veil=0,hover=-1,active=-2;
let width,height,portrait,water;

const story=document.querySelector('#star-story');
const copy=story.querySelector('.story-copy');
const originLabel=story.querySelector('.origin-label');
let selected=index.teacher,opener=null,closeup=0,zoomTarget=0;
// A trip walks the lines of the constellation from one star to the next.
let trip=null,goal=-1,look=null,wander=0;
let shimmerStart=-Infinity;
function kindleSky(){
 if(story.open||v<lastArrival-.01)return;
 const now=performance.now()/1000;
 if(now-shimmerStart>1.3){shimmerStart=now;schedule()}
}
addEventListener('wheel',event=>{if(event.deltaY>0&&!event.ctrlKey)kindleSky()},{passive:true});
let lastSkyTouch=0;
addEventListener('touchstart',event=>{lastSkyTouch=event.touches[0].clientY},{passive:true});
addEventListener('touchmove',event=>{
 const y=event.touches[0].clientY;
 if(!story.open)trip=null;
 if(lastSkyTouch-y>1)kindleSky();
 lastSkyTouch=y;
},{passive:true});
addEventListener('keydown',event=>{
 if(['ArrowDown','PageDown','End',' '].includes(event.key))kindleSky();
});
for(const node of nodes){
 node.button.setAttribute('aria-haspopup','dialog');
 node.button.setAttribute('aria-controls',story.id);
 node.button.setAttribute('aria-expanded','false');
}
function openStory(node){
 const entering=!story.open;
 if(entering)opener=node;
 selected.button.setAttribute('aria-expanded','false');
 selected=node;
 const entry=node.li.querySelector('.entry');
 copy.replaceChildren();
 for(const child of entry.children){
   copy.append(child.tagName==='TEMPLATE'?child.content.cloneNode(true):child.cloneNode(true));
 }
 const title=copy.querySelector('h2');
 title.id='story-title';title.tabIndex=-1;copy.scrollTop=0;
 originLabel.textContent=node.parent?.li.dataset.short||'';
 document.documentElement.classList.add('reading-star');
 if(entering)story.showModal();
 else{copy.style.animation='none';void copy.offsetWidth;copy.style.animation=''}
 if(!trip)look=base(node);
 title.focus({preventScroll:true});
 node.button.setAttribute('aria-expanded','true');
 if(entering)zoomTarget=1;
 positionSky();schedule();
}
story.addEventListener('close',()=>{
 zoomTarget=0;document.documentElement.classList.remove('reading-star');
 selected.button.setAttribute('aria-expanded','false');opener?.button.focus({preventScroll:true});schedule();
});
function zoomBy(delta){
 zoomTarget=Math.max(0,Math.min(2.4,zoomTarget+delta));
 if(zoomTarget<.28)story.close();
 schedule();
}
story.addEventListener('wheel',e=>{
 if(e.target.closest('.story-copy')&&!e.ctrlKey&&copy.scrollHeight>copy.clientHeight+1){
   if(e.deltaY>0&&copy.scrollTop+copy.clientHeight<copy.scrollHeight-1||e.deltaY<0&&copy.scrollTop>1)return;
 }
 e.preventDefault();
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);
 zoomBy(e.ctrlKey?-pixels*.014:pixels*.004);
},{passive:false});
let lastDistance=0,lastTouchY=null;
function touchDistance(t){return Math.hypot(t[1].clientX-t[0].clientX,t[1].clientY-t[0].clientY)}
story.addEventListener('touchstart',e=>{
 lastDistance=e.touches.length===2?touchDistance(e.touches):0;
 lastTouchY=e.touches[0].clientY;
},{passive:true});
story.addEventListener('touchmove',e=>{
 if(e.touches.length===2){
   e.preventDefault();const distance=touchDistance(e.touches);
   if(lastDistance>0)zoomBy(Math.log(Math.max(1,distance)/lastDistance)*2.8);
   lastDistance=distance;
 }else if(lastTouchY!==null&&!e.target.closest('.story-copy')){
   e.preventDefault();zoomBy((lastTouchY-e.touches[0].clientY)*.008);lastTouchY=e.touches[0].clientY;
 }
},{passive:false});
story.addEventListener('touchend',()=>{lastDistance=0;lastTouchY=null});
// Use the same reveal times for scroll, keyboard navigation and the return view.
function currentStop(screen){
 let current=-1;
 for(const node of nodes){
   if(ease(node.start,node.end,screen)>.45)current=node.i;
 }
 return current;
}
function goToStop(node){
 scrollTo({top:route.offsetTop+(node.end+.015)*stage.clientHeight,behavior:'instant'});
 schedule();
}
function base(node){return portrait?node.tall:node.wide}
// The stars between two stops, following the drawn lines through their common ancestor.
function trail(a,b){
 const up=[];for(let n=a;n;n=n.parent)up.push(n);
 const down=[];let n=b;
 while(n&&!up.includes(n)){down.unshift(n);n=n.parent}
 return n?up.slice(0,up.indexOf(n)+1).concat(down):[a,b];
}
function depart(from){
 const to=nodes[from.i+Math.sign(goal-from.i)],path=trail(from,to),legs=[];
 let total=0;
 for(let k=1;k<path.length;k++){
   const [x0,y0]=base(path[k-1]),[x1,y1]=base(path[k]),d=Math.hypot((x1-x0)*width,(y1-y0)*height);
   legs.push(d);total+=d;
 }
 const screen=-route.getBoundingClientRect().top/stage.clientHeight;
 // The scroll, which draws or retracts the one new line, waits for the spark to reach that line.
 const forward=to.i>from.i,edge=total?(forward?legs[legs.length-1]:legs[0])/total:1;
 trip={from,to,path,legs,total,forward,edge:edge||1,p:0,v0:screen,v1:to.end+.015,seconds:Math.max(.6,Math.min(1.5,.45+total/height*.95))};
 // Arrows always travel close up, star to star, even when the story was closed.
 opener=to;openStory(to);
}
// Where the trip is at progress e: the two stars of the current line and how far between them.
function along(e){
 const {path,legs,total}=trip;
 if(path.length<2||!total)return [path[0],path[0],0];
 let d=e*total,k=0;
 while(k<legs.length-1&&d>legs[k]){d-=legs[k];k++}
 let f=clamp(d/legs[k]);
 const a=path[k],c=path[k+1];
 // Never run ahead of a line that is still being drawn, or stay on one that is retracting.
 if(c.parent===a)f=Math.min(f,ease(0,.72,c.light));
 else f=Math.max(f,1-ease(0,.72,a.light));
 return [a,c,f];
}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const direction={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
 const screen=-route.getBoundingClientRect().top/stage.clientHeight;
 if(direction&&(story.open||screen>=FIRST)){
   e.preventDefault();
   const here=trip?goal:story.open?selected.i:currentStop(screen);
   const next=nodes[here+direction];
   if(!next||here<0)return;
   if(reduced.matches){
     goToStop(next);opener=next;openStory(next);
     return;
   }
   // Holding a key queues one stop at a time; separate presses can queue more.
   if(e.repeat&&trip&&goal!==trip.to.i)return;
   goal=next.i;
   if(!trip)depart(nodes[here]);
   schedule();
   return;
 }
 if(story.open&&['+','=','-','_'].includes(e.key)){
   e.preventDefault();zoomBy(e.key==='-'||e.key==='_'?-.48:.48);
 }
});
story.addEventListener('click',e=>{if(e.target===story)story.close()});
function positionSky(){
 const [originX,originY]=look||base(selected);
 const centered=ease(0,1,closeup);
 const targetX=portrait?.24:.30,targetY=portrait?.65:.44;
 const zoom=1+.38*centered+.10*Math.max(0,closeup-1);
 for(const node of nodes){
   const [x,y]=portrait?node.tall:node.wide;
   node.x=Math.round(((x-originX)*zoom+originX+(targetX-originX)*centered)*width);
   node.y=Math.round(((y-originY)*zoom+originY+(targetY-originY)*centered)*height);
   if(node===selected.parent&&centered){
     const hold=centered*(1-wander);
     node.x+=(Math.min(width*.92,Math.max(width*.08,node.x))-node.x)*hold;
     node.y+=(Math.min(height*.92,Math.max(height*.08,node.y))-node.y)*hold;
   }
   node.button.style.left=node.x/width*100+'%';node.button.style.top=node.y/height*100+'%';
 }
 story.style.setProperty('--settled',1-wander);
 if(story.open&&selected.parent){
   story.style.setProperty('--origin-x',selected.parent.x/width*100+'%');
   story.style.setProperty('--origin-y',selected.parent.y/height*100+'%');
 }
}

function landscape(){
 const g=back.getContext('2d'), w=width,h=height;
 const sky=g.createLinearGradient(0,0,0,h);
 ['#08161f','#192e36','#4d5458','#98756b','#e2a883'].forEach((c,i)=>sky.addColorStop(i*.25,c));
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<190;i++){const y=hash(i+201)*water;dot(hash(i)*w,y,1,1,'rgba(239,223,186,'+(.15+hash(i+43)*.45)+')',g)}
 // Layered limestone peaks, broken by horizontal banks of river mist.
 for(let layer=0;layer<4;layer++){
   const base=water-15+layer*5, step=[45,62,81,94][layer];
   const peaks=Array.from({length:Math.ceil(w/step)+3},(_,i)=>({
     x:(i-1+hash(i+layer*97)*.6)*step, tall:(9+hash(i+22+layer*123)*30)*(1-layer*.1),spread:step*(.18+hash(i+99)*.36)}));
   for(let x=0;x<w;x++){
     let rise=0;for(const peak of peaks){let d=(x-peak.x)/peak.spread;rise=Math.max(rise,peak.tall*Math.exp(-d*d*d*d*.65-d*d))}
     const y=Math.floor(base-rise+Math.sin(x*.57+layer)*.6);
     dot(x,y,1,water-y+1,['#77716f','#676b69','#475c5a','#304a49'][layer],g);
     if(x%4===0)dot(x,y+1,1,2+Math.floor(hash(x)*4),['#918579','#788077','#596d61','#466256'][layer],g);
   }
 }
 const lake=g.createLinearGradient(0,water,0,h);lake.addColorStop(0,'#526760');lake.addColorStop(.4,'#304d4b');lake.addColorStop(1,'#0c252c');g.fillStyle=lake;g.fillRect(0,water,w,h-water);
 // Sweeping roof tiers and a small pavilion on the riverbank.
 function pagoda(x,y,s,tiers){
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);
   dot(-14,-2,28,2,'#192e33',g);
   for(let i=0;i<tiers;i++){
     let half=14-i*2.7, level=-i*8;
     dot(-half*.48,level-7,half*.96,6,'#423a39',g);
     for(let j=-1;j<2;j++)dot(j*half*.31-1,level-5,2,2,'#dda47b',g);
     g.fillStyle='#192e33';g.beginPath();g.moveTo(-half,level-10);g.quadraticCurveTo(-half*.5,level-7,0,level-14);g.quadraticCurveTo(half*.55,level-7,half,level-10);g.lineTo(half-2,level-7);g.lineTo(-half+2,level-7);g.fill();
   }
   dot(0,-tiers*8-7,1,6,'#263637',g);g.restore();
 }
 pagoda(w*.90,water+1,.92,4);pagoda(w*.17,water+2,.65,2);
 for(let x=0;x<w;x++){let bank=Math.max(0,1-Math.abs(x-w*.90)/(w*.12)), low=Math.max(0,1-Math.abs(x-w*.17)/(w*.07));if(bank||low)dot(x,water+1,1,1+(bank+low)*3,'#263d3f',g)}
}

// Everything that keeps the scene alive when nobody scrolls: twinkling stars,
// drifting mist, glints on the water, lantern light and fireflies on the shore.
function ambient(pan,day){
 const w=width,h=height;
 for(let i=0;i<70;i++){
   const x=hash(i+500)*w,y=hash(i+700)*water*.88+pan;
   ctx.globalAlpha=(.5+.5*Math.sin(time*(.8+hash(i)*2.2)+i*7))*.85*(.3+.7*day);
   dot(x,y,1,1,'#fff2cd');
   if(i%9===0){ctx.globalAlpha*=.5;dot(x-1,y,3,1,'#ffdfaa');dot(x,y-1,1,3,'#ffdfaa')}
 }
 if(day<=0){ctx.globalAlpha=1;return}
 for(let i=0;i<26;i++){
   const length=20+hash(i+5)*50,reach=w+length*2;
   const x=(hash(i+77)*reach+time*(1.5+hash(i)*3.5))%reach-length;
   ctx.globalAlpha=day*(.05+.06*hash(i+15));
   dot(x,water-5-hash(i+31)*27+pan,length,1,'#dcd6c8');
 }
 for(let i=0;i<110;i++){
   const depth=hash(i+900),length=1+Math.floor(depth*9);
   const x=((hash(i+300)*w+time*(1+depth*7)*(i%2?1:-1))%w+w)%w;
   ctx.globalAlpha=day*(.06+.24*(.5+.5*Math.sin(time*(1.2+hash(i)*2)+i)));
   dot(x,water+2+depth*(h-water-3)+pan,length,1,'#d5be94');
 }
 for(const [x,size,seed] of [[w*.90,17,1],[w*.17,10,2]]){
   const flicker=.13+.05*Math.sin(time*5.1+seed)*Math.sin(time*2.3+seed*3);
   const y=water-size*.8+pan,glow=ctx.createRadialGradient(x,y,0,x,y,size);
   glow.addColorStop(0,'rgba(255,186,120,'+flicker+')');glow.addColorStop(1,'rgba(255,186,120,0)');
   ctx.globalAlpha=day;ctx.fillStyle=glow;ctx.fillRect(x-size,y-size,size*2,size*2);
   for(let k=0;k<6;k++){ctx.globalAlpha=day*(.10+.22*flicker)*(1-k/6);dot(x-3+Math.sin(time*2+k)*1.5,water+3+k*2+pan,6-k*.6,1,'#ffba78')}
 }
 for(let i=0;i<12;i++){
   const x=w*(.04+.92*hash(i+40))+Math.sin(time*.4+i)*9;
   const y=water-4-hash(i+60)*20+Math.cos(time*.53+i*2)*4+pan;
   ctx.globalAlpha=day*Math.max(0,Math.sin(time*1.7+i*1.3))*.9;
   dot(x,y,1,1,'#e9f0a8');
 }
 ctx.globalAlpha=1;
}
function meteors(pan){
 const clock=time/7.9+.08, cycle=Math.floor(clock), phase=(clock-cycle)/.19;
 if(phase>1)return;
 const startX=width*(.13+.58*hash(cycle+185)),startY=height*(.035+.16*hash(cycle+71))+pan*.4;
 const sweep=Math.min(width*.34,height*.42),rise=sweep*(.22+.24*hash(cycle+477));
 const point=u=>[startX+sweep*u,startY+rise*(.83*u+.17*u*u)];
 for(let j=25;j>=0;j--){
   const u=phase-j*.008;if(u<0)continue;
   ctx.globalAlpha=Math.sin(phase*Math.PI)*Math.pow(1-j/26,2)*.75;
   line(...point(Math.max(0,u-.009)),...point(u),j<6?'#ffe9c2':'#adb8b1');
 }
 ctx.globalAlpha=Math.sin(phase*Math.PI);dot(...point(phase),1,1,'#fff2cd');
 ctx.globalAlpha=1;
}

// The seed: a small universe folded inside a breathing membrane. A spiral of
// dust turns around a heart of light, and every heartbeat sends a ring outward.
const dust=Array.from({length:300},(_,i)=>{
 const rho=.1+.76*Math.sqrt(hash(i+11));
 return {rho,phi:Math.floor(hash(i+29)*2)*Math.PI+rho*5.4+(hash(i+53)-.5)*1.1,omega:.42/(.22+rho),k:hash(i+71)};
});
const warm=['#fff6d6','#ffe9b6','#ffc98d','#f7b386','#ef9876','#d4766c'];
function pulse(){const ph=beat%1,late=ph-.27;return Math.exp(-ph*9)+(late>0?.6*Math.exp(-late*11):0)}
function wobble(angle,strain){
 const amp=1+1.1*strain;
 return 1+amp*(.05*Math.sin(3*angle+time*.7)+.035*Math.sin(5*angle-time*1.1)+.025*Math.sin(2*angle+time*.4))+.03*Math.sin(time*1.6);
}
function seed(cx,cy,r,strain,day){
 const hb=pulse(),h=height;
 // Light on the water under the seed.
 for(let k=0;k<h-water;k+=2){
   const f=k/(h-water),span=(r*.55)*(1-f*.5)+2;
   ctx.globalAlpha=day*(.26-.2*f)*(.6+.5*hb+.4*strain);
   dot(cx-span/2+Math.sin(time*2+k*.6)*(1+f*4),water+1+k,span,1,'#ffc48c');
 }
 let glow=ctx.createRadialGradient(cx,cy,1,cx,cy,r*2.3);
 glow.addColorStop(0,'rgba(255,176,112,'+(.20+.08*hb+.25*strain)+')');glow.addColorStop(1,'rgba(255,176,112,0)');
 ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(cx-r*2.3,cy-r*2.3,r*4.6,r*4.6);
 // Heartbeat rings.
 for(let k=0;k<2;k++){
   const ph=(beat%1+k)/2,ring=r*(.22+ph*1.7),count=Math.ceil(ring*2.2);
   ctx.globalAlpha=(1-ph)**2*.55;
   for(let j=0;j<count;j+=2){const angle=j/count*tau;dot(cx+Math.cos(angle)*ring,cy+Math.sin(angle)*ring*.96,1,1,'#ffd9a0')}
 }
 // Trailing threads, like roots feeling for the ground.
 for(let i=0;i<5;i++){
   const angle=Math.PI*(.26+.12*i),edge=r*wobble(angle,strain),length=r*(.7+.75*hash(i+3))*(1-.8*strain);
   const x0=cx+Math.cos(angle)*edge,y0=cy+Math.sin(angle)*edge;
   for(let k=0;k<length;k++){
     ctx.globalAlpha=(1-k/length)*.55;
     dot(x0+Math.sin(time*1.25+k*.17+i*1.9)*k*.13+Math.cos(angle)*k*.35,y0+k,1,1,k%5?'#e89a7a':'#ffd9a0');
   }
 }
 // Membrane.
 ctx.beginPath();
 for(let j=0;j<=48;j++){const angle=j/48*tau,m=r*wobble(angle,strain);ctx.lineTo(cx+Math.cos(angle)*m,cy+Math.sin(angle)*m)}
 ctx.globalAlpha=1;ctx.fillStyle='rgba(16,30,44,.2)';ctx.fill();
 ctx.fillStyle='rgba(255,186,128,'+(.06+.05*hb)+')';ctx.fill();
 // Light leaking through the membrane as it strains.
 if(strain>0)for(let i=0;i<9;i++){
   const angle=i*tau/9+time*.13+hash(i)*.5,reach=r*(1.1+1.5*strain*(.5+.5*Math.sin(time*3.1+i*2.4)));
   ctx.globalAlpha=.34*strain;
   line(cx,cy,cx+Math.cos(angle)*reach,cy+Math.sin(angle)*reach,'#ffe1a8');
 }
 const count=Math.ceil(r*tau*1.25);
 for(let j=0;j<count;j++){
   const angle=j/count*tau,m=r*wobble(angle,strain),lit=.5+.5*Math.cos(angle+2.3);
   ctx.globalAlpha=.42+.5*lit;
   dot(cx+Math.cos(angle)*m,cy+Math.sin(angle)*m,1,1,lit>.55?'#ffe3ad':j%2?'#e89a7a':'#b8727a');
   if(j%3===0){ctx.globalAlpha=.2;dot(cx+Math.cos(angle)*m*1.1,cy+Math.sin(angle)*m*1.1,1,1,'#ffc98d')}
 }
 // The spiral inside, seen at an angle and slowly rolling.
 const lean=-.42+.12*Math.sin(time*.21),cos=Math.cos(lean),sin=Math.sin(lean),flat=.46+.06*Math.sin(time*.17);
 for(const m of dust){
   const phi=m.phi+spin*m.omega,x=m.rho*Math.cos(phi)*r,y=m.rho*Math.sin(phi)*r*flat;
   ctx.globalAlpha=(.35+.6*(.5+.5*Math.sin(time*(1+m.k*2)+m.phi)))*(1.05-m.rho*.6);
   dot(cx+x*cos-y*sin,cy+x*sin+y*cos,1,1,warm[Math.min(5,Math.floor(m.rho*5.2+m.k*1.4))]);
 }
 // Heart.
 const core=r*(.13+.035*hb+.05*strain);
 glow=ctx.createRadialGradient(cx,cy,0,cx,cy,core*3.2);
 glow.addColorStop(0,'rgba(255,226,170,'+(.55+.3*hb)+')');glow.addColorStop(1,'rgba(255,170,110,0)');
 ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(cx-core*3.2,cy-core*3.2,core*6.4,core*6.4);
 for(let y=-Math.ceil(core);y<=core;y++)for(let x=-Math.ceil(core);x<=core;x++){
   const d=Math.hypot(x,y)/core;if(d<=1)dot(cx+x,cy+y,1,1,d<.45?'#fffbe6':d<.78?'#ffe9b6':'#ffc98d');
 }
 const flare=core*(1.7+1.3*hb);
 ctx.globalAlpha=.5+.4*hb;dot(cx-flare,cy,flare*2+1,1,'#ffe9b6');dot(cx,cy-flare,1,flare*2+1,'#ffe9b6');
 ctx.globalAlpha=1;
}

const tints={school:'255,214,150',work:'255,170,118',project:'164,224,214',next:'255,244,222'};
function star(x,y,size,alpha,tint,hollow){
 x=Math.round(x);y=Math.round(y);const color='rgb('+tint+')',reach=size*2.4;
 const glow=ctx.createRadialGradient(x+.5,y+.5,0,x+.5,y+.5,reach);
 glow.addColorStop(0,'rgba('+tint+','+alpha*.5+')');glow.addColorStop(1,'rgba('+tint+',0)');
 ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(x-reach,y-reach,reach*2+1,reach*2+1);
 ctx.globalAlpha=alpha;
 const arm=Math.round(size);
 dot(x-arm,y,arm*2+1,1,color);dot(x,y-arm,1,arm*2+1,color);
 for(let k=1;k<=arm*.45;k++){dot(x-k,y-k,1,1,color);dot(x+k,y-k,1,1,color);dot(x-k,y+k,1,1,color);dot(x+k,y+k,1,1,color)}
 if(hollow)dot(x,y,1,1,'#0a1826');else{dot(x-1,y-1,3,3,'#fff6d6');dot(x,y,1,1,'#ffffff')}
 ctx.globalAlpha=1;
}
const motes=Array.from({length:760},(_,i)=>({a:hash(i)*tau,r:Math.sqrt(hash(i+113)),v:hash(i+222),z:hash(i+813),k:hash(i+921),fx:hash(i+333),fy:hash(i+444)}));

function render(){
 const w=width,h=height;
 const grow=ease(0,1.5,v),strain=ease(1.0,BURST,v),blast=Math.max(0,b-.45);
 const night=ease(.45,1.7,b),pan=Math.round(night*h*.24),day=1-night;
 const cx=w*((portrait?.5:.70)+((portrait?.5:.6)-(portrait?.5:.70))*strain),cy=h*((portrait?.55:.43)+(.45-(portrait?.55:.43))*strain);
 const base=Math.min(w*(portrait?.24:.105),h*.17);
 const shake=strain>.6&&b<.45&&!reduced.matches?(strain-.6)*3.2:0;
 dot(0,0,w,h,'#08161f');
 ctx.drawImage(back,0,pan);
 if(night)dot(0,0,w,h,'rgba(5,13,24,'+night*.6+')');
 ambient(pan,day);
 if(!reduced.matches&&b<.45)meteors(pan);
 if(b<.47){
   const collapse=1-.94*ease(0,.43,b);
   seed(cx+Math.sin(time*61)*shake,cy+Math.cos(time*53)*shake,base*(1+.55*grow-.12*strain)*collapse,strain,day);
 }
 const gate=ease(1.0,1.7,b);
 nodes.forEach(node=>{
   const focusLight=!trip&&(node===selected||node===selected.parent)?clamp(closeup):0;
   node.light=Math.max(focusLight,gate*ease(node.start,node.end,v));
 });
 if(b>=.45){
   // Shock wave, then the flash that hides the seed becoming a star.
   if(blast<1.3){
     ctx.globalAlpha=(1-blast/1.3)**2*.8;ctx.strokeStyle='#ffe3ad';ctx.lineWidth=2;
     ctx.beginPath();ctx.arc(cx,cy,blast*Math.max(w,h)*.85+2,0,tau);ctx.stroke();
     ctx.globalAlpha=(1-blast/1.3)**2*.35;ctx.beginPath();ctx.arc(cx,cy,blast*Math.max(w,h)*.55+2,0,tau);ctx.stroke();
   }
   const far=Math.max(w,h)*.8;
   for(let i=0;i<motes.length;i++){
     const m=motes[i],reach=far*(.2+.8*m.v)*(1-Math.exp(-3.2*blast));
     let x=cx+Math.cos(m.a)*reach,y=cy+Math.sin(m.a)*reach;
     const settle=ease(.55+m.z*.5,1.9+m.z*.7,blast);
     const fx=m.fx*w,fy=m.fy*h*.9;
     x+=(fx-x)*settle;y+=(fy-y)*settle;
     // Once the sky has settled it stays quiet, so the eye can rest on the text.
     const quiet=ease(1.4,2.6,blast);
     let bright=(.25+.45*(.5+.5*Math.sin(time*(.5+m.k*1.6)+m.a*5)))*(1-quiet)+(i%2?.2:.07)*quiet;
     const node=nodes[i%nodes.length];
     if(i%5<3&&node.light>0){
       // Dust gathers along the line that leads to a star, and around it.
       const from=node.parent,along=from&&i%5<2?m.v:1;
       const arrive=ease(along*.55,along*.55+.42,node.light);
       const tx=(from?from.x+(node.x-from.x)*along:node.x)+(m.z-.5)*(along<1?2.2:9)*(.4+m.k);
       const ty=(from?from.y+(node.y-from.y)*along:node.y)+(m.r-.5)*(along<1?2.2:9)*(.4+m.k);
       x+=(tx-x)*arrive;y+=(ty-y)*arrive;bright+=(.34-bright)*arrive;
     }
     if(blast<1.3&&i%2===0&&!reduced.matches){
       const tail=(1-settle)*Math.exp(-2.4*blast)*far*.11*(.3+m.v);
       ctx.globalAlpha=.7*(1-blast/1.3);
       line(x-Math.cos(m.a)*tail,y-Math.sin(m.a)*tail,x,y,warm[1+i%5]);
     }
     ctx.globalAlpha=blast<1?1-.55*blast:bright*(1-.72*clamp(closeup));
     dot(x,y,1,1,warm[1+i%5]);
     if(i%37===0&&blast<2){ctx.globalAlpha*=.7;dot(x-1,y,3,1,'#ffdfaa');dot(x,y-1,1,3,'#ffdfaa')}
   }
   ctx.globalAlpha=1;
   // Lines first, so the stars sit on top of them.
   for(const node of nodes){
     const from=node.parent;if(!from||node.light<=0)continue;
     const reach=ease(0,.72,node.light),tx=from.x+(node.x-from.x)*reach,ty=from.y+(node.y-from.y)*reach;
     if(node.kind==='next'){
       const length=Math.hypot(tx-from.x,ty-from.y);
       for(let k=4;k<length;k+=4){ctx.globalAlpha=.55;dot(from.x+(tx-from.x)*k/length,from.y+(ty-from.y)*k/length,1,1,'#ddb180')}
     }else{
       ctx.globalAlpha=.5*(1-clamp(closeup)*(.93-.55*Math.min(node.glow,from.glow)));
       line(from.x+.5,from.y+.5,tx+.5,ty+.5,'#ddb180');
     }
     if(reach<1){ctx.globalAlpha=1;dot(tx-1,ty,3,1,'#ffe9b6');dot(tx,ty-1,1,3,'#ffe9b6')}
   }
   ctx.globalAlpha=1;
   // The newborn star at the centre travels to become the first of the sky.
   const first=nodes[0],glide=first.light,born=ease(.45,.7,b);
   const big=Math.min(w,h)*.16;
   const finale=ease(lastArrival,span-.1,v)*(1-clamp(closeup));
   const rippleTime=performance.now()/1000-shimmerStart;
   nodes.forEach((node,i)=>{
     let x=node.x,y=node.y,size=node.kind==='project'?3:node.kind==='next'?4:5,alpha=ease(.55,.95,node.light);
     if(i===0){
       x=cx+(node.x-cx)*glide;y=cy+(node.y-cy)*glide;alpha=born;
       size=size+(big*(.8+.2*Math.sin(time*2.2))-size)*(1-glide);
       if(glide<1){
         const long=size*2.2*(1-glide);ctx.globalAlpha=born*.35;
         dot(x-long,y,long*2,1,'#ffe9b6');dot(x,y-long,1,long*2,'#ffe9b6');
       }
     }
     if(alpha<=0)return;
     const held=(node.held||0)*clamp(closeup);
     const chosen=closeup>.01?node.held>.5:i===active||i===hover;
     if(held){
       // Close up the star stays the one from the sky: it swells a little, flickers and trembles.
       const deep=Math.max(0,closeup-1);
       size+=held*(2.5+2.2*deep+.9*Math.sin(time*6.1)*Math.sin(time*2.3));
       if(!reduced.matches&&!trip){
         x+=Math.round(held*.8*Math.sin(time*19)*Math.sin(time*5.3));
         y+=Math.round(held*.8*Math.sin(time*23+1)*Math.sin(time*4.1));
       }
     }
     alpha*=1-.90*clamp(closeup)*(1-node.glow);
     if(i&&!chosen&&node.kind!=='next')alpha*=.62;
     if(chosen){
       size+=2+.8*Math.sin(time*1.3)**2;
       for(let k=0;k<8;k++){const angle=k*tau/8+time*(.25+.5*held);ctx.globalAlpha=alpha*.8;dot(x+Math.cos(angle)*(size+6),y+Math.sin(angle)*(size+6),1,1,'#ffe9b6')}
     }
     if(node.kind==='next')alpha*=.55+.45*Math.sin(time*1.8)**2;
     if(!story.open&&v>=lastArrival){
       const wave=clamp(1-Math.abs(rippleTime-i*.045-.26)/.26);
       const glint=reduced.matches?finale:finale*(.55+.45*Math.sin(time*2.7-i*.78))+wave;
       size+=4*glint;alpha=clamp(alpha+.65*glint);
     }
     star(x,y,size,alpha,tints[node.kind],node.kind==='next');
   });
   if(trip){
     // A spark runs along the lines, the way a finger follows a road on a map.
     const e=ease(0,1,trip.p);
     for(let j=6;j>=0;j--){
       const [a,c,f]=along(Math.max(0,e-j*.022)),x=a.x+(c.x-a.x)*f,y=a.y+(c.y-a.y)*f;
       ctx.globalAlpha=(1-j/7)*Math.sin(Math.PI*clamp(trip.p*.9+.1))**.5;
       if(j)dot(x,y,1,1,'#ffe9b6');else{dot(x-1,y,3,1,'#fff6d6');dot(x,y-1,1,3,'#fff6d6')}
     }
     ctx.globalAlpha=1;
   }
   const flash=reduced.matches?0:1-ease(.45,1.05,b);
   if(flash>0){ctx.globalAlpha=flash;dot(0,0,w,h,'#fff1d0');ctx.globalAlpha=1}
 }
 // Scrolling back before the burst: the night closes and the seed returns.
 if(veil>0){ctx.globalAlpha=veil;dot(0,0,w,h,'#08161f');ctx.globalAlpha=1}
}

const verses=[
 [.42,.82,'A pulse finds its rhythm.'],
 [.88,1.28,'It presses against the shape that holds it.'],
 [1.34,1.72,'Too much light for one small shape.'],
 [1.8,2.06,'For one breath, it is everywhere.']
];
function tick(now){
 frame=0;
 const still=reduced.matches;
 const step=!still&&last?Math.min(.08,(now-last)/1000):0;
 last=now;
 if(trip){
   trip.p=still?1:Math.min(1,trip.p+step/trip.seconds*(1+.9*Math.abs(goal-trip.to.i)));
   const e=ease(0,1,trip.p),u=trip.forward?clamp((e-1+trip.edge)/trip.edge):clamp(e/trip.edge);
   scrollTo({top:route.offsetTop+(trip.v0+(trip.v1-trip.v0)*u)*stage.clientHeight,behavior:'instant'});
   if(trip.p>=1){const done=trip.to;trip=null;if(goal!==done.i&&nodes[goal])depart(done)}
 }
 v=-route.getBoundingClientRect().top/stage.clientHeight;
 const strain=ease(1.0,BURST,v);
 time+=step;beat+=step/(1.3-.75*strain);spin+=step*(1+4*strain);
 veil=Math.max(0,veil-step*1.8);
 if(v<BURST-.3){if(b>.45&&!still)veil=.55;burstStart=null;b=0}
 else if(v>=BURST&&burstStart===null)burstStart=now;
 if(still)b=Math.max(0,(v-BURST)*5);
 else if(burstStart!==null)b=(now-burstStart)/1000;
 const target=zoomTarget;
 const next=still?target:closeup+(target-closeup)*(1-Math.exp(-7*step));
 const moved=closeup!==target||trip||wander>0;
 if(closeup!==target)closeup=Math.abs(target-next)<.001?target:next;
 wander=still?0:wander+((trip?1:0)-wander)*(1-Math.exp(-8*step));
 if(wander<.004&&!trip)wander=0;
 for(const node of nodes){
   // How much a star stands out close up: the one being read, where it came from, and the road of a trip.
   const want=trip?(trip.path.includes(node)?1:0):node===selected||node===selected.parent?1:0;
   node.glow=still?want:node.glow+(want-node.glow)*(1-Math.exp(-8*step));
   node.held=node===selected?(trip?ease(.72,1,trip.p):1):trip&&node===trip.from?1-ease(0,.28,trip.p):0;
 }
 if(trip){
   const [a,c,f]=along(ease(0,1,trip.p)),[x0,y0]=base(a),[x1,y1]=base(c);
   look=[x0+(x1-x0)*f,y0+(y1-y0)*f];
 }else look=base(selected);
 if(moved)positionSky();
 render();
 quote.style.opacity=1-ease(.12,.34,v);
 hint.style.opacity=1-ease(.03,.15,v);
 const text=verses.find(([lo,hi])=>v>=lo&&v<hi);
 if(text&&verse.textContent!==text[2])verse.textContent=text[2];
 verse.style.opacity=text?ease(text[0],text[0]+.08,v)*(1-ease(text[1]-.08,text[1],v)):0;
 const current=currentStop(v);
 if(current!==active){
   active=current;
   nodes.forEach((node,i)=>node.li.classList.toggle('active',i===active));
 }
 nodes.forEach(node=>node.li.classList.toggle('lit',node.light>.6));
 if(!still&&!document.hidden)schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
function resize(){
 const ratio=stage.clientWidth/stage.clientHeight;
 portrait=ratio<.8;
 const tall=portrait?440:320,wide=Math.max(1,Math.round(tall*ratio));
 // Resizing a canvas wipes it, so only do it when the size really changes.
 const changed=tall!==height||wide!==width;
 if(changed){height=canvas.height=back.height=tall;width=canvas.width=back.width=wide}
 water=Math.round(height*.81);
 nodes.forEach(node=>{
   const [x,y]=portrait?node.tall:node.wide;
   node.x=Math.round(x*width);node.y=Math.round(y*height);
   node.button.style.left=node.x/width*100+'%';node.button.style.top=node.y/height*100+'%';
   node.button.classList.toggle('flip',x>.74);
 });
 stage.style.setProperty('--gap',Math.round(9*stage.clientHeight/height+8)+'px');
 if(!trip)look=base(selected);
 positionSky();
 if(changed)landscape();
 // Draw now: this runs after the frame's animation callbacks, and a wiped
 // canvas would otherwise be shown black until the next one.
 if(frame){cancelAnimationFrame(frame);frame=0}
 tick(performance.now());
}
addEventListener('scroll',schedule,{passive:true});
new ResizeObserver(resize).observe(stage);
reduced.addEventListener('change',schedule);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)schedule()});
resize();

// The preview link lands on Teaching with the story still closed.
if(location.hash==='#teaching'){
 addEventListener('pageshow', event=>{
   if(event.persisted)return;
   requestAnimationFrame(()=>{
     scrollTo({top:route.offsetTop+(index.teacher.end+.04)*stage.clientHeight,behavior:'instant'});
     burstStart=performance.now()-3200;
     schedule();
   });
 },{once:true});
}
