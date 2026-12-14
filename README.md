# JELAJAH SUMATERA UTARA — Immersive Cultural Experience

Game eksplorasi wisata & budaya 3D berbasis **Three.js + Vite** yang dirancang khusus untuk pameran **LODAYA** di sekolah (dioptimalkan untuk kontrol **Smartphone Portrait** dan **Desktop WASD + Mouse**).

## Fitur Utama
- **Jalur Eksplorasi Terkurasi (7 Zona Budaya):**
  1. **Gerbang Sumatera Utara** — Gapura megah berornamen Gorga Batak (merah, hitam, putih) & taman penyambutan.
  2. **Panggung Tari Tor-Tor** — Penari 3D berpakaian adat Ulos dengan animasi gerakan tangan *manortor* & alat musik Gondang Sabangunan.
  3. **Perkampungan Rumah Bolon** — Arsitektur rumah panggung beratap melengkung khas Batak Toba, tangga kayu, ukiran Gorga, dan aktivitas warga.
  4. **Panorama Danau Toba & Pulau Samosir** — Permukaan air 3D bergelombang real-time, perbukitan kaldera, Pulau Samosir di tengah danau, dermaga kayu, perahu tradisional *Solu*, dan batu pantai.
  5. **Galeri Tenun Kain Ulos** — Pajangan beragam motif Ulos (*Ragidup, Sibolang, Sadum*) beserta pengrajin yang menenun dengan *gedogan*.
  6. **Sentra Kuliner Khas Sumut** — Kios tradisional menyajikan model 3D **Ikan Arsik**, **Saksang**, dan **Bika Ambon** beserta penjualnya.
  7. **Zona Sigale-gale & Air Terjun Sipiso-piso** — Patung kayu Sigale-gale bergerak di atas peti beroda serta miniatur tebing air terjun Sipiso-piso.
- **Papan Informasi 3D (In-World):** Setiap zona memiliki papan kayu berukir yang teksnya dirender langsung di dunia 3D via `CanvasTexture` resolusi tinggi, plus tombol interaksi untuk kartu wawasan tambahan.
- **Kontrol Mobile-First (Portrait):** Analog virtual di kiri bawah, sentuh & geser area kanan untuk kamera, tombol interaksi ibu jari kanan bawah, indikator zona aktif, dan progress penjelajahan.
- **Collision & Batas Area:** Pemain tidak dapat menembus bangunan utama atau berjalan ke permukaan danau; gerakan tetap bisa meluncur di sisi penghalang.
- **Aset Gambar Cadangan:** Ilustrasi lokal Danau Toba dan Sipiso-piso disertakan sehingga papan foto tidak menampilkan gambar rusak saat offline.

## Cara Menjalankan di VS Code
```bash
npm install
npm run dev
```
Buka `http://localhost:5173` di browser (aktifkan mode *Device Toolbar / Mobile Portrait* di DevTools untuk simulasi HP, atau akses langsung dari HP lewat jaringan Wi-Fi lokal / tunnel).

## Build & Deploy ke Railway
```bash
npm run build
npm run start
```
Konfigurasi `railway.json` sudah siap dipakai langsung saat deploy repo ini ke Railway.

## Catatan perbaikan audit (14 Desember 2026)

- Membuka koridor visual air terjun dengan massa batu low-poly terpisah, pita air transparan, kolam, dan percikan ringan.
- Memindahkan bingkai foto Sipiso-piso ke sisi plaza agar tidak berada di garis pandang utama.
- Memperbaiki garis pantai Danau Toba: daratan berhenti di tepi danau, pasir berada di atas tanah, dan dermaga menjorok ke permukaan air.
- Membuka akses pemain ke bagian dermaga dan menghilangkan penghalang manual yang mengunci area plaza destinasi terakhir.
- Menambahkan pemeriksaan data trigger destinasi untuk mendeteksi ID/koordinat/radius tidak valid dan radius antarzona yang bertumpuk.
- Mencegah tombol interaksi/pause terpicu berulang akibat key repeat serta membersihkan input saat tab kehilangan fokus.
- Sinkronisasi audio dengan status mute dan visibilitas tab.

### Status verifikasi

Seluruh file JavaScript lolos pemeriksaan sintaks `node --check`. Build Vite belum dapat dijalankan di lingkungan audit karena dependensi belum terpasang dan akses ke `registry.npmjs.org` gagal (`EAI_AGAIN`). Jalankan `npm install` lalu `npm run build` pada lingkungan yang memiliki akses registry untuk verifikasi build final.


## Patch visual 14 Desember 2026
- Zona kuliner kini memiliki model sajian 3D Arsik ikan, Saksang, dan Bika Ambon di atas meja warung.
- Area Sipiso-piso ditata ulang dengan dua sisi tebing yang lebih rendah dan miring, tirai air lebih lebar berlapis, kolam, serta percikan yang diperbanyak.
- Bingkai foto Sipiso-piso digeser ke sisi plaza agar tidak terlalu dekat dengan area pertunjukan Sigale-gale.

Catatan QA: file JavaScript telah diperiksa dengan `node --check`. Build Vite belum dapat dijalankan pada sesi ini karena pemasangan dependensi npm mengalami timeout; jalankan `npm install` lalu `npm run build` pada komputer lokal.
