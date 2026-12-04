import {$,$$,esc,tx,sample,shuffle,CHARS,charImg,EMBLEMS,emblem,load,save,confetti,beep} from './core.js';
import {QUESTIONS,VOCAB,BAB} from '../data/bank.js';
import {picture} from './art.js';
import {store,configured} from './store.js';

const ALL = () => [...QUESTIONS, ...VOCAB.filter(v=>v.gambar).map((v,i)=>{ const o=sample(VOCAB.filter(x=>x.gambar&&x.ar!==v.ar),3).map(x=>x.ar); return {id:'PIC-'+v.id,bab:BAB[v.bab],kategori:'gambar',pertanyaan:'Kosakata Arab untuk gambar ini adalah ...',gambar:v.gambar,jawaban:v.ar,pilihan:[v.ar,...o],penjelasan:`${v.ar} berarti ${v.arti}.`,kesulitan:'easy'}})];
const SLOTS=['A','B']; const L=['A','B','C','D'];
let offs=[],ivs=[];
export function leaveBattle(){offs.forEach(f=>f());offs=[];ivs.forEach(clearInterval);ivs=[]}
const fail=(root,msg)=>{root.innerHTML=`<section class="arena scene"><div class="parch"><h1>Battle Arena</h1><p class="warn">${esc(msg)}</p><a class="btn" href="#/battle">Kembali</a></div></section>`};
const errText=e=>/permission|PERMISSION/.test(e?.message||e?.code||'')?'Akses ditolak database. Periksa Security Rules, atau kamu bukan pemilik room ini.':(e?.message||'Terjadi kesalahan jaringan.');

