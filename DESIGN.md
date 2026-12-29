---
name: Kas Masjid Babul Jannah — Mobile PWA Design System
inspiration: Apple + Mobile Banking (Wise / Revolut / Chase) + Unslop (@heydamir)
primary: "#29903b"
font: Inter
---

# Design Direction

- **Product**: Aplikasi PWA mobile transparansi keuangan kas operasional, kas pembangunan, dan agenda kajian Masjid Babul Jannah (Mustika Park Place, Setu - Bekasi).
- **Character**: Tenang, tepercaya, presisi perbankan.
- **World**: Buku kas digital modern dan ruang masjid terang — kanvas parchment netral, kartu putih berdimensi lembut, dan kartu rekening hijau gelap sebagai fokus utama.
- **Moments**:
  1. Kartu Saldo Transparansi bergaya mobile banking dengan kedalaman tonal satu rona (`#1b4d25` -> `#0f2c16`), hairline specular atas, dan ringkasan arus kas 30 hari.
  2. Buku mutasi kronologis dengan angka `tabular-nums` dan pembedaan warna tegas antara pemasukan (`#29903b` / `#1d742d`) dan pengeluaran (`#c9332b`).
- **Signature**: Strip Jadwal Sholat minimalis yang terintegrasi di header bersama sapaan dan tanggal Hijriyah.

## Color Tokens

- `--primary`: `#29903b` (CTA utama, indikator aktif, progres pembangunan)
- `--primary-ink`: `#1c742d` (teks hijau kontras >= 4.5:1 di permukaan terang)
- `--primary-soft`: `#e9f5ec` (latar ikon pemasukan & badge aktif)
- `--out`: `#c9332b` (aksi & angka pengeluaran)
- `--out-soft`: `#fdeceb` (latar ikon pengeluaran)
- `--canvas`: `#f2f4f3` (latar halaman parchment netral)
- `--surface`: `#ffffff` (kartu & daftar terangkat)
- `--recessed`: `#e6eae7` (trek pil tab cekung)
- `--ink`: `#161917` (teks utama)
- `--ink-2`: `#4a524d` (teks sekunder)
- `--muted`: `#6c756f` (metadata & keterangan)
- `--hairline`: `rgba(22, 25, 23, 0.08)`

## Typography

- Family: `Inter`, system-ui fallback, variable weight `400` / `500` / `600`.
- Strict `font-variant-numeric: tabular-nums` on all rupiah amounts, dates, and prayer times.
- Sentence case everywhere; zero uppercase tracked labels, zero negative tracking on text below 16px.

## Elevation & Radius

- 4px spatial grid across all margins, paddings, and gaps.
- Nested radius discipline: Cards `18px`, Inner blocks `12px`, Controls/Inputs `12px`, Segmented pills `9999px`.
- Soft contact + ambient shadows on cards and primary actions; frosted translucent bottom navbar (`saturate(180%) blur(20px)`).
