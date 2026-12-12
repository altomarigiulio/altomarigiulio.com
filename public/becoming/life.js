const stage = document.querySelector('.stage');
const route = document.querySelector('.journey');
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', {alpha:false});
const back = document.createElement('canvas');
const quote = document.querySelector('h1');
const verse = document.querySelector('#verse');
const milestones = [...document.querySelectorAll('.timeline li')];
let anchors = [], burstStart = null, burst = 0, visible = true;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0, last = 0, time = 0, p = 0;
let width, height, portrait;
const tau = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1,x));
function ease(a,b,x){const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
function hash(i){const x=Math.sin(i*43.174+6.39)*98765.4321;return x-Math.floor(x)}
function dot(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)}
function stroke(g,points,color){g.strokeStyle=color;g.lineWidth=1;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
function landscape(){
 const g=back.getContext('2d'), w=width,h=height, water=h*.81;
 const sky=g.createLinearGradient(0,0,0,h);
 ['#08161f','#192e36','#4d5458','#98756b','#e2a883'].forEach((c,i)=>sky.addColorStop(i*.25,c));
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<190;i++){const y=hash(i+201)*water;dot(g,hash(i)*w,y,1,1,'rgba(239,223,186,'+(.15+hash(i+43)*.45)+')')}
 // Layered limestone peaks, broken by horizontal banks of river mist.
 for(let layer=0;layer<4;layer++){
   const base=water-15+layer*5, step=[45,62,81,94][layer];
   const peaks=Array.from({length:Math.ceil(w/step)+3},(_,i)=>({
     x:(i-1+hash(i+layer*97)*.6)*step, tall:(9+hash(i+22+layer*123)*30)*(1-layer*.1),spread:step*(.18+hash(i+99)*.36)}));
   for(let x=0;x<w;x++){
     let rise=0;for(const peak of peaks){let d=(x-peak.x)/peak.spread;rise=Math.max(rise,peak.tall*Math.exp(-d*d*d*d*.65-d*d))}
     const y=Math.floor(base-rise+Math.sin(x*.57+layer)*.6);
     dot(g,x,y,1,water-y+1,['#77716f','#676b69','#475c5a','#304a49'][layer]);
     if(x%4===0)dot(g,x,y+1,1,2+Math.floor(hash(x)*4),['#918579','#788077','#596d61','#466256'][layer]);
   }
 }
 const lake=g.createLinearGradient(0,water,0,h);lake.addColorStop(0,'#526760');lake.addColorStop(.4,'#304d4b');lake.addColorStop(1,'#0c252c');g.fillStyle=lake;g.fillRect(0,water,w,h-water);
 for(let i=0;i<w*1.6;i++){let y=hash(i+47);dot(g,hash(i)*w,water+y*(h-water),1+Math.floor(hash(i+97)*(2+y*12)),1,'rgba(213,190,148,'+(.05+hash(i+84)*.20)+')')}
 // Sweeping roof tiers and a small pavilion on the riverbank.
 function pagoda(x,y,s,tiers){
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);
   dot(g,-14,-2,28,2,'#192e33');
   for(let i=0;i<tiers;i++){
     let half=14-i*2.7, level=-i*8;
     dot(g,-half*.48,level-7,half*.96,6,'#423a39');
     for(let j=-1;j<2;j++)dot(g,j*half*.31-1,level-5,2,2,'#dda47b');
     g.fillStyle='#192e33';g.beginPath();g.moveTo(-half,level-10);g.quadraticCurveTo(-half*.5,level-7,0,level-14);g.quadraticCurveTo(half*.55,level-7,half,level-10);g.lineTo(half-2,level-7);g.lineTo(-half+2,level-7);g.fill();
   }
   dot(g,0,-tiers*8-7,1,6,'#263637');g.restore();
 }
 pagoda(w*.90,water+1,.92,4);pagoda(w*.17,water+2,.65,2);
 for(let x=0;x<w;x++){let bank=Math.max(0,1-Math.abs(x-w*.90)/(w*.12)), low=Math.max(0,1-Math.abs(x-w*.17)/(w*.07));if(bank||low)dot(g,x,water+1,1,1+(bank+low)*3,'#263d3f')}
}
const motes=Array.from({length:740},(_,i)=>({a:hash(i)*tau,r:Math.sqrt(hash(i+113)),v:hash(i+222),z:hash(i+813),k:hash(i+921)}));
const tones=['#ffe9b6','#ffc98d','#ef9876','#f7b386','#ec947a','#d4766c'];
// Sculpt the figure once in normalized space. Each fleck carries its position
// and pigment from the folded body into the final constellation.
const plate = document.createElement('canvas');
const side = plate.width = plate.height = 384;
const ink = plate.getContext('2d');
const pixels = ink.createImageData(side,side);
const tissue = [];
function ellipsoid(x,y,cx,cy,rx,ry,rotation){
 const dx=x-cx,dy=y-cy,c=Math.cos(rotation),s=Math.sin(rotation);
 return (Math.hypot((dx*c+dy*s)/rx,(dy*c-dx*s)/ry)-1)*Math.min(rx,ry);
}
function union(a,b,k){const v=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-v*v*k*.25}
function surface(x,y){
 let d=ellipsoid(x,y,-.09,-.30,.356,.31,-.42); // bowed crown
 d=union(d,ellipsoid(x,y,.115,-.19,.17,.223,-.48),.075);
 d=union(d,ellipsoid(x,y,-.308,-.03,.185,.34,.19),.14);
 d=union(d,ellipsoid(x,y,-.224,.204,.248,.18,.61),.14);
 d=union(d,ellipsoid(x,y,.015,.264,.216,.118,-.27),.075);
 return d;
}
function makePlate(){
 for(let py=0;py<side;py++)for(let px=0;px<side;px++){
   const x=(px+.5)/side*1.6-.8,y=(py+.5)/side*1.6-.8,d=surface(x,y);
   if(d>.003)continue;
   const nx=(surface(x+.003,y)-d)/.003,ny=(surface(x,y+.003)-d)/.003;
   const rim=Math.exp(Math.min(0,d)*33),noise=hash(py*side+px);
   const dorsal=Math.max(0,-nx*.86-ny*.39);
   const fold=Math.sin(61*y+11*Math.sin(4*x-1.6*y)+25*x);
   const grain=(noise-.5)*.11;
   const lines=(.5+.5*fold)**10;
   let light=clamp(.17+.37*dorsal+.30*rim+.17*lines+.12*Math.sin(9*x-3*y)+grain);
   if(x>-.09&&y>-.34&&y<-.18)light-=.14*Math.exp(-((y+.25+.23*x)**2)/.00022);
   const colors=[[15,37,48],[38,58,62],[102,71,77],[163,91,79],[221,141,100],[255,209,148],[255,239,188]];
   const shade=clamp(light)*5.99,base=Math.floor(shade),f=shade-base;
   const rgb=colors[base].map((v,k)=>Math.round(v+(colors[base+1][k]-v)*f));
   const idx=(py*side+px)*4;pixels.data.set([...rgb,255],idx);
   if((px%3===0&&py%3===0))tissue.push({x,y,color:'rgb('+rgb.join(',')+')'});
 }
 ink.putImageData(pixels,0,0);
 ink.setTransform(side/1.6,0,0,side/1.6,side/2,side/2);
 // Fine engraving on the flank, a folded arm and a tapering cord.
 function thread(start,curve,width,color){ink.beginPath();ink.moveTo(...start);ink.bezierCurveTo(...curve);ink.lineWidth=width;ink.strokeStyle=color;ink.lineCap='round';ink.stroke()}
 for(let i=0;i<19;i++){const u=i/18;thread([-.425+.091*u,-.20+.40*u],[-.44+.08*u,-.12+.40*u,-.30+.13*u,-.12+.44*u,-.24+.12*u,-.14+.43*u],.0035,'rgba(255,195,139,.55)')}
 for(let i=0;i<13;i++){
   const k=i/12, offset=(k-.5)*.043;
   const shade=['#5f4c51','#8b635c','#b58169','#dba27a','#f7c592'][Math.min(4,Math.floor(k*4.8))];
   thread([-.22+offset,-.13],[-.26+offset,.01,-.16,.135+offset,-.048,.095+offset],.004,shade);
   thread([-.048,.095+offset],[.005,.074+offset,.026,.008+offset,.059,-.006+offset*.32],.0038,shade);
 }
 for(let i=0;i<7;i++){
   const offset=(i-3)*.0028;
   thread([.064,.258+offset],[.36,.18+offset,.25,.48+offset,.06,.47+offset],.0036,i%2?'#b18c74':'#806d68');
 }
 thread([.06,.47],[-.16,.46,-.08,.64,.17,.64],.012,'#ae9983');
 thread([.17,.64],[.30,.65,.38,.55,.44,.58],.004,'#d9b795');
}
makePlate();
function pose(cx,cy,r,growth){
 const scale=r*(1.15+.16*growth);
 return {cx,cy,scale,angle:.09*Math.sin(time*.82)-.09+.16*growth};
}
function organism(cx,cy,r,growth,strain,alpha){
 const body=pose(cx,cy,r,growth), pulse=Math.sin(time*2.7);
 ctx.save();ctx.translate(cx,cy);ctx.rotate(body.angle);ctx.scale(body.scale,body.scale);
 ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;
 // Swim a gentle bending wave down the figure; the crown leads the tail.
 for(let y=0;y<side;y+=4){
   const v=y/side,shift=.032*v*v*Math.sin(time*1.5+v*5);
   ctx.drawImage(plate,0,y,side,4,-.8+shift,(v-.5)*1.6,1.6,7.2/side);
 }
 const heart=ctx.createRadialGradient(-.20,-.035,0,-.20,-.035,.13);
 heart.addColorStop(0,'rgba(255,204,139,'+(.34+.18*pulse)+')');heart.addColorStop(1,'rgba(252,138,88,0)');
 ctx.fillStyle=heart;ctx.fillRect(-.34,-.18,.28,.28);ctx.restore();
}
const verses=[
 [.14,.27,'A pulse learns its own rhythm.'],
 [.27,.43,'I press against the shape that holds me.'],
 [.72,.88,'For one breath, I am everywhere.'],
 [.89,1.04,'And here I begin again.']
];
function meteors(){
 const clock=time/7.9+.08, cycle=Math.floor(clock), phase=(clock-cycle)/.19;
 if(phase>1)return;
 const startX=width*(.13+.58*hash(cycle+185)),startY=height*(.035+.16*hash(cycle+71));
 const sweep=Math.min(width*.34,height*.42),rise=sweep*(.22+.24*hash(cycle+477));
 const point=u=>[startX+sweep*u,startY+rise*(.83*u+.17*u*u)];
 for(let j=25;j>=0;j--){
   const u=phase-j*.008;if(u<0)continue;
   const [x,y]=point(u);
   ctx.globalAlpha=Math.sin(phase*Math.PI)*Math.pow(1-j/26,2)*.75;
   stroke(ctx,[point(Math.max(0,u-.009)),[x,y]],j<6?'#ffe9c2':'#adb8b1');
 }
 const [x,y]=point(phase);
 ctx.globalAlpha=Math.sin(phase*Math.PI);dot(ctx,x,y,1,1,'#fff2cd');
 ctx.globalAlpha=1;
}
function render(){
 const w=width,h=height,grow=ease(.03,.51,p),zoom=ease(.26,.53,p);
 const cx=w*((portrait?.5:.706)*(1-zoom)+.5*zoom),cy=h*((portrait?.54:.452)*(1-zoom)+.5*zoom);
 const base=Math.min(w*(portrait?.29:.164),h*.30);
 const radius=base*(.72+.38*grow)*(1-zoom)+Math.min(h*.89,w*1.22)*zoom;
 const night=Math.max(.92*zoom,burst);
 ctx.drawImage(back,0,0);
 if(night)dot(ctx,0,0,w,h,'rgba(6,16,27,'+night+')');
 if(!reduced.matches&&p<.51)meteors();
 const strain=ease(.30,.49,p);
 if(burst<.52){
   const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,radius*1.4);
   glow.addColorStop(0,'rgba(255,176,112,'+(.18+strain*.22)+')');glow.addColorStop(1,'rgba(255,176,112,0)');
   ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   organism(cx,cy,radius,grow,strain,1-ease(.015,.50,burst));
 }
 const body=pose(cx,cy,radius,grow),cos=Math.cos(body.angle),sin=Math.sin(body.angle);
 const roadStart=ease(.86,1,p);
 for(let i=0;i<motes.length;i++){
   const m=motes[i], a=m.a+time*.025+m.r*.35;
   const speck=tissue[Math.floor(m.k*tissue.length)];
   const sx=cx+(speck.x*cos-speck.y*sin)*body.scale;
   const sy=cy+(speck.x*sin+speck.y*cos)*body.scale;
   const waveDelay=.23*clamp((speck.y+.65)/1.2)+m.z*.06;
   const release=ease(waveDelay,.94,burst), spread=1-(1-release)**3;
   const theta=Math.atan2(sy-cy,sx-cx)+m.z*.94-.46;
   const drift=Math.sin(release*Math.PI)*Math.min(w,h)*(.19+.28*m.v);
   const starX=w*(.5+Math.cos(m.a)*m.r*.73),starY=h*(.5+Math.sin(m.a)*m.r*.74);
   let x=sx+(starX-sx)*spread+Math.cos(theta)*drift;
   let y=sy+(starY-sy)*spread+Math.sin(theta)*drift;
   const index=i%anchors.length, anchor=anchors[index];
   if(roadStart>0&&anchor&&i%5!==0){
     const prev=anchors[Math.max(0,index-1)];
     const segment=index>0&&m.k<.82;
     const along=segment?m.v:1;
     const arrive=roadStart*ease(segment?along*.62:.55,segment?along*.62+.31:.94,anchor.trace);
     const tx=prev.x+(anchor.x-prev.x)*along+(m.z-.5)*(segment?1.1:3.1);
     const ty=prev.y+(anchor.y-prev.y)*along+(m.r-.5)*(segment?1.1:3.1);
     x+=(tx-x)*arrive;y+=(ty-y)*arrive;
   }
   ctx.globalAlpha=.12+.83*ease(waveDelay,waveDelay+.10,burst);
   if(burst>.97)ctx.globalAlpha=(.30+.55*(.5+.5*Math.sin(time*(.5+m.k)+m.a)))*(i%5===0&&roadStart? .5:1);
   if(roadStart&&(!anchor||anchor.trace<.1||i%5===0))ctx.globalAlpha*=1-.69*roadStart;
   if(burst>.1&&burst<.83&&i%3===0&&!reduced.matches){
     const tail=Math.sin(release*Math.PI)*.065;
     stroke(ctx,[[x-(starX-sx)*tail,y-(starY-sy)*tail],[x,y]],tones[i%6]);
   }
   dot(ctx,x,y,1,1,release>.18?tones[i%6]:speck.color);
   if(i%41===0&&burst>.33){dot(ctx,x-1,y,3,1,'#ffdfaa');dot(ctx,x,y-1,1,3,'#ffdfaa')}
 }
 ctx.globalAlpha=1;
 if(roadStart>0){
   anchors.forEach((node,i)=>{
     if(node.trace===0||node.y< -height||node.y>height*1.1)return;
     const prev=anchors[Math.max(0,i-1)],reach=ease(.03,.78,node.trace);
     const tipX=prev.x+(node.x-prev.x)*reach,tipY=prev.y+(node.y-prev.y)*reach;
     if(i&&reach){
       stroke(ctx,[[prev.x,prev.y],[tipX,tipY]],'rgba(221,177,128,.47)');
       dot(ctx,tipX-1,tipY,3,1,'#ffe9b6');
     }
     const light=ease(.54,.91,node.trace);
     if(!light)return;
     const radius=7+3*Math.sin(time*.9+i)**2;
     const glow=ctx.createRadialGradient(node.x,node.y,0,node.x,node.y,radius);
     glow.addColorStop(0,'rgba(255,201,133,'+light*.57+')');glow.addColorStop(1,'rgba(255,180,111,0)');
     ctx.fillStyle=glow;ctx.fillRect(node.x-radius,node.y-radius,radius*2,radius*2);
     ctx.globalAlpha=light;dot(ctx,node.x-3,node.y,7,1,'#efbf85');dot(ctx,node.x,node.y-4,1,9,'#efbf85');
     dot(ctx,node.x-1,node.y-1,3,3,'#fff2c7');ctx.globalAlpha=1;
   });
 }
 const seed=ease(.86,.99,p)*ease(-.45*h,0,anchors[0]?.y??h);
 if(seed>0&&anchors[0].y>0)organism(cx,Math.min(h*.59,anchors[0].y-h*.22),base*.32,.18,0,seed);
}
function update(){
 const span=Math.max(1,route.offsetHeight-stage.offsetHeight);
 p=clamp(-route.getBoundingClientRect().top/span);
 const scale=height/stage.clientHeight;
 anchors=milestones.map(li=>{
   const entry=li.firstElementChild,box=li.getBoundingClientRect();
   const mobile=matchMedia('(max-width:650px)').matches;
   const x=(li.clientLeft+box.left+entry.offsetLeft-(mobile?22:32))*scale;
   const y=(box.top+12)*scale;
   const trace=1-ease(height*.50,height*.82,y);
   const reveal=reduced.matches?1:ease(.55,.99,trace);
   entry.style.opacity=reveal;
   entry.style.transform=reduced.matches?'none':'translateX('+(-15*(1-reveal))+'px) scale('+(.96+.04*reveal)+')';
   return {x,y,trace};
 });
 visible=document.querySelector('#roadmap').getBoundingClientRect().bottom>0;
 if(p<.51){burstStart=null;burst=0}
 if(p>=.535&&burstStart===null)burstStart=performance.now();
 quote.style.opacity=1-ease(.06,.16,p);
 const line=verses.find(([lo,hi])=>p>=lo&&p<hi);
 verse.textContent=line?line[2]:'';
 verse.style.opacity=line?ease(line[0],line[0]+.035,p)*(1-ease(line[1]-.035,line[1],p)):0;
 schedule()
}
function tick(now){
 frame=0;
 const hold=burstStart!==null&&now-burstStart<410;
 if(!reduced.matches&&!hold&&last)time+=Math.min(.08,(now-last)/1000);
 last=now;
 if(burstStart!==null)burst=reduced.matches?ease(.535,.65,p):clamp((now-burstStart-410)/1100);
 render();
 if(!reduced.matches&&visible&&!document.hidden)schedule()
}
function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
function resize(){height=canvas.height=back.height=320;width=canvas.width=back.width=Math.max(1,Math.round(height*stage.clientWidth/stage.clientHeight));portrait=width/height<.8;landscape();update()}
addEventListener('scroll',update,{passive:true});new ResizeObserver(resize).observe(stage);
reduced.addEventListener('change',update);
document.fonts.ready.then(update);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)schedule()});resize();
