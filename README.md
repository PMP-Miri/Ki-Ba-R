# Misi Kalori

Permainan pameran berbahasa Melayu. Satu pusingan: **Kira** tenaga berdasarkan label rekaan dengan gambar produk contoh, **Bakar** dengan memilih anggaran tenaga aktiviti avatar yang paling hampir dengan nilai sajian sebenar, dan **Rekod** kuantiti serta jumlah kalori daripada label Misi Kira. Setiap misi memberi satu cop digital. Pengunjung tidak perlu bersenam di booth.

Skrin pembukaan memaparkan tema **KiBaR (Kira, Bakar, Rekod)** dan menyatakan bahawa **Misi Kalori bukan produk rasmi KKM**. Rujukan pemakanan di bahagian **Cara bermain**: [Portal Bahagian Pemakanan KKM](https://hq.moh.gov.my/nutrition/).

## Main di booth

**Edisi Animasi** mengekalkan ilustrasi, avatar bergerak, cop digital dan konfeti asal; tiada alihan ke Mod Asas. Butang pembukaan berada dalam HTML, dan JavaScript menjalankan misi, galeri dan tetapan kiosk. Jika pilihan kurang gerakan aktif pada peranti, animasi dikurangkan. Pemadatan mengikut tinggi skrin tidak mematikan animasi.

1. Ekstrak `misi-kalori-animasi-padat-offline.zip` dan buka `index.html` dalam Chrome atau Edge, bukan dalam pratonton chat. Atau buka fail `misi-kalori-animasi-padat-offline.html` yang sudah dimuat turun terus dalam pelayar. Gambar dan permainan tidak memerlukan internet. Pautan rujukan memerlukan internet.
2. Tekan **Kiosk**. Permainan akan kembali ke skrin utama selepas 90 saat tanpa sentuhan/klik atau kekunci ketika bermain, atau 30 saat selepas pasport lengkap. Skrin utama, Misi Kira, Bakar, Rekod dan pasport akhir memadatkan susun atur mengikut lebar dan tinggi ruang yang tersedia. Jika skrin sangat kecil atau zum tinggi, skrol masih dibenarkan supaya kandungan tidak terpotong. Tekan butang skrin penuh di penjuru atas jika tersedia.
3. Bunyi dimatikan secara lalai. Tekan **Bunyi** untuk menghidupkannya. Keutamaan bunyi dan kiosk disimpan pada pelayar peranti jika dibenarkan. Tiada nama, jawapan atau data kesihatan pemain disimpan.
4. **Galeri sajian** boleh dibuka dari skrin utama atau skrin pasport. Misi Bakar memaparkan satu sajian bagi setiap pusingan. Mulakan pusingan baharu untuk melihat sajian seterusnya; 18 sajian bergilir secara rawak tanpa ulangan sebelum kitaran baharu. Sembilan sajian baharu dipaparkan dahulu dalam galeri.
5. Sebelum hari pameran, habiskan satu pusingan pada telefon dan satu lagi pada skrin kiosk. Di booth tanpa internet, gunakan salinan setempat.

## Terbitkan di GitHub Pages

1. Cipta repositori GitHub. Pilih **Public** untuk laman pameran awam.
2. Muat naik **semua fail dalam ZIP GitHub Pages yang telah diekstrak** ke peringkat utama repositori, bukan fail ZIP atau folder pembungkus. Sertakan fail gambar `kira-oat.jpg`, `kira-biskut.jpg`, `kira-yogurt.jpg` dan `kira-roti.jpg` bersama fail laman yang lain. Sertakan `.nojekyll` jika boleh. Jika menaik taraf versi sebelum ini, gantikan fail permainan asal sekali.
3. Dalam repositori, buka **Settings → Pages**. Di bahagian **Build and deployment**, pilih **Source: Deploy from a branch**, `main`, `/(root)`, kemudian **Save**.
4. Selepas laman diterbitkan, buka pautan di **Settings → Pages** dan gunakan pautan itu untuk kod QR. Uji QR menggunakan telefon dan data mudah alih sebelum dicetak.

Dokumentasi rasmi: [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Data dan kaedah

- Sembilan sajian baharu menggunakan contoh daripada *Album Makanan Malaysia, Edisi Kedua* (IKU, KKM, 2024) dan *Bank Kalori Makanan* (JKN Selangor, KKM). Sembilan sajian asal mengekalkan anggaran permainan. Pautan sumber atau rujukan umum disediakan melalui **Anggaran & sumber** selepas menjawab Misi Bakar. Kalori merujuk kepada saiz hidangan yang dipaparkan; resipi dan saiz sebenar boleh berbeza. Gambar ilustrasi tidak menunjukkan saiz tepat.
- Aktiviti avatar: rujukan **2024 Adult Compendium of Physical Activities**. Menggunakan pendekatan ringkas 1 MET ≈ 1 kcal/kg/jam. Nilai dipaparkan selepas pembundaran kepada kcal terdekat; ia jumlah tenaga semasa aktiviti termasuk tenaga rehat, bukan anggaran kalori tambahan melebihi rehat. Berat avatar ialah 70 kg. Ini padanan angka untuk pembelajaran, bukan sasaran peribadi atau arahan menebus makanan dengan senaman.
- `game.js`: data item rekaan, sajian rujukan, aktiviti avatar, padanan dan markah. Setiap sajian ada `art` dan `tile` untuk pilih petak 0–8 dalam grid 3×3 `menu-art.jpg` (asal) atau `menu-tempatan.jpg` (baharu). Susunan galeri tidak mengubah padanan gambar.
- `app.js` dan `style.css`: antaramuka, bunyi, animasi dan kiosk. Tetapan sistem untuk mengurangkan gerakan dihormati. Tiada CDN, penjejak, akaun atau pangkalan data.
