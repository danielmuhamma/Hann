const $=id=>document.getElementById(id);
const say=t=>$('msg').textContent=t;
let timer;
function toast(t,bad){const el=$('toast');el.textContent=t;el.className='show'+(bad?' bad':'');clearTimeout(timer);timer=setTimeout(()=>el.className='',3000)}
function view(name){
  ['input','gallery'].forEach(v=>$(v).hidden=v!==name);
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===name));
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
async function shrink(file){
  const img=await createImageBitmap(file), s=Math.min(1,600/Math.max(img.width,img.height));
  const c=Object.assign(document.createElement('canvas'),{width:img.width*s,height:img.height*s});
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return c.toDataURL('image/webp',.82);
}
if(!firebaseConfig) say('Firebase belum disambung. Isi js/firebase-config.js dulu.');
else{
  firebase.initializeApp(firebaseConfig);
  const auth=firebase.auth(), menu=firebase.firestore().collection('menu');
  let stop, editing=null;
  const form=$('form'), el=(tag,props)=>Object.assign(document.createElement(tag),props);
  const btn=(text,fn,cls='')=>el('button',{textContent:text,type:'button',onclick:fn,className:'btn '+cls});
  function reset(){editing=null;form.reset();form.photo.required=true;$('cancel').hidden=true}
  $('cancel').onclick=reset;
  auth.onAuthStateChanged(u=>{
    $('login').hidden=!!u;$('panel').hidden=!u;
    if(stop) stop();
    if(u) stop=menu.onSnapshot(s=>{
      $('import').hidden=s.docs.some(d=>d.id==='_meta');
      $('list').replaceChildren(...s.docs.filter(d=>d.id!=='_meta').map(d=>{
        const f=d.data(), card=el('article',{className:'card'}), actions=el('div',{className:'actions'});
        const edit=btn('Edit',()=>{editing=d.ref;form.elements.name.value=f.name;form.elements.desc.value=f.desc;
          form.photo.required=false;$('cancel').hidden=false;view('input');toast('Sedang edit. Foto boleh dikosongkan.');scrollTo(0,0)});
        const del=btn('Hapus',()=>{if(del.textContent==='Hapus'){del.textContent='Tekan lagi';return}
          d.ref.delete().then(()=>toast('Masakan dihapus.'),()=>toast('Tidak dibenarkan memadam.',true))},'danger');
        actions.append(edit,del);
        card.append(el('img',{src:f.photo,alt:f.name,loading:'lazy'}),el('h3',{textContent:f.name}),el('p',{textContent:f.desc}),actions);
        return card;
      }));
    });
  });
  $('import').onclick=()=>{
    const batch=firebase.firestore().batch();
    demo.forEach((f,i)=>batch.set(menu.doc('awal-'+(i+1)),f));
    batch.set(menu.doc('_meta'),{imported:true});
    batch.commit().then(()=>toast('7 masakan dipindahkan.'),()=>toast('Gagal. Semak Rules dan UID.',true));
  };
  $('login').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);
    auth.signInWithEmailAndPassword(d.get('email'),d.get('pass')).then(()=>say(''),()=>say('Email atau kata laluan salah.'))};
  form.onsubmit=async e=>{e.preventDefault();
    const d=new FormData(form), file=d.get('photo');
    toast('Menyimpan...');
    try{
      const data={name:d.get('name'),desc:d.get('desc')};
      if(file.size) data.photo=await shrink(file);
      await (editing?editing.update(data):menu.add(data));
      reset();toast('✓ Berhasil disimpan');
    }catch(x){toast('Gagal simpan. Semak foto dan akaun.',true)}
  };
  $('out').onclick=()=>auth.signOut();
}
