const $=id=>document.getElementById(id);
let mine=[];
// imported=true: 7 masakan awal sudah dipindah ke Firestore
let imported=false;
const foods=()=>{const l=imported?mine:demo.concat(mine);return l.length?l:demo};

function el(tag,props={},...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e}
function plate(f,cls,video){
  let inner;
  if(video&&f.video) inner=el('video',{className:'food',src:f.video,autoplay:true,muted:true,loop:true,playsInline:true});
  else if(f.photo) inner=el('img',{className:'food',src:f.photo,alt:f.name});
  else inner=el('span',{className:'food',textContent:f.emoji});
  return el('div',{className:'plate '+cls},inner);
}

let cur=0;
function hero(){
  const f=foods()[cur%foods().length];
  $('hName').textContent=f.name;$('hDesc').textContent=f.desc;
  $('tilt').replaceChildren(plate(f,'big drop',true));
}
$('next').onclick=()=>{cur++;hero()};
$('stage').onpointermove=e=>{const r=$('stage').getBoundingClientRect();
  $('tilt').style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*30}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*30}deg)`};
$('stage').onpointerleave=()=>$('tilt').style.transform='';


