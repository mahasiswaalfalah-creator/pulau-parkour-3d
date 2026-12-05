# Pulau Parkour 3D

Game parkour 3D dengan 50 level bertema unik. Level 10, 20, 30, 40, dan 50 adalah lintasan boss yang lebih panjang dengan gempa, meteor, dan longsor es yang kecepatannya meningkat. Pilih satu dari lima karakter, kumpulkan kristal, lalu buka level berikutnya.

## Menjalankan di VS Code

1. Buka folder `D:\Project-Kuliah\platformer-3d` di VS Code.
2. Buka terminal di folder itu.
3. Jalankan:

   ```powershell
   npm install
   npm run dev
   ```

4. Buka alamat lokal yang ditampilkan terminal.

## Kontrol

- `W A S D` atau tombol panah: bergerak
- `Space`: melompat
- `Shift`: berlari
- `Esc`: jeda atau lanjut
- Ponsel: tombol arah dan lompat di layar
- `EXIT`: mencoba menutup jendela game; jika browser menolak, tutup tab atau keluar melalui layar utama perangkat.

## Susunan file

```text
public/assets/       aset latar, karakter, kristal, efek, musuh, intro, dan platform
src/
  assets/            katalog jalur aset
  audio/             musik beranda/gameplay/boss, efek klik, dan efek permainan
  components/        LevelOne, HUD, pemilih level, dan karakter
  game/              GameRuntime, karakter, dunia, dan input 3D
  levels/            data Level 01 sampai 50
  App.jsx            komposisi aplikasi
  App.css            gaya layar game
  index.css          reset dan gaya dasar
  main.jsx           entry React
index.html           shell halaman
game/GameRuntime.js  loop dan penghubung game
```

Model lima pemain dibuat dari geometri Three.js yang halus dan animasi kode. Musik beranda/peta memakai track Sounova, musik gameplay memakai Vodevil dari SergeQuadrado, dan efek klik tombol memakai VirtualZero. Efek permainan lainnya disintesis di dalam game. Folder aset telah disiapkan jika nanti ingin menambahkan file GLB, tekstur, atau efek khusus.

## Build

```powershell
npm run build
```

Vite menghasilkan build web di `dist/`. Logo loading ada di `public/pulau-parkour-logo.svg`; ikon aplikasi dan favicon ada di `public/pulau-parkour-app-icon.svg`. Ikon PWA PNG 192×192 dan 512×512 untuk Android serta 180×180 untuk iOS berada di `public/icons/` dan didaftarkan melalui `public/manifest.webmanifest`.

## Deploy ke Vercel

Repository GitHub: <https://github.com/mahasiswaalfalah-creator/pulau-parkour-3d>

1. Masuk ke Vercel, pilih **Add New → Project**, lalu hubungkan akun GitHub.
2. Import repository `mahasiswaalfalah-creator/pulau-parkour-3d`.
3. Pastikan **Framework Preset** terdeteksi sebagai **Vite** dan **Root Directory** adalah `./`.
4. Gunakan build command `npm run build` dan output directory `dist`.
5. Pilih **Deploy**. Tidak ada environment variable khusus yang diperlukan.

Setelah terhubung, push baru ke branch `main` akan memicu production deployment; pull request akan mendapat preview deployment. Lihat juga [dokumentasi Vite di Vercel](https://vercel.com/docs/frameworks/frontend/vite).

## Perlindungan dasar

`vercel.json` mengatur Content Security Policy dan header keamanan browser untuk deployment Vercel. Kebijakan mengizinkan font dari Google Fonts yang dipakai halaman, tetapi membatasi skrip dan koneksi ke origin game.

Game ini berjalan di browser tanpa backend: progres disimpan di perangkat pemain dan dapat diubah oleh pemilik perangkat. Jangan menyimpan rahasia di source code; kode serta aset web yang dipublikasikan dapat diperiksa atau diunduh. Header keamanan tidak menggantikan pemeriksaan izin distribusi aset audio.
