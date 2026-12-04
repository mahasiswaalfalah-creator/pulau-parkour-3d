# Pulau Parkour 3D

Game parkour 3D dengan 50 level bertema unik. Pilih satu dari lima karakter, jelajahi lintasan panjang, lompat melewati berbagai rintangan, kumpulkan kristal, lalu buka level berikutnya.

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

## Susunan file

```text
public/assets/       aset latar, karakter, kristal, efek, musuh, intro, dan platform
src/
  assets/            katalog jalur aset
  audio/             efek suara dan musik beat orisinal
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

Model lima pemain dibuat dari geometri Three.js yang halus dan animasi kode; musik latar memakai drum, hi-hat, dan bass orisinal. Folder aset telah disiapkan jika nanti ingin menambahkan file GLB, tekstur, atau efek khusus.

## Build

```powershell
npm run build
```

Vite menghasilkan build web di `dist/`. Proyek ini belum disambungkan ke GitHub atau Vercel.
