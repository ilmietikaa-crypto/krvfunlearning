// Musik latar. Browser baru mengizinkan suara setelah ada ketukan/klik pertama.
import {load,save} from './core.js';
const au = new Audio(); au.loop = true;
let want = null, unlocked = false;
const TRACK = {game:'permainan', battle:'arena', screen:'arena', play:null};
function apply(){
 const on = load().music !== false && want;
 if(!on){ au.pause(); return; }
 const src = `assets/audio/${want}.mp3`;
 if(!au.src.endsWith(src)) au.src = src;
 // game Listen & Guess: kecilkan agar suara kata terdengar
 au.volume = location.hash.startsWith('#/game/listen') ? .06 : .28;
 if(unlocked && !document.hidden) au.play().catch(()=>{});
}
export function musicFor(page){
 want = page in TRACK ? TRACK[page] : 'petualangan';
 // satu sumber musik saja: panel host diam bila layar proyektor dipakai
 if(page==='host') want = null;
 apply();
}
export function initMusic(btn){
 const label = () => { const on = load().music !== false; btn.textContent = on ? 'Musik: hidup' : 'Musik: mati'; btn.setAttribute('aria-pressed', on); };
 btn.onclick = e => { e.stopPropagation(); save({music: load().music === false}); unlocked = true; label(); apply(); };
 const unlock = () => { if(!unlocked){ unlocked = true; apply(); } };
 addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
 document.addEventListener('visibilitychange', () => document.hidden ? au.pause() : apply());
 label();
}
