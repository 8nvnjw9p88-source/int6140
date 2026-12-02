/* V6: one scroll owner, stable layout stops, native long reading. */
(()=>{
const fine=matchMedia('(pointer:fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const header=()=>document.querySelector('header').offsetHeight;
const max=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
const clamp=y=>Math.max(0,Math.min(max(),y));
function layoutTop(e){let y=0;for(let n=e;n;n=n.offsetParent)y+=n.offsetTop;return y;}
function metrics(){const h=header(),view=innerHeight-h;return [...document.querySelectorAll('main>section')].map(e=>{const top=clamp(layoutTop(e)-h),bottom=clamp(layoutTop(e)+e.offsetHeight-innerHeight);return {e,top,end:Math.max(top,bottom),long:bottom-top>32,view};});}
const write=y=>window.scrollTo({top:clamp(y),behavior:'instant'});
let frame=0,moving=false,guard=false,lastWheel=-Infinity,total=0,dirBefore=0,activeDir=0,reverse=0;
function cancel(){cancelAnimationFrame(frame);moving=false;guard=false;total=0;reverse=0;}
function animate(y,dir=0){cancelAnimationFrame(frame);const from=scrollY,to=clamp(y),start=performance.now(),distance=Math.abs(to-from);total=0;reverse=0;activeDir=dir;guard=!!dir;moving=true;const duration=Math.min(720,Math.max(330,420+distance*.23));if(distance<2||reduced.matches||document.body.classList.contains('motion-off')){write(to);moving=false;return;}function tick(now){const t=Math.min(1,(now-start)/duration),p=1-Math.pow(1-t,3);write(from+(to-from)*p);if(t<1)frame=requestAnimationFrame(tick);else{write(to);moving=false;}}frame=requestAnimationFrame(tick);}
window.INT6140Navigate=(id,smooth=true)=>{let e=document.getElementById(id);if(!e)return;cancel();let y=layoutTop(e)-header();if(smooth)animate(y);else write(y);};
function nested(e,dir){for(let n=e.target;n&&n!==document.body;n=n.parentElement){const s=getComputedStyle(n);if(/auto|scroll/.test(s.overflowY)&&n.scrollHeight>n.clientHeight+3){if(dir>0?n.scrollTop+n.clientHeight<n.scrollHeight-2:n.scrollTop>2)return true;}}return false;}
window.addEventListener('wheel',e=>{
 if(!fine.matches||reduced.matches||document.body.classList.contains('motion-off')||document.querySelector('dialog[open]')||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.cancelable)return;
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);if(!dy)return;const dir=Math.sign(dy),now=performance.now(),gap=now-lastWheel;lastWheel=now;
 // A sustained reverse gesture can interrupt; tiny momentum tails cannot.
 if(moving||guard&&gap<145){e.preventDefault();if(activeDir&&dir!==activeDir){reverse+=Math.abs(dy);if(reverse>=65){const amount=reverse;cancel();total=amount;}}else reverse=0;if(moving||guard)return;}
 if(guard){guard=false;total=0;reverse=0;}
 if(nested(e,dir))return;
 if(gap>=450||dir!==dirBefore)total=0;dirBefore=dir;
 const m=metrics(),y=scrollY;let i=0;for(let k=0;k<m.length;k++){if(m[k].top<=y+3)i=k;else break;}const c=m[i];if(!c)return;
 // A reading zone is never dragged back to its start. Travel freely inside it.
 if(c.long&&dir>0&&y<c.end-3){total=0;if(y+dy<c.end-1)return;e.preventDefault();animate(c.end,dir);return;}
 if(c.long&&dir<0&&y>c.top+3){total=0;if(y+dy>c.top+1)return;e.preventDefault();animate(c.top,dir);return;}
 let dest;if(dir>0){if(i===m.length-1){return;}dest=m[i+1].top;}
 else if(y>c.top+5){dest=c.top;}else{if(i===0)return;const prev=m[i-1];dest=prev.long?prev.end:prev.top;}
 if(Math.abs(dest-y)<2)return;
 e.preventDefault();total+=Math.abs(dy);if(total>=12)animate(dest,dir);
},{passive:false});
// Native scrollbars, keyboard, accessibility and touch remain independent.
document.addEventListener('pointerdown',e=>{if(e.target.closest('a[href^="#"]')||e.clientX>=document.documentElement.clientWidth-6)cancel();},true);
window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))cancel();});
window.addEventListener('resize',cancel);window.addEventListener('touchstart',cancel,{passive:true});document.querySelector('#motion')?.addEventListener('click',cancel);
})();