export function battleHome(root){
 const ok=configured();
 root.innerHTML=`<section class="arena scene"><h1 class="sign">Battle Arena</h1><p class="lead">Dua kelompok, satu soal, adu tepat dan cepat.</p>
 ${ok?'':`<div class="parch notice"><h2>Multiplayer belum aktif</h2><p>Isi konfigurasi Firebase di berkas <code>config.js</code>, lalu deploy ulang. Langkahnya ada di <code>README.md</code>. Delapan permainan solo tetap bisa dimainkan.</p></div>`}
 <div class="doors"><form class="door host" id="mk"><img src="assets/ui/crown.webp" alt=""><h2>Guru / Host</h2>
  <label>Jumlah soal <select name="n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label>
  <label>Bab <select name="bab"><option value="0">Semua bab</option>${Object.entries(BAB).map(([k,v])=>`<option value="${k}">${esc(v.replace(/ \(.*/,''))}</option>`).join('')}</select></label>
  <label>Waktu per soal <select name="dur"><option value="20">20 detik</option><option value="30" selected>30 detik</option><option value="45">45 detik</option></select></label>
  <button class="btn big" ${ok?'':'disabled'}>Buat Room</button></form>
 <form class="door join" id="jn"><img src="assets/ui/shield.webp" alt=""><h2>Kelompok</h2><label>Kode room <input name="code" maxlength="5" required autocapitalize="characters" placeholder="ABCDE"></label>
  <button class="btn big alt" ${ok?'':'disabled'}>Gabung</button></form></div><p id="msg" class="warn" role="alert"></p></section>`;
 $('#mk').onsubmit=async e=>{e.preventDefault(); const f=new FormData(e.target), btn=$('button',e.target); btn.disabled=true;
  try{ const db=await store(); let code; for(let i=0;i<8;i++){code=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join(''); if(!await db.get(`rooms/${code}/meta`))break}
   const bab=+f.get('bab'); const list=sample(ALL().filter(q=>!bab||q.bab===BAB[bab]),+f.get('n'));
   const bonus=sample(list.map((_,i)=>i),Math.max(1,Math.floor(list.length/5)));
   await db.set(`rooms/${code}/meta`,{hostUid:db.uid,createdAt:db.stamp()});
   await db.set(`rooms/${code}/secret`,{deck:list.map((q,i)=>({id:q.id,options:shuffle(q.pilihan),bonus:bonus.includes(i)}))});
   await db.set(`rooms/${code}/state`,{phase:'lobby',index:0,total:list.length,duration:+f.get('dur')});
   location.hash=`#/host/${code}`;
  }catch(er){$('#msg').textContent=errText(er);btn.disabled=false} };
 $('#jn').onsubmit=e=>{e.preventDefault();location.hash=`#/play/${new FormData(e.target).get('code').trim().toUpperCase()}`};
}

// Berlangganan data room dan gambar ulang saat berubah.
async function watch(root,code,paths,draw){
 leaveBattle(); root.innerHTML='<section class="arena scene"><p class="loading">Menghubungkan ke arena…</p></section>';
 if(!/^[A-Z0-9]{5}$/.test(code)) return fail(root,'Kode room harus 5 karakter.');
 const here=location.hash;
 try{ const db=await store(); const meta=await db.get(`rooms/${code}/meta`); if(location.hash!==here)return;
  if(!meta) return fail(root,`Room ${code} tidak ditemukan.`);
  const R={meta,teams:null,state:null}; const got=new Set(); let queued=false;
  const redraw=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;if(location.hash===here&&got.size>=2)draw(db,R)})};
  for(const p of paths) offs.push(db.on(`rooms/${code}/${p}`,v=>{R[p]=v;got.add(p);redraw()},e=>fail(root,errText(e))));
  return {db,R,redraw};
 }catch(e){fail(root,errText(e))}
}
const teamsOf=R=>SLOTS.map(s=>R.teams?.[s]?{slot:s,...R.teams[s],members:Object.values(R.teams[s].members||{})}:null);
const sc=(R,s)=>R.state?.scores?.[s]||{score:0,correct:0,wrong:0};
const teamCard=(t,s,extra='')=>t?`<article class="team t-${s}">${emblem(t.emblem)}<h2>${esc(t.name)}</h2>${charImg(t.char,'idle')}<p><b>${t.members.length}</b> anggota</p><ul>${t.members.map(m=>`<li>${esc(m)}${m===t.rep?' <em>perwakilan</em>':''}</li>`).join('')}</ul><p class="ready ${t.ready?'on':''}">${t.ready?'Siap':'Belum siap'}</p>${extra}</article>`:`<article class="team t-${s} empty"><h2>Kelompok ${s}</h2><p>Menunggu bergabung…</p></article>`;
const scoreboard=R=>`<div class="versus">${teamsOf(R).map((t,i)=>{const s=SLOTS[i];return `<div class="side t-${s}">${charImg(t?.char,'idle')}<div>${emblem(t?.emblem)}<b>${esc(t?.name||'Kelompok '+s)}</b><strong>${sc(R,s).score}</strong>${R.state.phase==='question'?`<small>${R.state.answered?.[s]?'Sudah menjawab':'Berpikir…'}</small>`:''}</div></div>`}).join('<span class="vs">VS</span>')}</div>`;
function questionView(R,{buttons=false}={}){ const st=R.state,q=st.q,rv=st.reveal;
 return `<p class="progress">Soal ${st.index+1} dari ${st.total}${st.bonus?' · <b class="bonus">Tantangan Bonus +50</b>':''}</p><div class="timer"><div id="tbar"></div><span id="tnum"></span></div>
 <div class="qbox">${q.picture?`<div class="pic">${picture(q.picture)}</div>`:''}<h2 class="question">${tx(q.prompt)}</h2></div>
 <div class="opts">${Object.values(q.options).map((o,i)=>`<${buttons?'button':'div'} class="choice o${i} ${rv?(rv.correct===i?'right':'dim'):''}" data-i="${i}"><span class="letter">${L[i]}</span>${tx(o)}</${buttons?'button':'div'}>`).join('')}</div>
 ${rv?`<p class="why"><b>Pembahasan:</b> ${tx(rv.explain)}</p><div class="gains">${teamsOf(R).map((t,i)=>{const r=rv.results?.[SLOTS[i]];return `<span class="${r?.ok?'ok':'no'}">${esc(t?.name||SLOTS[i])}: ${r?.choice>=0?L[r.choice]:'tidak menjawab'} · +${r?.points||0}</span>`}).join('')}</div>`:''}`; }
function clock(db,R,onZero){ ivs.forEach(clearInterval);ivs=[]; if(R.state.phase!=='question'){const b=$('#tbar');if(b)b.style.width='0';return}
 const tick=()=>{const st=R.state,l=Math.max(0,st.duration-(db.now()-st.startedAt)/1000);const b=$('#tbar'),n=$('#tnum');if(b){b.style.width=Math.min(100,l/st.duration*100)+'%';b.classList.toggle('low',l<8)}if(n)n.textContent=Math.ceil(Math.min(l,st.duration));if(l<=0&&onZero){ivs.forEach(clearInterval);onZero()}};
 ivs.push(setInterval(tick,200));tick(); }
