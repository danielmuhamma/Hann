function refresh(){cur=0;hero();buildBelt()}
refresh();
requestAnimationFrame(move);
if(firebaseConfig&&window.firebase){
  firebase.initializeApp(firebaseConfig);
  firebase.firestore().collection('menu').onSnapshot(s=>{imported=s.docs.some(d=>d.id==='_meta');mine=s.docs.filter(d=>d.id!=='_meta').map(d=>d.data());refresh()},e=>console.warn(e));
}
