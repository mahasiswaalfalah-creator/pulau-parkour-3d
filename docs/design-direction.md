# Arah visual Pulau Parkour 3D

## Reference lock

- **Sumber utama:** arahan pengguna dan sistem visual proyek Pulau Bentuk yang sudah ada: petualangan ramah, hijau-teal, bentuk membulat, kontras yang cukup, dan label berbahasa Indonesia.
- **Sumber craft:** Refero `motion.md` dan `color.md` yang tersedia lokal. Konektor Refero live tidak dapat dipakai karena langganan tidak aktif.
- **Adaptasi:** latar menjadi dunia pulau awan 3D yang selalu terlihat; UI masuk sebagai panel kaca terang di atas pemandangan. Lintasan dibuat organik dengan tepi lunak, batu, pohon, awan, dan landmark checkpoint. Model pemain memakai kepala, torso kapsul, lengan, kaki, sepatu, rambut, dan syal.
- **Peran warna:** hijau-teal untuk jalur dan aksi utama; warna langit untuk ruang dunia; emas untuk checkpoint dan tujuan; putih kaca untuk HUD; warna bahaya tidak dipakai sebagai dekorasi.
- **Interaksi:** lompatan, checkpoint, ambil kristal, dan progres memberi umpan balik yang jelas. Gerak UI singkat; pengaturan `prefers-reduced-motion` tetap dihormati.
- **Tidak dipakai:** karakter kotak, pulau berbentuk balok polos, HUD besar yang menutupi jalur, dan aset eksternal yang belum tersedia.

## Keputusan implementasi

| Keputusan | Sumber | Alasan |
|---|---|---|
| Lima puluh level dengan tema dan pola rintangan yang bervariasi | Arahan pengguna | Menjaga rasa “dunia parkour” dan memberi banyak jalur lanjut setelah level selesai. |
| Pulau bertepi lembut dan dekorasi alami | Arahan pengguna + warna proyek Pulau Bentuk | Membuat lingkungan terasa seperti dunia, bukan kumpulan kubus. |
| Karakter procedural dengan animasi langkah | Arahan pengguna | Bisa bergerak/berlari tanpa menunggu aset model eksternal. |
| Persentase, jarak, checkpoint, kristal | Pola game yang diminta pengguna | Menunjukkan kemajuan dan memberi titik lanjut setelah jatuh. |
| Transisi singkat dan reduced-motion | Craft lokal `motion.md` | Memberi respons tanpa gerakan UI yang mengganggu. |
| Dependensi Three.js lokal dan Vite | Dokumentasi Three.js | Menjaga file modular dan mendukung build untuk static hosting. |
