export const $ = (s, r=document) => r.querySelector(s);
export const $$ = (s, r=document) => [...r.querySelectorAll(s)];
export const esc = s => String(s??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]} return a; };
export const sample = (a,n) => shuffle(a).slice(0,n);
const AR = /[؀-ۿ]/;
// Bungkus teks Arab (termasuk di tengah kalimat Indonesia) dengan RTL dan font Arab.
export const tx = s => esc(s).replace(/[؀-ۿ]+(?:[ ]+[؀-ۿ]+)*/g, m=>`<bdi class="ar" dir="rtl" lang="ar">${m}</bdi>`);
export const isAr = s => AR.test(s);

export const CHARS = [
 ['zayn','Zayn','Petualang muda berjubah hijau yang selalu ingin tahu.'],
 ['layla','Layla','Penjelajah berhijab merah muda yang ramah dan teliti.'],
 ['rafi','Rafi','Penjelajah ceria yang tidak pernah kehabisan semangat.'],
 ['aisha','Aisha','Si cerdas berhijab krem yang gemar membaca.'],
 ['malik','Malik','Pemberani berjubah biru yang siap melindungi timnya.'],
 ['hana','Hana','Seniman kreatif berhijab mint dengan kuas ajaib.'],
 ['nunu','Nunu','Rubah krem mungil yang lincah mencari jawaban.'],
 ['bubu','Bubu','Naga mint kecil yang apinya hanya sehangat semangat.'],
 ['mimo','Mimo','Burung hantu berkacamata, penjaga catatan perjalanan.'],
 ['lumi','Lumi','Kelinci putih bersyal ungu yang gesit.'],
 ['piko','Piko','Kucing oranye jahil yang suka tantangan.'],
 ['tutu','Tutu','Beruang lembut yang selalu menyemangati teman.'],
 ['astra','Astra','Peri kecil pemilik tongkat bintang.'],
 ['kiko','Kiko','Roh bintang kuning yang bersinar saat kamu benar.'],
 ['fufu','Fufu','Roh awan empuk yang membawa ketenangan.'],
].map(([id,name,desc])=>({id,name,desc}));
export const charImg = (id,cls='') => { const c=CHARS.find(c=>c.id===id)||CHARS[0]; return `<img class="char ${cls}" src="assets/chars/${c.id}.webp" alt="${c.name}">`; };
export const EMBLEMS = ['star','crown','gem','shield','key','lantern','medal','trophy'];
export const emblem = (e,cls='') => `<img class="emblem ${cls}" src="assets/ui/${EMBLEMS.includes(e)?e:'star'}.webp" alt="emblem ${esc(e)}">`;

// localStorage hanya untuk preferensi & pencapaian di perangkat ini.
const KEY='kurovia';
const blank=()=>({char:'zayn',sound:true,xp:0,correct:0,played:{},best:{},streak:0,history:[],battles:0});
export const load=()=>{ try{return {...blank(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return blank()} };
export const save=p=>{ const s={...load(),...p}; try{localStorage.setItem(KEY,JSON.stringify(s))}catch{} return s; };

let ac;
export function beep(ok){ if(!load().sound) return; try{ ac ||= new AudioContext(); (ok?[523,659,784]:[220,165]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.12,ac.currentTime+i*.1);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+i*.1+.22);o.connect(g).connect(ac.destination);o.start(ac.currentTime+i*.1);o.stop(ac.currentTime+i*.1+.25)})}catch{} }
export function confetti(n=70){ const box=document.createElement('div');box.className='confetti';const c=['#FFD1BC','#BFE8D5','#DCD5F5','#CDE6F7','#F6C453','#EF8D8D'];
 box.innerHTML=Array.from({length:n},()=>`<i style="left:${Math.random()*100}%;background:${c[Math.random()*c.length|0]};animation-delay:${Math.random()*.8}s;animation-duration:${2+Math.random()*1.6}s"></i>`).join('');document.body.append(box);setTimeout(()=>box.remove(),4500); }
