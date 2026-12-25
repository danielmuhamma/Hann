const $=id=>document.getElementById(id);
const say=t=>$('msg').textContent=t;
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
  const form=$('form'), btn=(text,fn)=>Object.assign(document.createElement('button'),{textContent:text,type:'button',onclick:fn});
  function reset(){editing=null;form.reset();form.photo.required=true;$('cancel').hidden=true}
  $('cancel').onclick=reset;
  auth.onAuthStateChanged(u=>{
    $('login').hidden=!!u;$('panel').hidden=!u;
    if(stop) stop();
    if(u) stop=menu.onSnapshot(s=>{
      $('import').hidden=s.docs.some(d=>d.id==='_meta');
      $('list').replaceChildren(...s.docs.filter(d=>d.id!=='_meta').map(d=>{
        const row=Object.assign(document.createElement('div'),{className:'row'});
        const name=Object.assign(document.createElement('span'),{textContent:d.data().name});
        const edit=btn('Edit',()=>{editing=d.ref;form.elements.name.value=d.data().name;form.elements.desc.value=d.data().desc;
          form.photo.required=false;$('cancel').hidden=false;say('Sedang edit. Foto boleh dikosongkan kalau tidak diganti.');form.scrollIntoView()});
        const del=btn('Hapus',()=>{if(del.textContent==='Hapus'){del.textContent='Tekan lagi';return}
          d.ref.delete().catch(()=>say('Tidak dibenarkan memadam.'))});
        row.append(name,edit,del);return row;
      }));
    });
  });
  $('import').onclick=()=>{
    const batch=firebase.firestore().batch();
    demo.forEach((f,i)=>batch.set(menu.doc('awal-'+(i+1)),f));
    batch.set(menu.doc('_meta'),{imported:true});
    batch.commit().then(()=>say('7 masakan dipindahkan.'),()=>say('Gagal. Semak Rules dan UID.'));
  };
  $('login').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);
    auth.signInWithEmailAndPassword(d.get('email'),d.get('pass')).then(()=>say(''),()=>say('Email atau kata laluan salah.'))};
  form.onsubmit=async e=>{e.preventDefault();
    const d=new FormData(form), file=d.get('photo');
    say('Menyimpan...');
    try{
      const data={name:d.get('name'),desc:d.get('desc')};
      if(file.size) data.photo=await shrink(file);
      await (editing?editing.update(data):menu.add(data));
      reset();say('Masakan disimpan.');
    }catch(x){say('Gagal simpan. Semak foto dan akaun.')}
  };
  $('out').onclick=()=>auth.signOut();
}
