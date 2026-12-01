YEAR END PARTY 2026 — WEBSITE RSVP
Venue: 80 PROOF ULTRA BSD
Tanggal: 11–12 Desember 2026
Kontribusi: Rp300.000/orang
Kuota: 24 orang
Tema: Black & Gold Luxury

FITUR
- Form RSVP hanya meminta nama lengkap.
- Guest list menampilkan nama peserta untuk semua pengunjung.
- Penghitung kuota otomatis (maksimal 24 peserta).
- Database menolak pendaftaran setelah kuota penuh.
- Tidak meminta atau menyimpan nomor WhatsApp maupun bukti transfer.

ISI PAKET
- index.html: halaman website
- styles.css: desain Black & Gold Luxury
- app.js: validasi RSVP, penyimpanan, dan guest list
- config.js: konfigurasi koneksi Supabase
- supabase-setup.sql: tabel dan fungsi database
- README-ID.txt: petunjuk

PENTING: AGAR RSVP BENAR-BENAR ONLINE
Paket ini sudah berisi implementasi frontend dan backend database, tetapi belum bisa menerima pendaftaran bersama sampai project Supabase milik panitia dihubungkan. Website juga belum memiliki URL publik sampai folder ini di-deploy ke hosting.

LANGKAH AKTIVASI DATABASE
1. Buat project di https://supabase.com.
2. Buka SQL Editor dan jalankan seluruh isi file supabase-setup.sql.
3. Buka Project Settings > API.
4. Salin Project URL dan anon/public key.
5. Masukkan kedua nilai tersebut ke file config.js pada SUPABASE_URL dan SUPABASE_ANON_KEY.
6. Jangan gunakan service_role key di website.

LANGKAH PUBLISH
1. Buka https://app.netlify.com/drop atau dashboard hosting pilihan panitia.
2. Upload folder website yang sudah diisi konfigurasi Supabase.
3. Hosting akan memberikan URL publik untuk dibagikan.
4. Tes RSVP dari browser/perangkat lain untuk memastikan data tersimpan dan guest list ikut berubah.

CATATAN
- Nama peserta bersifat publik sesuai pengaturan event.
- Pendaftaran pertama sampai ke-24 diterima. Pendaftaran berikutnya ditolak oleh database.
- Kontribusi Rp300.000/orang ditampilkan sebagai informasi; website ini belum memproses pembayaran.
- Pastikan detail jam acara dan instruksi pembayaran diumumkan terpisah oleh panitia.