function finalView(R){ const t=teamsOf(R),a=sc(R,'A'),b=sc(R,'B'); const win=a.score===b.score?null:a.score>b.score?0:1;
 const order=win===1?[1,0]:[0,1];
 return `<h1 class="sign">${win===null?'Seri! Dua-duanya hebat':'Pemenang: '+esc(t[win]?.name)}</h1><div class="podium">${order.map((i,rank)=>{const s=sc(R,SLOTS[i]),tot=R.state.total;const first=win===null||rank===0;
 return `<div class="step ${first?'first':'second'}">${charImg(t[i]?.char,first?'victory':'sad')}<div class="block">${emblem(t[i]?.emblem)}<h2>${esc(t[i]?.name)}</h2><strong>${s.score}</strong><dl><dt>Benar</dt><dd>${s.correct}</dd><dt>Salah / kosong</dt><dd>${s.wrong}</dd><dt>Ketepatan</dt><dd>${tot?Math.round(s.correct/tot*100):0}%</dd><dt>Rata-rata waktu jawab benar</dt><dd>${s.correct?(s.time/s.correct/1000).toFixed(1)+' dtk':'-'}</dd><dt>Bonus kecepatan</dt><dd>${s.speed||0}</dd><dt>Bonus tantangan</dt><dd>${s.challenge||0}</dd></dl></div></div>`}).join('')}</div>
 <p class="center">Selisih skor ${Math.abs(a.score-b.score)} · ${R.state.total} soal</p>`; }

export async function hostPage(root,code){
 let deck,busy=false,celebrated=false;
 const ctx=await watch(root,code,['teams','state'],draw); if(!ctx)return;
 const {db,R}=ctx; if(R.meta.hostUid!==db.uid) return fail(root,'Hanya tab yang membuat room ini yang bisa menjadi host.');
 deck=Object.values((await db.get(`rooms/${code}/secret/deck`))||{}); ctx.redraw();
 const bank=ALL(); const base=`rooms/${code}`;
 const guard=f=>async()=>{if(busy)return;busy=true;try{await f()}catch(e){alert(errText(e))}busy=false};
 async function ask(i){ const d=deck[i],q=bank.find(q=>q.id===d.id);
  await db.update(`${base}/state`,{phase:'question',index:i,qkey:'q'+i,bonus:d.bonus,q:{prompt:q.pertanyaan,options:Object.values(d.options),picture:q.gambar||null},startedAt:db.stamp(),answered:null,reveal:null,scores:R.state.scores||{A:{score:0,correct:0,wrong:0,time:0,speed:0,challenge:0},B:{score:0,correct:0,wrong:0,time:0,speed:0,challenge:0}}}); }
 const reveal=guard(async()=>{ const st=R.state; if(st.phase!=='question')return; const d=deck[st.index],q=bank.find(q=>q.id===d.id); const correct=Object.values(d.options).indexOf(q.jawaban);
  const ans=(await db.get(`${base}/answers/${st.qkey}`))||{}; const scores=structuredClone(st.scores), results={};
  for(const s of SLOTS){ const a=ans[s]; const ms=a?a.at-st.startedAt:Infinity; const ok=!!a&&a.choice===correct&&ms<=st.duration*1000+1500;
   const speed=ok?Math.round(50*Math.max(0,Math.min(1,1-ms/(st.duration*1000)))):0, ch=ok&&d.bonus?50:0, pts=ok?100+speed+ch:0; const x=scores[s];
   x.score+=pts;x.speed+=speed;x.challenge+=ch; ok?(x.correct++,x.time+=Math.max(0,ms)):x.wrong++; results[s]={choice:a?a.choice:-1,ok,points:pts}; }
  await db.update(`${base}/state`,{phase:'reveal',scores,reveal:{correct,explain:q.penjelasan,results}}); });
 const finish=guard(async()=>{ const t=teamsOf(R); await db.update(`${base}/state`,{phase:'ended'});
  const rec={at:db.stamp(),total:R.state.total}; SLOTS.forEach((s,i)=>rec[s]={name:t[i].name,char:t[i].char,emblem:t[i].emblem,score:sc(R,s).score,correct:sc(R,s).correct});
  if(!await db.get(`results/${code}`)) await db.set(`results/${code}`,rec); save({battles:load().battles+1}); });
 async function collect(){ if(R.state.phase!=='question')return; const st=R.state;
  const ans=(await db.get(`${base}/answers/${st.qkey}`))||{}; if(R.state.phase!=='question'||R.state.index!==st.index)return;
  const flags={A:!!ans.A,B:!!ans.B}; if(flags.A!==!!st.answered?.A||flags.B!==!!st.answered?.B) await db.update(`${base}/state`,{answered:flags});
  if(flags.A&&flags.B) reveal(); }
 let ansOff,ansIdx=-1;
 function draw(){ const st=R.state; if(!st||!deck)return; const t=teamsOf(R);
  if(st.phase==='question'&&ansIdx!==st.index){ansOff?.();ansIdx=st.index;ansOff=db.on(`${base}/answers/${st.qkey}`,()=>collect());offs.push(ansOff)}
  const link=location.href.split('#')[0];
  let body;
  if(st.phase==='lobby'){ const ready=t.every(x=>x?.ready);
   body=`<div class="codeplate">Kode room <strong id="code">${code}</strong><small>Buka ${esc(link)} lalu pilih Battle Arena</small></div><div class="lobby">${t.map((x,i)=>teamCard(x,SLOTS[i],x?`<button class="mini" data-kick="${SLOTS[i]}">Keluarkan</button>`:'')).join('<span class="vs">VS</span>')}</div><button class="btn big" id="go" ${ready?'':'disabled'}>${ready?'Mulai Pertandingan':'Menunggu dua kelompok siap'}</button>`; }
  else if(st.phase==='ended') body=finalView(R)+'<a class="btn" href="#/leaderboard">Lihat Leaderboard</a>';
  else body=scoreboard(R)+questionView(R)+`<div class="controls">${st.phase==='question'?'<button class="btn" id="rev">Tutup & Buka Jawaban</button>':st.index+1<st.total?'<button class="btn big" id="nx">Soal Berikutnya</button>':'<button class="btn big" id="end">Umumkan Pemenang</button>'}</div>`;
  root.innerHTML=`<section class="arena scene host"><header class="hud"><a class="back" href="#/battle">Keluar</a><b>Panel Host · ${code}</b><a class="btn alt" target="_blank" href="#/screen/${code}" id="proj">Buka Layar Proyektor</a></header><p class="note">Biarkan tab ini terbuka selama pertandingan.</p>${body}</section>`;
  $('#go')?.addEventListener('click',guard(()=>ask(0))); $('#rev')?.addEventListener('click',reveal); $('#nx')?.addEventListener('click',guard(()=>ask(R.state.index+1))); $('#end')?.addEventListener('click',finish);
  $$('[data-kick]').forEach(b=>b.onclick=guard(()=>db.set(`${base}/teams/${b.dataset.kick}`,null)));
  clock(db,R,reveal); if(st.phase==='ended'&&!celebrated){celebrated=true;confetti(120)} }
}

