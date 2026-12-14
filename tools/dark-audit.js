(async()=>{
const l=document.querySelector('link[href*=inach_assets]');if(!/585209e/.test(l.href)){l.href='https://cdn.jsdelivr.net/gh/WESSELKRAMER/inach_assets@585209e3d7104764068b10113caab7a0686c3b81/dist/inach.min.css';await new Promise(r=>setTimeout(r,2000));}
document.documentElement.classList.add('is-dark');document.dispatchEvent(new Event('inach:theme'));
await new Promise(r=>setTimeout(r,1500));
const P=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):null};
const lum=([r,g,b])=>{const f=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const con=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function bg(e){let img=null;while(e&&e!==document.documentElement){const cs=getComputedStyle(e);if(cs.backgroundImage!=='none'&&!img)img=e.className;const c=P(cs.backgroundColor);if(c&&(c.length<4||c[3]>.5))return {c:c.slice(0,3),el:e.className,img};e=e.parentElement}return {c:P(getComputedStyle(document.body).backgroundColor).slice(0,3),el:'body',img}}
const out=[],seen=new Set();
document.querySelectorAll('main *, footer *').forEach(e=>{
 if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1))return;
 const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity===0)return;
 const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
 const fc=P(cs.color);if(!fc)return; if(fc[3]!==undefined&&fc[3]<.3)return;
 const b=bg(e);const k=con(fc.slice(0,3),b.c);
 if(k<3){const key=e.className+'|'+b.el;if(seen.has(key))return;seen.add(key);out.push(`${k.toFixed(1)} ${e.tagName}.${(e.className||'').toString().slice(0,40)} "${e.textContent.trim().slice(0,30)}" color ${cs.color} on ${b.el.toString().slice(0,40)} ${b.c}${b.img?' (img:'+String(b.img).slice(0,25)+')':''}`)}
});

return out.slice(0,60);
})()
