// Setelah dapat video Hann: isi jumlah frame (assets/han/face-01.jpg dst, urut dari KIRI ke KANAN)
const FRAMES=23;
// Foto untuk efek exploded view (sementara pakai foto masakan)
const PHOTOS=[1,2,3,4,5].map(n=>`assets/han/act-${n}.webp`);
// posisi akhir tiap foto: [x,y] dari tengah layar
const SLOT=[[-.36,-.2],[.36,-.2],[-.24,.27],[.24,.27],[0,-.31]];

const face=document.getElementById('face');
let frames=[];
if(FRAMES){
  frames=Array.from({length:FRAMES},(_,i)=>Object.assign(new Image(),{src:`assets/han/face-${String(i+1).padStart(2,'0')}.webp`,alt:'Hann'}));
  face.append(frames[FRAMES>>1]);
}else{
  face.innerHTML='<svg viewBox="0 0 200 250" role="img" aria-label="Placeholder face"><ellipse cx="100" cy="115" rx="62" ry="76" fill="#f0c9a0"/><g id="feat" fill="#451A03"><circle cx="78" cy="105" r="6"/><circle cx="122" cy="105" r="6"/><path d="M80 148q20 16 40 0" stroke="#451A03" stroke-width="5" fill="none"/></g><text x="100" y="232" text-anchor="middle" fill="#f6e7cf" font-size="13">Foto Hann di sini</text></svg>';
}
// p: -1 (kiri) sampai 1 (kanan)
let target=0,now=0;
addEventListener('pointermove',e=>{const r=face.getBoundingClientRect();target=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/1.2)))});
(function turn(){
  now+=(target-now)*.12;
  if(frames.length){const f=frames[Math.round((now+1)/2*(FRAMES-1))];if(face.firstChild!==f)face.replaceChildren(f)}
  else document.getElementById('feat').style.transform=`translateX(${now*24}px)`;
  requestAnimationFrame(turn);
})();

document.querySelectorAll('.reveal').forEach(p=>{
  const s=p.textContent.split(' ').map(w=>Object.assign(document.createElement('span'),{textContent:w}));
  p.replaceChildren(...s.flatMap(x=>[x,' ']));
});
const box=document.getElementById('explode'),pin=box.firstElementChild;
const imgs=PHOTOS.map(src=>pin.appendChild(Object.assign(new Image(),{src,alt:'AI-generated illustration of Hann cooking'})));
function scroll(){
  document.querySelectorAll('.reveal').forEach(p=>{const on=p.getBoundingClientRect().top<innerHeight*.72;p.querySelectorAll('span').forEach((w,i)=>{w.style.transitionDelay=on?i*75+'ms':'0ms';w.classList.toggle('on',on)})});
  const r=box.getBoundingClientRect(),t=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)*1.4));
  imgs.forEach((m,i)=>{const [x,y]=SLOT[i],side=i%2?1:-1;
    m.style.transform=`translate(${x*innerWidth*t}px,${y*innerHeight*t}px) rotateY(${-x*60*t}deg) rotate(${side*(5*(1-t)*i+4*t)}deg) scale(${1.25-.35*t})`});
}
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);scroll();
