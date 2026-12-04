import {$,$$,esc,CHARS,charImg,load,save,confetti} from './core.js';
import {GAMES,gamePage,stopGame} from './games.js';
import {musicFor,initMusic} from './music.js';
const root=$('#app');
const home=()=>{const me=load();root.innerHTML=`<section class="home scene"><div class="title"><h1 class="logo">Kurovia</h1><p>Petualangan Bahasa Arab · Kelas VIII MTs</p>
 <div class="cta"><a class="btn huge" href="#/world">Mulai Petualangan</a><a class="btn alt" href="#/characters">Pilih Karakter</a></div></div>
 <div class="heroes">${charImg('zayn','float')}${charImg(me.char==='zayn'||me.char==='layla'?'nunu':me.char,'bounce small')}${charImg('layla','float late')}</div></section>
 <section class="howto"><h2>Petunjuk permainan</h2><ol><li><b>Pilih karakter</b> yang akan menemanimu.</li><li><b>Jelajahi peta</b> dan mainkan delapan tantangan. Baca pembahasan setelah menjawab.</li><li><b>Kumpulkan poin</b>, raih lencana, dan pecahkan rekormu.</li></ol><p class="draft">Catatan untuk guru: teks Arab di bank soal masih draf dan perlu dicocokkan dengan buku.</p></section>`};
const world=()=>{const p=load();root.innerHTML=`<section class="world scene"><h1 class="sign">Peta Permainan</h1><div class="path">${GAMES.map((g,i)=>`<a class="station s${i}" href="#/game/${g.id}"><span class="thumb"><img src="assets/ui/${g.icon}.webp" alt=""></span><span><small>${g.sub}</small><b>${g.name}</b><em>${g.desc}</em><i>Skor terbaik: ${p.best[g.id]||0}</i></span><span class="go">Main</span></a>`).join('')}</div></section>`};
function characters(){const me=load();const sel=CHARS.find(c=>c.id===me.char)||CHARS[0];
 root.innerHTML=`<section class="collection scene"><h1 class="sign">Koleksi Karakter</h1><div class="showcase">${charImg(sel.id,'float')}<div class="parch"><h2>${sel.name}</h2><p>${sel.desc}</p><p class="kicker">Teman petualanganmu</p><div><button class="mini" data-a="cheer">Reaksi benar</button> <button class="mini" data-a="sad">Reaksi salah</button> <button class="mini" data-a="victory">Menang</button></div><p>Karakter pilihanmu akan menemanimu di setiap permainan.</p></div></div>
 <div class="shelf">${CHARS.map(c=>`<button class="pod ${c.id===sel.id?'on':''}" data-c="${c.id}">${charImg(c.id)}<span>${c.name}</span></button>`).join('')}</div></section>`;
 $$('[data-c]').forEach(b=>b.onclick=()=>{save({char:b.dataset.c});const y=scrollY;characters();scrollTo(0,y)});
 $$('[data-a]').forEach(b=>b.onclick=()=>{const i=$('.showcase img');i.className='char';void i.offsetWidth;i.className='char '+b.dataset.a;if(b.dataset.a==='victory')confetti(30)});}
function leaderboard(){const p=load();
 const top=GAMES.map(g=>({g,score:p.best[g.id]||0,n:p.played[g.id]||0})).sort((a,b)=>b.score-a.score);
 root.innerHTML=`<section class="board scene"><h1 class="sign">Leaderboard</h1><div class="parch wide"><h2>Skor terbaik di perangkat ini</h2><table><tr><th>#</th><th>Permainan</th><th>Skor terbaik</th><th>Dimainkan</th></tr>${top.map((t,i)=>`<tr><td>${i+1}</td><td>${t.g.name}</td><td>${t.score}</td><td>${t.n} kali</td></tr>`).join('')}</table></div>
 <div class="parch wide"><h2>Riwayat permainan</h2>${p.history.length?`<table><tr><th>Game</th><th>Skor</th><th>Tepat</th><th>Waktu</th></tr>${p.history.map(h=>`<tr><td>${esc(h.game)}</td><td>${h.score}</td><td>${h.acc}%</td><td>${new Date(h.at).toLocaleString('id-ID')}</td></tr>`).join('')}</table>`:'<p>Belum ada riwayat. Mainkan satu permainan dulu.</p>'}</div></section>`}
function achievements(){const p=load(),n=Object.keys(p.played).length;
 const A=[['star','Langkah Pertama','Selesaikan satu permainan',n,1],['medal','Penjelajah','Coba empat jenis permainan',n,4],['trophy','Penakluk Peta','Coba kedelapan permainan',n,8],['gem','Pengumpul Kata','50 jawaban benar',p.correct,50],['crown','Ahli Rihlah','200 jawaban benar',p.correct,200],['hourglass','Beruntun','10 benar berturut-turut',p.streak,10],['shield','Sempurna','Ketepatan 100% dengan minimal 5 jawaban',p.perfect?1:0,1],['chest','Harta Karun','Kumpulkan 5.000 XP',p.xp,5000],['key','Pemburu Rekor','Selesaikan 20 permainan',Object.values(p.played).reduce((a,b)=>a+b,0),20]];
 root.innerHTML=`<section class="achieve scene"><h1 class="sign">Pencapaian</h1><p class="lead">${p.xp} XP · ${p.correct} jawaban benar · disimpan di perangkat ini</p><div class="badges">${A.map(([i,t,d,v,g])=>`<article class="badge ${v>=g?'got':''}"><img src="assets/ui/${i}.webp" alt=""><h2>${t}</h2><p>${d}</p><div class="bar"><div style="width:${Math.min(100,v/g*100)}%"></div></div><small>${v>=g?'Diraih':`${v} / ${g}`}</small></article>`).join('')}</div></section>`}
function route(){stopGame();document.querySelector('.confetti')?.remove();
 const [,page='',arg='']=location.hash.split('/');
 document.body.dataset.page=page||'home';musicFor(page);
 $$('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===`#/${page}`));
 const R={'':home,world,characters,leaderboard,achievements,game:()=>gamePage(root,arg)};
 (R[page]||home)();scrollTo(0,0)}
initMusic($('#mus'));addEventListener('hashchange',route);window.speechSynthesis?.getVoices();route();
const snd=$('#snd');const lab=()=>snd.textContent=load().sound?'Suara: hidup':'Suara: mati';snd.onclick=()=>{save({sound:!load().sound});lab()};lab();
