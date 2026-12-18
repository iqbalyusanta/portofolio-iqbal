# Portfolio — Nur Muhammad Iqbal Yusanta

## Menjalankan project

```bash
npm install
npm run dev
```

Untuk membuat versi produksi:

```bash
npm run build
```

## Pembaruan tampilan

- Foto profil default menggunakan `public/images/profile.jpg`.
- Hero memiliki latar animasi garis bergaya FluxLines.
- Nama mendapat efek reveal/scan bergaya TechText.
- Navigasi menggunakan tampilan pill/glass.
- Kartu identitas interaktif bergaya lanyard tetap dipertahankan.
- Sertifikat tetap berupa carousel horizontal yang dapat digeser dan dibuka untuk detail.

Efek dibuat langsung di project agar tidak menambah ketergantungan komponen eksternal React Bits.

## Pelacakan sumber kunjungan dari Instagram

Gunakan tautan bio dengan parameter sumber, misalnya:

`https://DOMAIN-PORTOFOLIO/?utm_source=instagram&utm_medium=bio`

Untuk tautan Story:

`https://DOMAIN-PORTOFOLIO/?utm_source=instagram&utm_medium=story&utm_campaign=story-desember`

Parameter tersebut dapat membedakan sumber/link yang digunakan. Website tidak dapat mengetahui username atau identitas akun Instagram pengunjung hanya dari klik tautan. Informasi kunjungan juga tidak otomatis masuk ke dashboard pemilik hanya dengan localStorage; untuk menerima catatan dari perangkat pengunjung, atur endpoint analitik milik sendiri melalui environment variable `VITE_ANALYTICS_WEBHOOK` (misalnya endpoint Google Apps Script atau Supabase Edge Function). Data yang dikirim dibatasi pada sumber, medium, campaign, waktu, dan interaksi proyek; bukan username Instagram.

Contoh file `.env`:

```env
VITE_ANALYTICS_WEBHOOK=https://endpoint-analitik-milikmu
```

Jangan memasukkan secret key privat ke variabel `VITE_` karena nilainya dapat terlihat di browser.