export async function screenPage(root,code){
 let celebrated=false;
 const ctx=await watch(root,code,['teams','state'],(db,R)=>{ const st=R.state; if(!st)return; const t=teamsOf(R);
  const body=st.phase==='lobby'?`<div class="codeplate">Gabung dengan kode <strong>${code}</strong><small>${esc(location.host)} → Battle Arena</small></div><div class="lobby">${t.map((x,i)=>teamCard(x,SLOTS[i])).join('<span class="vs">VS</span>')}</div>`
   :st.phase==='ended'?finalView(R):scoreboard(R)+`<div class="trail">${Array.from({length:st.total},(_,i)=>`<i class="${i<st.index||st.phase==='reveal'&&i===st.index?'done':i===st.index?'now':''}"></i>`).join('')}</div>`+questionView(R);
  root.innerHTML=`<section class="arena scene screen">${body}<button class="mini fs" id="fs">Layar penuh</button></section>`;
  $('#fs').onclick=()=>document.documentElement.requestFullscreen?.(); clock(db,R); if(st.phase==='ended'&&!celebrated){celebrated=true;confetti(140)} });
}

export async function playPage(root,code){
 let lastKey='',mine=null,draft={name:'',members:'',rep:'',char:load().char,emblem:'star'};
 const ctx=await watch(root,code,['teams','state'],draw); if(!ctx)return; const {db,R}=ctx; const base=`rooms/${code}`;
 function draw(){ const st=R.state; if(!st)return; const t=teamsOf(R); const me=t.find(x=>x?.uid===db.uid);
  if(!me){ if(st.phase!=='lobby')return fail(root,'Pertandingan sudah dimulai.'); if(t.every(Boolean))return fail(root,'Room penuh: sudah ada dua kelompok.');
   if(lastKey==='form')return; lastKey='form';
   root.innerHTML=`<section class="arena scene phone"><h1>Daftarkan kelompok</h1><p>Room <b>${code}</b></p><form id="reg" class="parch">
   <label>Nama kelompok<input name="name" required maxlength="24"></label><label>Nama anggota (satu per baris)<textarea name="members" required rows="4" maxlength="400"></textarea></label>
   <label>Perwakilan (penjawab)<select name="rep" required></select></label>
   <fieldset><legend>Karakter kelompok</legend><div class="pick">${CHARS.map(c=>`<label><input type="radio" name="char" value="${c.id}" ${c.id===draft.char?'checked':''}>${charImg(c.id)}<span>${c.name}</span></label>`).join('')}</div></fieldset>
   <fieldset><legend>Emblem</legend><div class="pick em">${EMBLEMS.map(e=>`<label><input type="radio" name="emblem" value="${e}" ${e===draft.emblem?'checked':''}>${emblem(e)}</label>`).join('')}</div></fieldset>
   <p id="msg" class="warn" role="alert"></p><button class="btn big">Masuk Lobby</button></form></section>`;
   const f=$('#reg'),list=()=>f.members.value.split('\n').map(s=>s.trim().slice(0,30)).filter(Boolean).slice(0,10);
   f.members.oninput=()=>{const v=f.rep.value;f.rep.innerHTML=list().map(m=>`<option ${m===v?'selected':''}>${esc(m)}</option>`).join('')};
   f.onsubmit=async e=>{e.preventDefault();const members=list(),name=f.name.value.trim();if(!name||!members.length){$('#msg').textContent='Isi nama kelompok dan minimal satu anggota.';return}
    const data={uid:db.uid,name,members,rep:f.rep.value||members[0],char:new FormData(f).get('char'),emblem:new FormData(f).get('emblem'),ready:false};
    for(const s of SLOTS){ if(R.teams?.[s])continue; try{await db.set(`${base}/teams/${s}`,data);return}catch{} }
    $('#msg').textContent='Gagal bergabung. Room mungkin penuh atau sudah dimulai.'; };
   return; }
  mine=me.slot; const answeredKey=`kv-${code}-${st.index}`; let chosen=null; try{chosen=sessionStorage.getItem(answeredKey)}catch{}
  let body;
  if(st.phase==='lobby') body=`<div class="lobby">${t.map((x,i)=>teamCard(x,SLOTS[i])).join('<span class="vs">VS</span>')}</div><button class="btn big" id="rd">${me.ready?'Batalkan siap':'Kami Siap!'}</button><p class="center">Menunggu host memulai.</p>`;
  else if(st.phase==='ended') body=finalView(R);
  else { const r=st.reveal?.results?.[mine]; body=`<div class="mine">${charImg(me.char,st.phase==='reveal'?(r?.ok?'cheer':'sad'):'idle')}<div><b>${esc(me.name)}</b><span>${sc(R,mine).score} poin</span></div></div>${questionView(R,{buttons:true})}<p id="msg" class="center" aria-live="polite">${st.phase==='reveal'?(r?.ok?'Jawaban benar!':'Belum tepat. Baca pembahasannya.'):chosen!==null?'Jawaban terkirim. Tunggu hasilnya.':'Pilih satu jawaban.'}</p>`; }
  root.innerHTML=`<section class="arena scene phone">${body}</section>`; lastKey=st.phase;
  $('#rd')?.addEventListener('click',()=>db.set(`${base}/teams/${mine}/ready`,!me.ready).catch(e=>alert(errText(e))));
  if(st.phase==='question'){ const bs=$$('button.choice');
   if(chosen!==null)bs.forEach(b=>{b.disabled=true;if(b.dataset.i===chosen)b.classList.add('picked')});
   bs.forEach(b=>b.onclick=async()=>{bs.forEach(x=>x.disabled=true);b.classList.add('picked');
    try{await db.set(`${base}/answers/${st.qkey}/${mine}`,{choice:+b.dataset.i,at:db.stamp()});try{sessionStorage.setItem(answeredKey,b.dataset.i)}catch{} $('#msg').textContent='Jawaban terkirim. Tunggu hasilnya.'}
    catch(e){$('#msg').textContent='Jawaban tidak diterima (waktu habis atau sudah menjawab).'}}); }
  if(st.phase==='reveal')beep(st.reveal?.results?.[mine]?.ok);
  clock(db,R); }
}
