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
function oval(x,y,rx,ry,angle,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fill()}
function organism(cx,cy,r,growth,strain,alpha){
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,cy);ctx.scale(r,r);
 const beat=Math.pow(Math.max(0,Math.sin(time*3.1)),7);
 ctx.scale(1+beat*.025,1+beat*.018);
 // A translucent amnion with fine filaments and a curled luminous body.
 oval(0,0,.80,1,-.28,'rgba(145,186,159,.09)');
 ctx.lineWidth=.014;
 for(let ring=0;ring<3;ring++){
   ctx.beginPath();
   for(let i=0;i<=150;i++){let a=tau*i/150, rip=.022*Math.sin(a*5+time*.6)+strain*.046*Math.sin(a*13+time);
     let x=(.79+ring*.025+rip)*Math.cos(a),y=(.98+ring*.025+rip)*Math.sin(a);
     let xx=x*.967+y*.255,yy=y*.967-x*.255;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}
   ctx.strokeStyle=['#a3b8a47a','#f7c999a8','#bd8b8180'][ring];ctx.stroke()
 }
 for(let i=0;i<130;i++){let m=motes[i],a=m.a+time*.035;let x=Math.cos(a)*m.r*.66,y=Math.sin(a)*m.r*.88;oval(x,y,.007,.008,0,'#efc5a680')}
 const curl=Math.sin(time*1.35), kick=Math.sin(time*2.15+.6);
 ctx.translate(.047*Math.sin(time*.85),.045*Math.cos(time*.95));
 ctx.rotate(.17*curl);
 ctx.scale(.68+growth*.32,.68+growth*.32);
 // The spine curls around the yolk. Paired somites and limb buds appear as it grows.
 ctx.lineCap='round';ctx.beginPath();ctx.moveTo(.06,-.34);ctx.bezierCurveTo(-.45,-.27,-.55-.07*curl,.23,-.27,.45);ctx.bezierCurveTo(-.12,.60,.25+.12*kick,.49,.25+.12*kick,.29-.08*curl);
 ctx.lineWidth=.24;ctx.strokeStyle='#a96261';ctx.stroke();ctx.lineWidth=.16;ctx.strokeStyle='#e49a78';ctx.stroke();ctx.lineWidth=.064;ctx.strokeStyle='#ffcb95';ctx.stroke();
 for(let i=0;i<12;i++){let a=2.90-i*.123,x=-.05+.34*Math.cos(a),y=.09+.39*Math.sin(a);oval(x,y,.074,.029,-a+.3,'#be766a')}
 oval(.075,-.31,.32,.294,-.58,'#b67770');oval(.089,-.34,.282,.247,-.58,'#efb18a');oval(.065,-.38,.21,.153,-.59,'#ffd3a0');
 oval(.235,-.26,.056,.061,0,'#704e52');oval(.246,-.28,.018,.018,0,'#ffe2aa');
 if(growth>.08){oval(-.08+.028*kick,.04,.12*growth,.064*growth,-.36+.55*kick,'#edac83');oval(.025*curl,.32,.11*growth,.062*growth,-.82+.6*curl,'#ecaa80')}
 oval(-.13,-.04,.071+beat*.026,.066+beat*.02,0,'#ffe5a7');ctx.restore()
}
const verses=[
 [.14,.27,'A pulse learns its own rhythm.'],
 [.27,.43,'I press against the shape that holds me.'],
 [.72,.88,'For one breath, I am everywhere.'],
 [.89,1.04,'And here I begin again.']
];
function meteors(){
 for(let n=0;n<2;n++){
   const clock=time/6.7+n*.51+.1, cycle=Math.floor(clock), phase=clock-cycle;
   if(phase>.18)continue;
   const speed=phase/.18,x=width*(.12+.68*hash(cycle+n+51)+speed*.23),y=height*(.06+.19*hash(cycle+n+46)+speed*.14);
   ctx.globalAlpha=Math.sin(speed*Math.PI)*.82;
   stroke(ctx,[[x-width*.045,y-height*.028],[x,y]],'#d2a98e');
   dot(ctx,x,y,2,1,'#ffecba');
 }
 ctx.globalAlpha=1;
}
function render(){
 const w=width,h=height,grow=ease(.03,.51,p),zoom=ease(.26,.53,p);
 const cx=w*((portrait?.5:.706)*(1-zoom)+.5*zoom),cy=h*((portrait?.54:.452)*(1-zoom)+.5*zoom);
 const base=Math.min(w*(portrait?.29:.164),h*.30);
 const radius=base*(.72+.38*grow)*(1-zoom)+Math.max(w*.96,h*.97)*zoom;
 const night=Math.max(.4*zoom,burst);
 ctx.drawImage(back,0,0);
 if(night)dot(ctx,0,0,w,h,'rgba(6,16,27,'+night+')');
 if(!reduced.matches&&p<.51)meteors();
 const strain=ease(.30,.49,p);
 if(burst<.15){
   const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,radius*1.4);
   glow.addColorStop(0,'rgba(255,176,112,'+(.18+strain*.22)+')');glow.addColorStop(1,'rgba(255,176,112,0)');
   ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   organism(cx,cy,radius,grow,strain,1-ease(0,.15,burst));
 }
 const wave=1-Math.pow(1-burst,4), centerGlow=Math.sin(burst*Math.PI)**2;
 if(centerGlow>.01&&!reduced.matches){
   const waveRadius=Math.max(2,wave*Math.hypot(w,h)*.60);
   ctx.lineWidth=1+3*(1-burst);ctx.strokeStyle='rgba(255,196,135,'+(1-burst)*.85+')';
   ctx.beginPath();ctx.arc(cx,cy,waveRadius,0,tau);ctx.stroke();
   const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,waveRadius);
   halo.addColorStop(0,'rgba(255,226,169,'+centerGlow*.6+')');halo.addColorStop(.64,'rgba(255,150,99,'+centerGlow*.16+')');halo.addColorStop(1,'rgba(255,150,99,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
 }
 const roadStart=ease(.86,1,p);
 for(let i=0;i<motes.length;i++){
   const m=motes[i], a=m.a+time*.025+m.r*.35;
   const near=i<260?.91+.10*m.r:m.r*.91;
   const sx=cx+Math.cos(a)*near*radius*.81,sy=cy+Math.sin(a)*near*radius;
   // A narrow ignition point accelerates outward into a stable, seeded star field.
   const collapse=ease(0,.1,burst);
   const spread=1-(1-ease(.08,.99,burst))**3;
   const starX=w*(.5+Math.cos(m.a)*m.r*.73),starY=h*(.5+Math.sin(m.a)*m.r*.74);
   let x=sx*(1-collapse)+cx*collapse+(starX-cx)*spread;
   let y=sy*(1-collapse)+cy*collapse+(starY-cy)*spread;
   const index=i%anchors.length, anchor=anchors[index];
   if(roadStart>0&&anchor){
     const next=anchors[Math.min(index+1,anchors.length-1)];
     const gather=roadStart*(1-ease(h*.78,h*1.5,anchor.y));
     if(i%5!==0){
       const along=m.k>.70?m.v:0;
       const tx=anchor.x+(next.x-anchor.x)*along+Math.sin(along*Math.PI)*5+(m.z-.5)*(along?1.7:5);
       const ty=anchor.y+(next.y-anchor.y)*along+(m.v-.5)*(along?1:6);
       x+=(tx-x)*gather;y+=(ty-y)*gather;
     }
   }
   ctx.globalAlpha=(i<260?.68:.27)+.25*burst;
   if(burst>.97)ctx.globalAlpha=(.30+.55*(.5+.5*Math.sin(time*(.5+m.k)+m.a)))*(i%5===0&&roadStart? .5:1);
   if(burst>.1&&burst<.83&&i%3===0&&!reduced.matches){
     const tail=Math.sin(burst*Math.PI)*.16;
     stroke(ctx,[[x-(x-cx)*tail,y-(y-cy)*tail],[x,y]],tones[i%6]);
   }
   dot(ctx,x,y,1,1,tones[i%6]);
   if(i%41===0&&burst>.33){dot(ctx,x-1,y,3,1,'#ffdfaa');dot(ctx,x,y-1,1,3,'#ffdfaa')}
 }
 ctx.globalAlpha=1;
 const seed=ease(.86,.99,p)*ease(-.45*h,0,anchors[0]?.y??h);
 if(seed>0&&anchors[0].y>0)organism(cx,Math.min(h*.59,anchors[0].y-h*.22),base*.32,.18,0,seed);
}
function update(){
 const span=Math.max(1,route.offsetHeight-stage.offsetHeight);
 p=clamp(-route.getBoundingClientRect().top/span);
 const scale=height/stage.clientHeight;
 anchors=milestones.map(li=>{const box=li.getBoundingClientRect();return {x:box.left*scale,y:(box.top+12)*scale}});
 visible=document.querySelector('.projects').getBoundingClientRect().top>0;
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
