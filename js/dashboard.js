function save(){try{localStorage.setItem('menu',JSON.stringify(mine));return true}catch(e){return false}}
function refresh(){
  cur=0;hero();buildBelt();
  $('list').replaceChildren(...mine.map((f,i)=>{
    const del=el('button',{textContent:'Hapus',type:'button'});
    del.onclick=()=>{mine.splice(i,1);save();refresh()};
    return el('div',{className:'row'},el('span',{textContent:f.name}),del);
  }));
}
async function shrink(file){
  const img=await createImageBitmap(file), s=Math.min(1,600/Math.max(img.width,img.height));
  const c=el('canvas',{width:img.width*s,height:img.height*s});
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return c.toDataURL('image/webp',.82);
}
$('form').onsubmit=async e=>{
  e.preventDefault();
  const d=new FormData(e.target);
  try{
    mine.push({name:d.get('name'),desc:d.get('desc'),video:d.get('video').trim(),photo:await shrink(d.get('photo'))});
  }catch(x){$('msg').textContent='Foto tidak boleh dibaca. Cuba JPG atau PNG.';return}
  $('msg').textContent=save()?'Masakan disimpan.':'Dipaparkan, tetapi tidak tersimpan (storan penuh atau disekat).';
  e.target.reset();refresh();
};
$('open').onclick=()=>$('dash').showModal();
$('close').onclick=()=>$('dash').close();
refresh();
requestAnimationFrame(move);
