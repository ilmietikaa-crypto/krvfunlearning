// Lapisan Firebase Realtime Database (SDK resmi dari CDN Google).
const V='https://www.gstatic.com/firebasejs/10.12.2/';
let ready;
export const configured = () => !!(window.KUROVIA_FIREBASE?.apiKey && window.KUROVIA_FIREBASE?.databaseURL);
export function store(){
 if(!configured()) return Promise.reject(new Error('Firebase belum dikonfigurasi.'));
 return ready ||= (async()=>{
  const [a,au,d]=await Promise.all(['app','auth','database'].map(m=>import(`${V}firebase-${m}.js`)));
  const app=a.initializeApp(window.KUROVIA_FIREBASE); const auth=au.getAuth(app);
  await au.setPersistence(auth,au.browserSessionPersistence); // tiap tab = peserta sendiri
  await auth.authStateReady?.(); const user=auth.currentUser||(await au.signInAnonymously(auth)).user;
  const db=d.getDatabase(app); let offset=0; d.onValue(d.ref(db,'.info/serverTimeOffset'),s=>offset=s.val()||0);
  return { uid:user.uid, now:()=>Date.now()+offset, stamp:d.serverTimestamp,
   get:async p=>(await d.get(d.ref(db,p))).val(), set:(p,v)=>d.set(d.ref(db,p),v), update:(p,v)=>d.update(d.ref(db,p),v),
   on:(p,cb,err)=>d.onValue(d.ref(db,p),s=>cb(s.val()),e=>err?.(e)) };
 })().catch(e=>{ready=null;throw e});
}
