# Meuble Murah Cilacap — Web App Stok & Kasir (v83)

Aplikasi statis (HTML + PWA). Backend: Supabase Edge Function `api` (alamat tertanam di `index.html` → `DEF_URL`). Tidak ada lagi ketergantungan ke Google Sheets / Apps Script.

## Opsi A — Cloudflare Pages (disarankan, tercepat)
1. Upload semua file ini ke repo GitHub (lihat langkah GitHub di bawah).
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → pilih repo.
3. Build settings: **Framework preset: None**, **Build command: (kosongkan)**, **Build output directory: `/`**.
4. **Save and Deploy**. Hasil: `https://nama-proyek.pages.dev`.
5. (Opsional) Custom domain: tab **Custom domains** → tambahkan domain/subdomain.

Tanpa Git: Workers & Pages → Create → Pages → **Upload assets** → seret folder ini.

## Opsi B — GitHub Pages
1. Buat repo baru di GitHub, upload semua file (termasuk folder `.github` dan file `.nojekyll`).
2. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Setiap push ke branch `main` otomatis deploy. Alamat: `https://USERNAME.github.io/NAMA-REPO/`.

## Setelah online
- Buka alamat di HP (Chrome) → menu ⋮ → **Install app / Tambahkan ke layar utama**.
- Update versi: ubah isi `index.html`, **naikkan nomor `V` di `sw.js`** (mis. `stok-v84`), lalu push. Tanpa itu HP staff bisa menampilkan versi lama.
- `schema_reset_dan_baru.sql` JANGAN di-upload ke repo publik (sudah dimasukkan ke `.gitignore`). Jalankan hanya di Supabase SQL Editor — script itu **menghapus semua data**.

## Hapus semua foto produk (sekali jalan)
1. Supabase → **SQL Editor**: `update items set foto = '';`
2. Supabase → **Storage → foto-barang** → pilih semua file → **Delete** (jangan hapus lewat SQL, file di storage jadi yatim).
3. Deploy versi baru, lalu upload ulang foto dari menu barang.
