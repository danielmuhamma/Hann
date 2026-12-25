const W=180;let items=[],offset=0,paused=false,last=0;
function buildBelt(){
  const n=foods().length, count=n*Math.ceil((innerWidth/W+2)/n);
  items=Array.from({length:count},(_,i)=>{
    const f=foods()[i%n];
    const b=el('button',{className:'item'},plate(f,''),el('b',{textContent:f.name}));
    b.onclick=()=>{
      const same=b.classList.contains('on');
      items.forEach(x=>x.classList.remove('on'));
      paused=!same;
      if(same){$('info').textContent='Tekan mana-mana pinggan untuk hentikan dan baca ceritanya.';return}
      b.classList.add('on');
      $('info').replaceChildren(el('h3',{textContent:f.name}),el('p',{textContent:f.desc}));
      cur=i%n;hero();
    };
    return b;
  });
  paused=false;$('belt').replaceChildren(...items);
}
function move(t){
  if(!paused) offset+=Math.min(t-last,50)*.06;
  last=t;
  const total=items.length*W, mid=$('belt').clientWidth/2;
  items.forEach((b,i)=>{
    const x=(i*W+offset)%total-W;
    // k: 1 = tepat di bawah lampu, 0 = di luar sorotan
    const k=Math.max(0,1-Math.abs(x+W/2-mid)/(W*1.3));
    b.style.transform=`translate(${x}px,${-24*k}px) scale(${.86+.36*k})`;
    b.style.filter=`brightness(${.45+.6*k}) sepia(${.12*k})`;
    b.style.zIndex=1+Math.round(k*10);
  });
  requestAnimationFrame(move);
}

