function lerp(a,b,t){return a+(b-a)*t}
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
function dpr(){return Math.min(window.devicePixelRatio||1,2)}
function setupCanvas(id){
  const c=document.getElementById(id);
  const p=c.parentElement;
  c.width=p.offsetWidth*dpr();c.height=p.offsetHeight*dpr();
  c.style.width=p.offsetWidth+'px';c.style.height=p.offsetHeight+'px';
  const ctx=c.getContext('2d');ctx.scale(dpr(),dpr());
  return{c,ctx,w:p.offsetWidth,h:p.offsetHeight};
}
const cd=document.getElementById('cd'),cr=document.getElementById('cr');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
(function curLoop(){
  cd.style.left=mx+'px';cd.style.top=my+'px';
  rx=lerp(rx,mx,.1);ry=lerp(ry,my,.1);
  cr.style.left=rx+'px';cr.style.top=ry+'px';
  requestAnimationFrame(curLoop);
})();
const scene=document.getElementById('scene');
let scrollX=0,targetX=0,maxX=0,wheelVel=0;
function calcMax(){maxX=scene.scrollWidth-window.innerWidth}
calcMax();window.addEventListener('resize',calcMax);
window.addEventListener('wheel',e=>{e.preventDefault();wheelVel+=e.deltaY*1.1+e.deltaX*.8;wheelVel=clamp(wheelVel,-220,220)},{passive:false});
let touchX0=0;
window.addEventListener('touchstart',e=>{touchX0=e.touches[0].clientX},{passive:true});
window.addEventListener('touchmove',e=>{const dx=touchX0-e.touches[0].clientX;targetX=clamp(targetX+dx*1.6,0,maxX);touchX0=e.touches[0].clientX},{passive:true});
let dragging=false,dragX0=0,dragT0=0;
document.getElementById('outer').addEventListener('mousedown',e=>{dragging=true;dragX0=e.clientX;dragT0=targetX;document.body.style.userSelect='none'});
window.addEventListener('mouseup',()=>{dragging=false;document.body.style.userSelect=''});
window.addEventListener('mousemove',e=>{if(dragging)targetX=clamp(dragT0-(e.clientX-dragX0)*1.4,0,maxX)});
window.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowDown')targetX=clamp(targetX+window.innerWidth*.4,0,maxX);
  if(e.key==='ArrowLeft'||e.key==='ArrowUp')targetX=clamp(targetX-window.innerWidth*.4,0,maxX);
});
const panels=[
  {el:document.getElementById('ps1'),threshold:.12},
  {el:document.getElementById('ps2'),threshold:.36},
  {el:document.getElementById('ps3'),threshold:.56},
  {el:document.getElementById('ps4'),threshold:.74},
  {el:document.getElementById('ps5'),threshold:.90},
];
function checkActivations(progress){
  panels.forEach(p=>{progress>=p.threshold?p.el.classList.add('active'):p.el.classList.remove('active')});
  if(progress>=.92)document.querySelectorAll('.s5-stat').forEach(s=>s.classList.add('show'));
}
(function(){
  const{ctx,w,h}=setupCanvas('s0-canvas');
  const particles=Array.from({length:320},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.12,r:.4+Math.random()*1.4,alpha:.04+Math.random()*.18,phase:Math.random()*Math.PI*2,speed:.3+Math.random()*.5}));
  const blobs=Array.from({length:7},()=>({x:w*.1+Math.random()*w*.8,y:h*.1+Math.random()*h*.8,rx:80+Math.random()*200,ry:50+Math.random()*120,rot:Math.random()*Math.PI,alpha:.025+Math.random()*.04,hue:Math.random()<.5?'rgba(120,20,10,':'rgba(15,10,5,'}));
  let t=0;
  function draw(){
    ctx.clearRect(0,0,w,h);
    const bg=ctx.createRadialGradient(w*.5,h*.55,0,w*.5,h*.5,w*.7);
    bg.addColorStop(0,'rgba(28,16,6,.0)');bg.addColorStop(.5,'rgba(14,8,3,.4)');bg.addColorStop(1,'rgba(6,3,1,.85)');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    blobs.forEach(b=>{ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot+t*.002);const g=ctx.createRadialGradient(0,0,0,0,0,b.rx);g.addColorStop(0,b.hue+b.alpha*1.5+')');g.addColorStop(.6,b.hue+b.alpha*.5+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.beginPath();ctx.scale(1,b.ry/b.rx);ctx.arc(0,0,b.rx,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.restore()});
    particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=w;if(p.x>w)p.x=0;if(p.y<0)p.y=h;if(p.y>h)p.y=0;const pulse=Math.sin(t*p.speed+p.phase)*.5+.5;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(212,168,83,${p.alpha*pulse})`;ctx.fill()});
    const cg=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.38);cg.addColorStop(0,'rgba(212,168,83,.055)');cg.addColorStop(.5,'rgba(180,100,20,.025)');cg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=cg;ctx.fillRect(0,0,w,h);
    t++;requestAnimationFrame(draw);
  }
  draw();
})();
(function(){
  const{ctx,w,h}=setupCanvas('s1-canvas');
  const stars=Array.from({length:260},()=>({x:Math.random()*w,y:Math.random()*h*.65,r:.3+Math.random()*1.2,alpha:.1+Math.random()*.6,phase:Math.random()*Math.PI*2,speed:.5+Math.random()*1.2}));
  const moon={x:w*.82,y:h*.12,r:55};
  const towers=Array.from({length:12},(_,i)=>({x:i*(w/11),baseY:h*.72,towerW:w*.042,towerH:h*.18+(Math.random()-.5)*h*.04,merlon:6}));
  let t=0;
  function draw(){
    ctx.clearRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#060310');sky.addColorStop(.3,'#0d0820');sky.addColorStop(.6,'#1a0d0a');sky.addColorStop(1,'#0a0504');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    stars.forEach(s=>{const pulse=Math.sin(t*.02*s.speed+s.phase)*.5+.5;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=`rgba(240,228,180,${s.alpha*pulse})`;ctx.fill()});
    const mg=ctx.createRadialGradient(moon.x,moon.y,0,moon.x,moon.y,moon.r*3.5);mg.addColorStop(0,'rgba(255,240,180,.22)');mg.addColorStop(.4,'rgba(220,180,80,.07)');mg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=mg;ctx.fillRect(0,0,w,h);
    const mb=ctx.createRadialGradient(moon.x-moon.r*.3,moon.y-moon.r*.3,0,moon.x,moon.y,moon.r);mb.addColorStop(0,'#f8eed0');mb.addColorStop(.5,'#e8c87a');mb.addColorStop(1,'#c8902a');ctx.beginPath();ctx.arc(moon.x,moon.y,moon.r,0,Math.PI*2);ctx.fillStyle=mb;ctx.fill();
    [[.45,.25,'rgba(20,12,18,.9)'],[.6,.18,'rgba(14,8,12,.95)'],[.72,.12,'rgba(10,5,8,.98)']].forEach(([yR,amp,col])=>{ctx.beginPath();ctx.moveTo(0,h*yR);for(let x=0;x<=w;x+=8){const y=h*yR-Math.abs(Math.sin(x*.0035+1.2)*h*amp)-Math.abs(Math.sin(x*.007+2.1)*h*amp*.4);ctx.lineTo(x,y)}ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=col;ctx.fill()});
    ctx.beginPath();towers.forEach((tw,i)=>{if(i===0)ctx.moveTo(0,tw.baseY);ctx.lineTo(tw.x,tw.baseY-Math.sin(tw.x*.003)*h*.05)});ctx.lineTo(w,towers[towers.length-1].baseY);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();const wg=ctx.createLinearGradient(0,h*.65,0,h);wg.addColorStop(0,'rgba(100,65,25,.7)');wg.addColorStop(.4,'rgba(60,35,12,.9)');wg.addColorStop(1,'rgba(20,10,4,1)');ctx.fillStyle=wg;ctx.fill();
    towers.forEach(tw=>{const tx=tw.x-tw.towerW*.5,ty=tw.baseY-tw.towerH;const tg=ctx.createLinearGradient(0,ty,0,tw.baseY);tg.addColorStop(0,'rgba(140,90,30,.75)');tg.addColorStop(1,'rgba(40,22,8,.95)');ctx.fillStyle=tg;ctx.fillRect(tx,ty,tw.towerW,tw.towerH);const mw=tw.towerW/tw.merlon;for(let m=0;m<tw.merlon;m+=2){ctx.fillStyle='rgba(160,105,40,.7)';ctx.fillRect(tx+m*mw,ty-h*.022,mw,h*.022)}const ww=tw.towerW*.25,wh=h*.04,wx2=tx+tw.towerW*.37,wy2=ty+tw.towerH*.38;const wgl=ctx.createRadialGradient(wx2+ww*.5,wy2+wh*.5,0,wx2+ww*.5,wy2+wh*.5,ww*2.5);wgl.addColorStop(0,`rgba(255,180,40,${.06+Math.sin(t*.05+tw.x)*.03})`);wgl.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=wgl;ctx.fillRect(tx-ww,wy2-wh,tw.towerW+ww*2,wh*4)});
    const mist=ctx.createLinearGradient(0,h*.85,0,h);mist.addColorStop(0,'rgba(30,15,8,0)');mist.addColorStop(1,'rgba(8,4,2,.85)');ctx.fillStyle=mist;ctx.fillRect(0,h*.85,w,h*.15);
    t++;requestAnimationFrame(draw);
  }
  draw();
})();
(function(){
  const{ctx,w,h}=setupCanvas('s2-canvas');
  const lanterns=Array.from({length:30},()=>({x:Math.random()*w,y:h*.05+Math.random()*h*.5,r:4+Math.random()*10,alpha:.4+Math.random()*.5,phase:Math.random()*Math.PI*2,speed:.3+Math.random()*.8,vy:-.12-Math.random()*.15,color:`hsl(${15+Math.random()*20},85%,${45+Math.random()*20}%)`}));
  let t=0;
  function draw(){
    ctx.clearRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0e0308');sky.addColorStop(.25,'#1e0808');sky.addColorStop(.55,'#380d0a');sky.addColorStop(.75,'#4a1408');sky.addColorStop(1,'#0e0403');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const hg=ctx.createRadialGradient(w*.5,h*.68,0,w*.5,h*.68,w*.65);hg.addColorStop(0,'rgba(220,80,20,.18)');hg.addColorStop(.4,'rgba(180,50,10,.06)');hg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=hg;ctx.fillRect(0,0,w,h);
    function drawTier(x,baseY,width,height,roofDepth,col,roofCol){ctx.fillStyle=col;ctx.fillRect(x,baseY-height,width,height);ctx.beginPath();ctx.moveTo(x-roofDepth,baseY-height);ctx.quadraticCurveTo(x+width*.25,baseY-height-roofDepth*.6,x+width*.5,baseY-height-roofDepth*.85);ctx.quadraticCurveTo(x+width*.75,baseY-height-roofDepth*.6,x+width+roofDepth,baseY-height);ctx.closePath();ctx.fillStyle=roofCol;ctx.fill();ctx.beginPath();ctx.arc(x+width*.5,baseY-height-roofDepth*.88,roofDepth*.06,0,Math.PI*2);ctx.fillStyle='rgba(220,180,80,.6)';ctx.fill()}
    [{x:w*.15,base:h*.95,w:w*.7,h:h*.22,rd:h*.07,c:'rgba(90,15,10,.85)',rc:'rgba(60,10,8,.9)'},{x:w*.22,base:h*.74,w:w*.56,h:h*.18,rd:h*.065,c:'rgba(110,18,12,.9)',rc:'rgba(75,12,8,.95)'},{x:w*.3,base:h*.57,w:w*.4,h:h*.15,rd:h*.058,c:'rgba(130,22,15,.85)',rc:'rgba(90,15,10,.9)'},{x:w*.38,base:h*.43,w:w*.24,h:h*.12,rd:h*.05,c:'rgba(150,28,18,.8)',rc:'rgba(110,20,12,.88)'},{x:w*.44,base:h*.32,w:w*.12,h:h*.09,rd:h*.04,c:'rgba(170,35,20,.75)',rc:'rgba(130,25,14,.85)'}].forEach(tr=>drawTier(tr.x,tr.base,tr.w,tr.h,tr.rd,tr.c,tr.rc));
    ctx.fillStyle='rgba(70,12,8,.95)';ctx.fillRect(0,h*.88,w,h*.12);
    ctx.beginPath();ctx.ellipse(w*.5,h*.88,w*.055,h*.07,0,Math.PI,0);ctx.fillStyle='rgba(8,3,2,.95)';ctx.fill();
    const dg=ctx.createRadialGradient(w*.5,h*.88,0,w*.5,h*.88,w*.08);dg.addColorStop(0,'rgba(255,160,40,.15)');dg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=dg;ctx.fillRect(w*.35,h*.75,w*.3,h*.2);
    lanterns.forEach(ln=>{ln.y+=ln.vy*.35;if(ln.y<-30){ln.y=h*.6;ln.x=Math.random()*w}const pulse=Math.sin(t*.04*ln.speed+ln.phase)*.5+.5;const lg=ctx.createRadialGradient(ln.x,ln.y,0,ln.x,ln.y,ln.r*5);lg.addColorStop(0,ln.color.replace(')',`,${ln.alpha*.5*pulse})`).replace('hsl','hsla'));lg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=lg;ctx.fillRect(ln.x-ln.r*5,ln.y-ln.r*5,ln.r*10,ln.r*10);ctx.save();ctx.beginPath();ctx.ellipse(ln.x,ln.y,ln.r*.7,ln.r,0,0,Math.PI*2);ctx.fillStyle=ln.color.replace(')',`,${ln.alpha})`).replace('hsl','hsla');ctx.fill();ctx.restore()});
    const fog=ctx.createLinearGradient(0,h*.9,0,h);fog.addColorStop(0,'rgba(6,2,1,0)');fog.addColorStop(1,'rgba(6,2,1,.9)');ctx.fillStyle=fog;ctx.fillRect(0,h*.9,w,h*.1);
    t++;requestAnimationFrame(draw);
  }
  draw();
})();
(function(){
  const{ctx,w,h}=setupCanvas('s3-canvas');
  function kPeak(cx,base,pw,ph,col){ctx.beginPath();ctx.moveTo(cx-pw*.5,base);ctx.bezierCurveTo(cx-pw*.4,base-ph*.3,cx-pw*.15,base-ph*.8,cx,base-ph);ctx.bezierCurveTo(cx+pw*.15,base-ph*.8,cx+pw*.4,base-ph*.3,cx+pw*.5,base);ctx.closePath();ctx.fillStyle=col;ctx.fill()}
  const peaks=Array.from({length:28},(_,i)=>({x:i*(w/27)+(Math.random()-.5)*w*.06,pw:w*.04+Math.random()*w*.07,ph:h*.25+Math.random()*h*.38,layer:Math.floor(Math.random()*4)})).sort((a,b)=>a.layer-b.layer);
  const birds=Array.from({length:12},()=>({x:Math.random()*w,y:h*.15+Math.random()*h*.3,vx:.3+Math.random()*.5,phase:Math.random()*Math.PI*2}));
  const mist=Array.from({length:60},()=>({x:Math.random()*w,y:h*.55+Math.random()*h*.3,r:30+Math.random()*120,alpha:.015+Math.random()*.04,vx:(Math.random()-.5)*.12}));
  let t=0;
  function draw(){
    ctx.clearRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#040c10');sky.addColorStop(.3,'#061510');sky.addColorStop(.6,'#0a1c14');sky.addColorStop(1,'#04100a');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const riv=ctx.createLinearGradient(0,h*.72,0,h);riv.addColorStop(0,'rgba(20,60,40,.35)');riv.addColorStop(.4,'rgba(10,30,20,.6)');riv.addColorStop(1,'rgba(4,12,8,.9)');ctx.fillStyle=riv;ctx.fillRect(0,h*.72,w,h*.28);
    const layerCols=['rgba(8,30,18,.85)','rgba(12,40,25,.9)','rgba(18,55,32,.92)','rgba(28,75,45,.95)'];
    peaks.forEach(pk=>{kPeak(pk.x,h*.78+pk.layer*h*.03,pk.pw,pk.ph,layerCols[pk.layer]);ctx.save();ctx.scale(1,-1);ctx.translate(0,-h*1.56+pk.layer*h*.06);ctx.globalAlpha=.12-pk.layer*.02;kPeak(pk.x,h*.78+pk.layer*h*.03,pk.pw,pk.ph*.5,layerCols[pk.layer]);ctx.restore();ctx.globalAlpha=1});
    mist.forEach(mp=>{mp.x+=mp.vx;if(mp.x<-mp.r)mp.x=w+mp.r;if(mp.x>w+mp.r)mp.x=-mp.r;const mg=ctx.createRadialGradient(mp.x,mp.y,0,mp.x,mp.y,mp.r);mg.addColorStop(0,`rgba(180,220,190,${mp.alpha})`);mg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mp.x,mp.y,mp.r,0,Math.PI*2);ctx.fill()});
    birds.forEach(b=>{b.x+=b.vx;if(b.x>w+20)b.x=-20;const wing=Math.sin(t*.08+b.phase)*8;ctx.strokeStyle='rgba(180,220,190,.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(b.x-8,b.y);ctx.quadraticCurveTo(b.x-4,b.y-wing,b.x,b.y);ctx.quadraticCurveTo(b.x+4,b.y-wing,b.x+8,b.y);ctx.stroke()});
    for(let i=0;i<w;i+=22){const sy=h*.77+Math.sin(i*.04+t*.04)*h*.004;ctx.strokeStyle=`rgba(120,200,140,${.04+Math.sin(i*.05+t*.03)*.02})`;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(i,sy);ctx.lineTo(i+14,sy);ctx.stroke()}
    t++;requestAnimationFrame(draw);
  }
  draw();
})();
(function(){
  const{ctx,w,h}=setupCanvas('s4-canvas');
  const FW=['#e8c87a','#ff6b35','#ff3060','#c060ff','#40d0ff','#ffffff','#ff9020'];
  const fwP=[];
  function burst(x,y,col){for(let i=0;i<60+Math.floor(Math.random()*35);i++){const a=Math.random()*Math.PI*2,spd=1.5+Math.random()*5.5;fwP.push({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,alpha:1,col,r:1.2+Math.random()*1.6})}}
  let lastBurst=0,dt=0,t=0;
  const dragonTrail=[];
  function dragonPt(t2,phase){return{x:w*.5+Math.cos(t2*1.3+phase)*w*.28+Math.cos(t2*2.1)*w*.1,y:h*.45+Math.sin(t2+phase)*h*.18+Math.sin(t2*1.7)*h*.06}}
  function draw(){
    ctx.fillStyle='rgba(8,2,6,.28)';ctx.fillRect(0,0,w,h);
    if(t===0){const bg=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.7);bg.addColorStop(0,'rgba(40,0,50,.4)');bg.addColorStop(1,'rgba(8,2,6,1)');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)}
    if(t-lastBurst>70+Math.random()*120){burst(80+Math.random()*(w-160),h*.1+Math.random()*h*.55,FW[Math.floor(Math.random()*FW.length)]);lastBurst=t}
    for(let i=fwP.length-1;i>=0;i--){const p=fwP[i];ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=p.col;ctx.globalAlpha=p.alpha*.85;ctx.fill();p.x+=p.vx;p.y+=p.vy;p.vy+=.055;p.vx*=.97;p.alpha-=.016;if(p.alpha<=0)fwP.splice(i,1)}ctx.globalAlpha=1;
    dt+=.012;const dHead=dragonPt(dt,0);dragonTrail.push({...dHead});if(dragonTrail.length>80)dragonTrail.shift();
    if(dragonTrail.length>4){for(let i=1;i<dragonTrail.length;i++){const ratio=i/dragonTrail.length,p0=dragonTrail[i-1],p1=dragonTrail[i];ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.lineWidth=ratio*12;ctx.strokeStyle=`rgba(${Math.floor(220+ratio*35)},${Math.floor(100+ratio*80)},${Math.floor(40+ratio*30)},${ratio*.75})`;ctx.lineCap='round';ctx.stroke();ctx.lineWidth=ratio*30;ctx.strokeStyle=`rgba(255,160,60,${ratio*.1})`;ctx.stroke()}}
    ctx.beginPath();ctx.arc(dHead.x,dHead.y,10,0,Math.PI*2);ctx.fillStyle='rgba(255,200,80,.9)';ctx.fill();const hg=ctx.createRadialGradient(dHead.x,dHead.y,0,dHead.x,dHead.y,35);hg.addColorStop(0,'rgba(255,180,60,.35)');hg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=hg;ctx.fill();
    t++;requestAnimationFrame(draw);
  }
  draw();
})();
(function(){
  const{ctx,w,h}=setupCanvas('s5-canvas');
  const stars=Array.from({length:300},()=>({x:Math.random()*w,y:Math.random()*h,r:.3+Math.random()*1.3,alpha:.08+Math.random()*.55,phase:Math.random()*Math.PI*2,speed:.4+Math.random()}));
  const roadPts=[{x:w*.08,y:h*.55},{x:w*.2,y:h*.42},{x:w*.35,y:h*.38},{x:w*.5,y:h*.44},{x:w*.65,y:h*.40},{x:w*.78,y:h*.47},{x:w*.92,y:h*.43}];
  const labels=['长安','敦煌','撒马尔罕','波斯','安提俄克','君士坦丁堡','罗马'];
  let roadT=0,t=0;
  function draw(){
    ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#04020a');bg.addColorStop(.5,'#080414');bg.addColorStop(1,'#020208');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    stars.forEach(s=>{const pulse=Math.sin(t*.015*s.speed+s.phase)*.5+.5;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=`rgba(240,228,180,${s.alpha*pulse})`;ctx.fill()});
    [[w*.25,h*.35,w*.35,'rgba(50,20,80,.12)'],[w*.65,h*.6,w*.28,'rgba(20,40,80,.1)'],[w*.5,h*.5,w*.25,'rgba(80,40,10,.06)']].forEach(([x,y,r,c])=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)});
    ctx.save();ctx.setLineDash([6,10]);ctx.lineWidth=1.2;ctx.strokeStyle='rgba(212,168,83,.25)';ctx.beginPath();roadPts.forEach((p,i)=>{i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y)});ctx.stroke();ctx.setLineDash([]);
    roadT=(roadT+.003)%1;const ri=Math.floor(roadT*(roadPts.length-1));const rt=roadT*(roadPts.length-1)-ri;const rp0=roadPts[ri],rp1=roadPts[Math.min(ri+1,roadPts.length-1)];const rdx=rp0.x+(rp1.x-rp0.x)*rt,rdy=rp0.y+(rp1.y-rp0.y)*rt;const rdg=ctx.createRadialGradient(rdx,rdy,0,rdx,rdy,20);rdg.addColorStop(0,'rgba(212,168,83,.6)');rdg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rdg;ctx.fillRect(rdx-20,rdy-20,40,40);ctx.beginPath();ctx.arc(rdx,rdy,4,0,Math.PI*2);ctx.fillStyle='#d4a853';ctx.fill();
    roadPts.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,Math.PI*2);ctx.fillStyle='rgba(212,168,83,.5)';ctx.fill();ctx.fillStyle='rgba(212,168,83,.3)';ctx.font='italic 11px Cormorant Garamond,serif';ctx.fillText(labels[i],p.x+7,p.y-6)});
    ctx.restore();t++;requestAnimationFrame(draw);
  }
  draw();
})();
function loop(){
  targetX=clamp(targetX+wheelVel,0,maxX);wheelVel*=.88;if(Math.abs(wheelVel)<.05)wheelVel=0;
  scrollX=lerp(scrollX,targetX,.065);
  scene.style.transform=`translateX(-${Math.round(scrollX*10)/10}px)`;
  document.getElementById('progress-fill').style.width=(scrollX/Math.max(maxX,1)*100)+'%';
  checkActivations(scrollX/Math.max(maxX,1));
  requestAnimationFrame(loop);
}
loop();
window.addEventListener('load',calcMax);
