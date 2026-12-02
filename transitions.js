/* V6: transition geometry comes exclusively from untransformed layout. */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const configs={home:['.topline','.hero-type','.hero-photos','.opening-bottom'],works:['.topline','.scene-cue','.gallery-core','.gallery-foot'],archive:['.topline','.scene-cue','.archive-tabs','.gallery-core','.gallery-foot'],journey:['.topline','.scene-cue','.journey-visual','.journey-nav'],research:['.scene-cue','.map-caption','.constellation','.topic-read'],protocol:['.protocol-intro','.protocol-layout','.protocol-next'],'research-detail':['.reading-head','.notelist','.miniinteractive','.evidence-set'],writing:['.topline','.scene-cue','.publication-scene','.journey-nav'],reflection:['.scene-cue','.reflection-shift','h3','.shift-text','.scene-detail-jump'],'reflection-detail':['.reading-head','.evidence-set']};
const clamp=n=>Math.max(0,Math.min(1,n));const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
function top(e){let y=0;for(let n=e;n;n=n.offsetParent)y+=n.offsetTop;return y;}
const groups=[...document.querySelectorAll('main>section')].map(s=>{let nodes=(configs[s.id]||['h2','p','.outline']).flatMap(sel=>[...s.querySelectorAll(':scope > '+sel)]);nodes=[...new Set(nodes)];nodes.forEach(n=>n.classList.add('v5-motion-part'));return {s,nodes}});
let queued=false;function update(){queued=false;const y=scrollY,head=document.querySelector('header').offsetHeight,bottom=y+innerHeight,start=y+head,H=Math.max(1,innerHeight-head),off=reduce.matches||document.body.classList.contains('motion-off');const updates=[];
 for(const {s,nodes} of groups){const st=top(s),sb=st+s.offsetHeight,long=s.offsetHeight>H+32||s.classList.contains('reading-zone');
 if(sb<start-200||st>bottom+200)continue;
 nodes.forEach((n,i)=>{let enter,exit;const lag=Math.min(i,3)*.025;
 if(long){const nt=top(n);enter=ease((bottom-nt)/(H*.25));exit=1;}else{enter=ease((bottom-st)/(H*.62)-lag);exit=ease((sb-start)/(H*.55)-(nodes.length-i-1)*.014);}
 const alpha=off?1:Math.max(.35,Math.min(enter,exit)),shift=off||long?0:(1-enter)*(28+i*4)-(1-exit)*(20+i*3);updates.push([n,alpha,shift]);});}
 for(const [n,a,s] of updates){n.style.setProperty('--v5-alpha',a.toFixed(3));n.style.setProperty('--v5-shift',s.toFixed(2)+'px');}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduce.addEventListener?.('change',schedule);document.querySelector('#motion')?.addEventListener('click',schedule);schedule();})();
