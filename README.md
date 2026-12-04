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

## Suara Listen & Guess
Urutan yang dipakai: rekaman `assets/audio/kata/<ID>.mp3` (jika ada), lalu suara Arab bawaan browser/perangkat, lalu "mode kilat".
Microsoft Edge biasanya menyediakan suara Arab bertanda "Natural" (buatan AI, perlu internet).
Untuk suara yang sama di semua perangkat, buat MP3 per kata (lihat `daftar-suara.csv`) dan taruh di folder tersebut.

Skor, leaderboard, dan pencapaian disimpan di perangkat masing-masing.

## Audio dan gambar
- Musik latar: komposisi asli yang disintesis dengan kode (`assets/audio`).
- Paket ini belum berisi rekaman kata.
- Karakter, latar, ikon: dipotong dari gambar yang kamu kirim. Gambar kosakata: ilustrasi SVG buatan proyek (18 kata).
- Reaksi/menang/kalah karakter berupa animasi gerak, bukan pose gambar baru.
- Font dimuat dari Google Fonts (perlu internet).

## Menjalankan di komputer
`python3 -m http.server 8000` di folder ini, buka http://localhost:8000 (jangan klik ganda index.html).
