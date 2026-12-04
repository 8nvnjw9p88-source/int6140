(()=>{'use strict';
// Render the original artwork once per band directly at device resolution. No low-resolution intermediate bitmap.
const home=document.querySelector('#home'),art=home?.querySelector('.art-home');if(!art)return;
const root=document.documentElement,canvas=document.createElement('canvas');canvas.className='liquid-motion';canvas.setAttribute('aria-hidden','true');art.append(canvas);
const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
const img=new Image(),reduce=matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0,cw=0,ch=0,ready=false,visible=true,raf=0,last=0,phase=0,mask=null,crop=null,resizeRaf=0;
const quiet=()=>root.classList.contains('paused')||reduce.matches;
const active=()=>visible&&!document.hidden&&!home.classList.contains('motion-dormant')&&!quiet()&&!document.querySelector('dialog[open]');
function resize(){if(!ready)return;const W=art.clientWidth,H=art.clientHeight;if(!W||!H)return;const ratio=Math.min(Math.max(1,devicePixelRatio||1),2,Math.sqrt(5500000/(W*H)));const nw=Math.round(W*ratio),nh=Math.round(H*ratio);if(w===nw&&h===nh&&cw===W&&ch===H)return;cw=W;ch=H;w=nw;h=nh;canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const scale=Math.max(W/img.naturalWidth,H/img.naturalHeight),sw=W/scale,sh=H/scale;crop={x:(img.naturalWidth-sw)*(innerWidth<=900?.65:.5),y:(img.naturalHeight-sh)*.5,sw,sh};mask=ctx.createLinearGradient(0,0,w,0);mask.addColorStop(0,'transparent');mask.addColorStop(.31,'transparent');mask.addColorStop(.67,'#000');mask.addColorStop(1,'#000');paint(phase);canvas.classList.toggle('ready',!quiet());canvas.dataset.resolution=`${w}×${h}`;canvas.dataset.dpr=(w/W).toFixed(2)}
function paint(t){if(!crop)return;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);const {x,y,sw,sh}=crop;const step=Math.max(2,Math.round(h/ch*4)),a=t*.82;
 // Smooth monotone vertical map: neighboring strips share the same source edge. Local movement is bounded so highlights stay crisp.
 const vertical=v=>v+.012*Math.sin(v*Math.PI)*Math.sin(v*7.1-a*.8)+.003*Math.sin(2*Math.PI*v)*Math.cos(v*11+a);
 for(let py=0;py<h;py+=step){const end=Math.min(h,py+step),v=(py+end)/(2*h),envelope=Math.sin(v*Math.PI),dx=(Math.sin(v*6.4+a)+.32*Math.sin(v*11-a*.55))*.013*envelope;const width=sw*(1-2*Math.abs(dx));const sx=x+(sw-width)*.5+dx*sw;const sy=y+sh*vertical(py/h),ey=y+sh*vertical(end/h);ctx.drawImage(img,sx,sy,width,Math.max(.01,ey-sy),0,py,w,end-py);}
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';canvas.dataset.phase=t.toFixed(3)}
function tick(now){raf=0;if(!active()||!ready){last=0;return}if(!last||now-last>=30){const dt=last?Math.min(65,now-last):0;phase+=dt/1000;last=now;paint(phase)}raf=requestAnimationFrame(tick)}
function refresh(){canvas.classList.toggle('ready',ready&&!quiet());if(active()&&ready&&!raf){last=0;raf=requestAnimationFrame(tick)}else if(!active()&&raf){cancelAnimationFrame(raf);raf=0;last=0}}
function scheduleResize(){if(!resizeRaf)resizeRaf=requestAnimationFrame(()=>{resizeRaf=0;resize()})}
img.onload=()=>{ready=true;resize();refresh()};img.src='art/liquid-hd.webp';if(img.complete&&img.naturalWidth){ready=true;resize();refresh()}
if(window.ResizeObserver)new ResizeObserver(scheduleResize).observe(art);window.addEventListener('resize',scheduleResize);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()},{threshold:.05}).observe(home);new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class']});new MutationObserver(refresh).observe(home,{attributes:true,attributeFilter:['class']});document.querySelectorAll('dialog').forEach(d=>new MutationObserver(refresh).observe(d,{attributes:true,attributeFilter:['open']}));document.addEventListener('visibilitychange',refresh);reduce.addEventListener?.('change',refresh);
})();
