# Kurovia — Petualangan Bahasa Arab (Kelas VIII MTs)

Situs statis (HTML, CSS, JavaScript). Tidak perlu `npm install` atau proses build.

## PENTING sebelum dipakai di kelas
Teks Arab (48 kosakata, 10 kalimat) disusun ulang dari ekstraksi teks buku yang rusak.
**Cocokkan dengan buku asli** memakai `cek-teks-arab-kurovia.csv`. Nomor halaman juga perkiraan.
Koreksi dilakukan di `data/bank.js` (ubah di `VOCAB`/`SENTENCES` dan juga di `QUESTIONS`).

## Deploy
**Netlify (paling mudah):** ekstrak ZIP, buka https://app.netlify.com/drop, seret foldernya.
**Vercel:** unggah isi folder ke repositori GitHub, lalu di Vercel pilih *Add New > Project > Import*.
Framework Preset: *Other*. Build Command dan Output Directory dibiarkan kosong.

## Mengaktifkan Battle online (Firebase)
Tanpa langkah ini, game solo jalan, tetapi Battle Arena dan peringkat kelompok nonaktif.
1. https://console.firebase.google.com > buat project.
2. *Build > Authentication > Sign-in method* > aktifkan **Anonymous**.
3. *Build > Realtime Database > Create database* (mode locked).
4. Tab **Rules**: tempel seluruh isi `database.rules.json`, lalu **Publish**.
5. *Project settings > Your apps > Web* > salin `firebaseConfig` ke `config.js`
   (`window.KUROVIA_FIREBASE = {...};`). Pastikan ada `databaseURL`.
6. *Authentication > Settings > Authorized domains*: tambahkan domain Netlify/Vercel.
7. Deploy ulang, lalu uji dengan 1 laptop dan 2 ponsel sebelum pelajaran.

## Alur pertandingan
1. Guru: Battle > Buat Room. Biarkan tab host terbuka (menutupnya = kehilangan kendali room).
2. Klik **Buka Layar Proyektor** dan tampilkan tab itu (gunakan *extend display* agar panel host tidak terlihat siswa).
3. Perwakilan kelompok: Battle > masukkan kode > daftar > **Kami Siap**.
4. Guru memulai, menutup soal, dan mengumumkan pemenang.

Skor: benar 100, bonus kecepatan maks. 50, tantangan bonus +50, salah 0.

## Struktur data
`rooms/{kode}/meta | secret | state | teams/{A,B} | answers/{q0..}/{A,B}` dan `results/{kode}`.

## Keamanan dan batasannya
- Hanya host yang bisa menulis skor; kelompok hanya bisa menjawab sekali per soal sebelum waktu habis (diatur Rules).
- Bank soal berada di sisi browser. Siswa yang paham teknis bisa membaca kuncinya.
- Siapa pun yang membuka situs bisa membuat room dan hasilnya masuk leaderboard.

## Audio dan gambar
- Musik latar: komposisi asli yang disintesis dengan kode (`assets/audio`).
- Listen & Guess memakai suara Arab bawaan perangkat (sintesis). Jika tidak ada, tampil "mode kilat". Tidak ada rekaman penutur.
- Karakter, latar, ikon: dipotong dari gambar yang kamu kirim. Gambar kosakata: ilustrasi SVG buatan proyek (18 kata).
- Reaksi/menang/kalah karakter berupa animasi gerak, bukan pose gambar baru.
- Font dimuat dari Google Fonts (perlu internet).

## Menjalankan di komputer
`python3 -m http.server 8000` di folder ini, buka http://localhost:8000 (jangan klik ganda index.html).
