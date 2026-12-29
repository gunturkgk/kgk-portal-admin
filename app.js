// Portal Bisnis KGK · halaman admin (Super Admin).
// Data dibaca dari Supabase lewat RLS (hanya email di tabel admin_portal). Aksi memakai RPC admin_*.
// Buka dengan ?demo untuk melihat tampilan memakai data contoh tanpa login.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=1.4.4';

const DEMO = new URLSearchParams(location.search).has('demo');
const VERSI_PORTAL = 'V1.7.49';
// supabase-js 2.49.4 disalin ke vendor/ (UMD, window.supabase) supaya tidak bergantung CDN.
const createClient = DEMO ? null : window.supabase && window.supabase.createClient;
if (!DEMO && !createClient) document.getElementById('isi').innerHTML = '<div class="kosong">Pustaka Supabase gagal dimuat. Muat ulang halaman.</div>';
const sb = DEMO ? null : createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
const $ = (s) => document.querySelector(s);
const ZONA = 'Asia/Jakarta';

// ---------------------------------------------------------------- ikon
const P = {
  label: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5"/>',
  ringkasan: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  klinik: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 10h4M12 8v4"/>',
  pesanan: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>',
  kunci: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  perisai: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
  web: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
  kartu: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  dompet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 9h-6a3 3 0 0 0 0 6h6z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 21v-3"/>',
  catatan: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  uang: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  denyut: '<path d="M2 12h4l3-8 4 16 3-8h6"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  surat: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20l1.3-5.1A8.5 8.5 0 1 1 21 11.5z"/>',
  drive: '<path d="M22 12H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/><path d="M6 16h.01M10 16h.01"/>',
  centang: '<path d="M20 6 9 17l-5-5"/>',
  silang: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  salin: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  kanan: '<path d="m9 18 6-6-6-6"/>',
  kiri: '<path d="m15 18-6-6 6-6"/>',
  peringatan: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  tim: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 4a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5.6"/>',
  gembok: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mata: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  mataTutup: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  atur: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  gambar: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  palet: '<path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 22z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="12" cy="7" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/>',
  atas: '<path d="m18 15-6-6-6 6"/>',
  unggah: '<path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 16V4M7 9l5-5 5 5"/>',
  bawahPanah: '<path d="m6 9 6 6 6-6"/>',
  bintang: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  grafik: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
  kotak: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  masuk: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
};
// Logo WhatsApp asli (isi penuh), dipakai di semua tombol WA.
const LOGO_WA = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z';
const ikWa = (bisnis = false, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ik-wa ${cls}"><path d="${LOGO_WA}"/>${bisnis ? '<circle cx="18.6" cy="18.6" r="5.2" class="ik-wa-b"/><text x="18.6" y="21.1" text-anchor="middle" class="ik-wa-bt">B</text>' : ''}</svg>`;
const ik = (n, cls = '') => n === 'wa' ? ikWa(false, cls) : `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}">${P[n] || ''}</svg>`;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- tema & pengaturan
const TEMA = {
  biru: { label: 'Biru KGK', brand: '#17345c', accent: '#3284e8' },
  laut: { label: 'Biru Laut', brand: '#0b4a5e', accent: '#14a3b8' },
  hijau: { label: 'Hijau Klinik', brand: '#0f4d3c', accent: '#22a37a' },
  ungu: { label: 'Ungu Anggun', brand: '#3b2463', accent: '#8b5cf6' },
  marun: { label: 'Marun', brand: '#5c1a2b', accent: '#e0566f' },
  cokelat: { label: 'Cokelat Kopi', brand: '#4a3222', accent: '#d08a3c' },
  grafit: { label: 'Grafit', brand: '#1f2937', accent: '#3b82f6' },
};
const hex = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
const campur = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const luma = (h) => { const c = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrasPutih = (h) => 1.05 / (luma(h) + 0.05);
// gelapkan warna sampai teks putih terbaca (kontras minimal)
const cukupGelap = (h, min) => { let w = h; for (let t = 0.05; kontrasPutih(w) < min && t <= 0.9; t += 0.05) w = campur(h, '#000000', t); return w; };
function warnaTema(t) {
  if (!t || !t.nama || t.nama === 'biru') return { brand: '#17345c', accent: '#3284e8', gelap: '#11294a', terang: '#22508a', aksi: '#1e6fd9', teks: '#1a62c2' };
  const d = t.nama === 'kustom' && hex(t.brand) && hex(t.accent) ? t : TEMA[t.nama] || TEMA.biru;
  const brand = cukupGelap(d.brand, 7), aksi = cukupGelap(d.accent, 4.6);
  return { brand, accent: d.accent, gelap: campur(brand, '#000000', 0.22), terang: campur(brand, '#ffffff', 0.16), aksi, teks: cukupGelap(campur(d.accent, '#000000', 0.2), 5) };
}
function terapkanTema(t) {
  const w = warnaTema(t), r = document.documentElement.style;
  r.setProperty('--brand', w.brand); r.setProperty('--brand-gelap', w.gelap); r.setProperty('--brand-terang', w.terang);
  r.setProperty('--accent', w.accent); r.setProperty('--aksi', w.aksi); r.setProperty('--aksi-teks', w.teks);
  r.setProperty('--hero', `linear-gradient(135deg,${w.gelap} 0%,${w.brand} 50%,${w.terang} 100%)`);
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = w.brand;
}
const MENU_DASAR = [
  { kunci: 'beranda', ikon: 'ringkasan', label: 'Beranda' },
  { kunci: 'klinik', ikon: 'klinik', label: 'Klinik' },
  { kunci: 'pesanan', ikon: 'pesanan', label: 'Pesanan & Kode' },
  { kunci: 'toko', ikon: 'web', label: 'Website & Toko', pemilik: true },
  { kunci: 'produk', ikon: 'kotak', label: 'Produk', pemilik: true },
  { kunci: 'rilis', ikon: 'server', label: 'Rilis Aplikasi', pemilik: true },
  { kunci: 'demo', ikon: 'mata', label: 'Pengunjung Demo' },
  { kunci: 'tiket', ikon: 'surat', label: 'Tiket Bantuan' },
  { kunci: 'bantuan', ikon: 'perisai', label: 'Akses Bantuan', pemilik: true },
  { kunci: 'tim', ikon: 'tim', label: 'Tim', atur: true },
  { kunci: 'pengaturan', ikon: 'atur', label: 'Pengaturan', atur: true, pemilik: true },
];
const WAJIB_TAMPIL = ['beranda', 'pengaturan'];
const PILIHAN_IKON = { mata: 'Mata', ringkasan: 'Rumah', web: 'Website', klinik: 'Klinik', pesanan: 'Tas belanja', kunci: 'Kunci', perisai: 'Perisai', tim: 'Orang', atur: 'Gerigi', uang: 'Uang', grafik: 'Grafik', kalender: 'Kalender', surat: 'Surat', wa: 'Chat', db: 'Database', server: 'Server', pin: 'Lokasi', bintang: 'Bintang', kotak: 'Kotak', gembok: 'Gembok', denyut: 'Denyut' };
const CFG_DASAR = { nama_portal: 'Portal Bisnis', sub_judul: 'KGK Production', logo: null, tema: { nama: 'biru' }, menu: [] };
let CFG = (() => { try { return { ...CFG_DASAR, ...JSON.parse(localStorage.getItem(DEMO ? 'kgk-portal-cfg-demo' : 'kgk-portal-cfg') || '{}') }; } catch { return { ...CFG_DASAR }; } })();
function susunMenu(cfg = CFG) {
  const simpan = Array.isArray(cfg.menu) ? cfg.menu : [];
  const urut = [...simpan.map((m) => m.kunci).filter((k) => MENU_DASAR.some((d) => d.kunci === k)), ...MENU_DASAR.map((d) => d.kunci).filter((k) => !simpan.some((m) => m.kunci === k))];
  return urut.map((k) => {
    const d = MENU_DASAR.find((x) => x.kunci === k), m = simpan.find((x) => x.kunci === k) || {};
    return { ...d, label: (m.label || '').trim() || d.label, ikon: PILIHAN_IKON[m.ikon] ? m.ikon : d.ikon, tampil: WAJIB_TAMPIL.includes(k) || m.tampil !== false };
  });
}
function terapkanCfg(cfg = CFG) {
  terapkanTema(cfg.tema);
  document.querySelectorAll('[data-nama-portal]').forEach((el) => (el.textContent = cfg.nama_portal || 'Portal Bisnis'));
  document.querySelectorAll('[data-sub-portal]').forEach((el) => (el.textContent = cfg.sub_judul || ''));
  document.title = (cfg.nama_portal || 'Portal Bisnis') + ' KGK';
  const logo = $('#logoPortal');
  if (logo) logo.innerHTML = cfg.logo ? `<img src="${esc(cfg.logo)}" alt="">` : ik('klinik');
  logo && logo.classList.toggle('ada-gambar', !!cfg.logo);
}
function simpanCfgLokal(cfg) {
  try { localStorage.setItem(DEMO ? 'kgk-portal-cfg-demo' : 'kgk-portal-cfg', JSON.stringify({ nama_portal: cfg.nama_portal, sub_judul: cfg.sub_judul, logo: cfg.logo, tema: cfg.tema, menu: cfg.menu })); } catch { /* penuh */ }
}
terapkanCfg();

// ---------------------------------------------------------------- format
const rpRingkas = (n) => { n = Number(n || 0); if (n >= 1e9) return 'Rp' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M'; if (n >= 1e6) return 'Rp' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt'; if (n >= 1e3) return 'Rp' + (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' rb'; return 'Rp' + n; };
const rp = (n) => (n == null ? '—' : 'Rp' + Number(n).toLocaleString('id-ID'));
const fmt = (d, opsi) => (d ? new Intl.DateTimeFormat('id-ID', { timeZone: ZONA, ...opsi }).format(new Date(d)) : '—');
const tgl = (d) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
const jamMenit = (d) => (d ? fmt(d, { hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '.') + ' WIB' : '—');
const tglJam = (d) => (d ? tgl(d) + ', ' + jamMenit(d) : '—');
function relatif(d) {
  if (!d) return 'Belum pernah';
  const hari = (k) => fmt(k, { year: 'numeric', month: '2-digit', day: '2-digit' });
  if (hari(d) === hari(Date.now())) return 'Hari ini ' + jamMenit(d);
  if (hari(d) === hari(Date.now() - 864e5)) return 'Kemarin ' + jamMenit(d);
  return tglJam(d);
}
const hariLagi = (tglStr) => (tglStr ? Math.ceil((new Date(tglStr + 'T23:59:59+07:00') - Date.now()) / 864e5) : null);
const mb = (n) => (n == null ? '—' : n >= 1024 ? (n / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' GB' : n + ' MB');

// ---------------------------------------------------------------- data contoh (mode demo)
function dataDemo() {
  const now = Date.now(), h = (j) => new Date(now - j * 36e5).toISOString(), d = (n) => new Date(now + n * 864e5).toISOString().slice(0, 10);
  const klinik = [
    { id: 'k1', lat: -0.0263, lng: 109.3425, nama: 'Klinik Gigi Harmoni', kota: 'Pontianak', nama_pemilik: 'drg. Sari', paket: 'PREMIUM', aktif_sampai: d(17), status_lisensi: 'AKTIF', instalasi_id: 'INS-4TQP-9MZA', versi: 'V1.6.711.117', lapor_terakhir: h(14), akun_aktif: 6, email_sisa: 88, drive_terpakai_mb: 2150, drive_kuota_mb: 15360, wa_sisa: 640, wa_aktif_sampai: d(40), trigger_jalan: 3, trigger_total: 3, kota_buka_terakhir: 'Pontianak', buka_luar_kota_7h: 0, bantuan_sampai: new Date(now + 18 * 36e5).toISOString(), dibuat_pada: h(900) },
    { id: 'k2', lat: -1.8526, lng: 109.9748, nama: 'Klinik Gigi Senyum Ceria', kota: 'Ketapang', nama_pemilik: 'drg. Budi', paket: 'PREMIUM', aktif_sampai: d(47), status_lisensi: 'AKTIF', instalasi_id: 'INS-7HQM-W2XK', versi: 'V1.6.711.110', lapor_terakhir: h(0.5), akun_aktif: 7, email_sisa: 74, drive_terpakai_mb: 1400, drive_kuota_mb: 15360, wa_sisa: 812, wa_aktif_sampai: d(19), trigger_jalan: 3, trigger_total: 3, kota_buka_terakhir: 'Surabaya', buka_luar_kota_7h: 3, dibuat_pada: h(1080) },
    { id: 'k3', lat: 0.9060, lng: 108.9872, whatsapp: '6281200000555', nama: 'drg. Rani Dental Care', kota: 'Singkawang', nama_pemilik: 'drg. Rani', paket: 'PREMIUM', aktif_sampai: d(5), status_lisensi: 'AKTIF', instalasi_id: 'INS-2KFD-QW8N', versi: 'V1.6.711.117', lapor_terakhir: h(10), akun_aktif: 3, email_sisa: 95, drive_terpakai_mb: 640, drive_kuota_mb: 15360, wa_sisa: 38, wa_aktif_sampai: d(6), trigger_jalan: 3, trigger_total: 3, kota_buka_terakhir: 'Singkawang', buka_luar_kota_7h: 0, dibuat_pada: h(2000) },
    { id: 'k4', lat: 0.0743, lng: 111.4950, nama: 'Praktik Gigi Mutiara', kota: 'Sintang', nama_pemilik: 'drg. Ayu', whatsapp: '6281200000321', email: 'ayu@contoh.id', paket: 'LITE', aktif_sampai: null, status_lisensi: 'AKTIF', instalasi_id: 'INS-8PLM-3RTA', versi: 'V1.6.711.112', lapor_terakhir: h(150), akun_aktif: 2, email_sisa: 12, drive_terpakai_mb: 310, drive_kuota_mb: 15360, wa_sisa: null, trigger_jalan: 2, trigger_total: 3, kota_buka_terakhir: 'Sintang', buka_luar_kota_7h: 0, dibuat_pada: h(2400) },
    { id: 'k5', nama: 'drg. Fajar', kota: 'Singkawang', nama_pemilik: 'drg. Fajar', paket: 'LITE', aktif_sampai: null, status_lisensi: 'AKTIF', instalasi_id: null, dibuat_pada: h(60) },
    { id: 'k6', nama: 'Klinik Gigi Pelangi', kota: 'Sambas', nama_pemilik: 'drg. Wulan', whatsapp: '6281200000654', email: 'wulan@contoh.id', paket: 'DEMO', aktif_sampai: d(3), status_lisensi: 'AKTIF', instalasi_id: 'INS-5WLN-PLG1', versi: 'V1.6.711.157', lapor_terakhir: h(3), akun_aktif: 2, dibuat_pada: h(260) },
  ];
  const pesanan = [
    { id: 'p1', nomor: 'PSN-261217-7QKD', dibuat_pada: h(6.5), nama_klinik: 'Klinik Gigi Bahagia', nama_pemilik: 'drg. Lestari', kota: 'Sintang', whatsapp: '6281200000123', email: 'lestari@contoh.id', paket: 'PREMIUM', periode: 'TAHUNAN', harga_rp: 2990000, status: 'BARU' },
    { id: 'p2', nomor: 'PSN-261217-2MFA', dibuat_pada: h(11), nama_klinik: 'drg. Rani Dental Care', nama_pemilik: 'drg. Rani', kota: 'Singkawang', whatsapp: '6281200000456', email: 'rani@contoh.id', paket: 'PREMIUM', periode: 'BULANAN', harga_rp: 299000, status: 'BARU', klinik_id: 'k3' },
    { id: 'p3', nomor: 'PSN-261215-P4QZ', dibuat_pada: h(55), nama_klinik: 'drg. Fajar', nama_pemilik: 'drg. Fajar', kota: 'Singkawang', whatsapp: '6281200000789', email: 'fajar@contoh.id', paket: 'LITE', periode: null, harga_rp: 1250000, status: 'LUNAS', lunas_pada: h(54), klinik_id: 'k5' },
    { id: 'p4', nomor: 'PSN-261214-ZZ9K', dibuat_pada: h(100), nama_klinik: 'Tes Tes', nama_pemilik: 'Contoh Iseng', kota: 'Pontianak', whatsapp: '6281200000999', email: 'iseng@contoh.id', paket: 'LITE', periode: null, harga_rp: 0, status: 'BATAL', catatan: 'Otomatis: tidak dibayar 3 hari' },
    { id: 'p5', nomor: 'CBA-261224-K7WM', dibuat_pada: h(2), nama_klinik: 'Klinik Gigi Nusantara', nama_pemilik: 'drg. Hendra', kota: 'Pontianak', whatsapp: '6281200000777', email: 'hendra@contoh.id', paket: 'PREMIUM', periode: 'COBA', harga_rp: 0, status: 'BARU', jenis: 'COBA', catatan: 'Minta masa coba 14 hari' },
    { id: 'p7', nomor: 'PSN-261112-H4RM', dibuat_pada: h(24 * 43.2), nama_klinik: 'Klinik Gigi Harmoni', nama_pemilik: 'drg. Sari', kota: 'Pontianak', whatsapp: '6281200000111', email: 'sari@contoh.id', paket: 'PREMIUM', periode: 'BULANAN', bulan: 1, harga_rp: 299000, status: 'LUNAS', lunas_pada: h(24 * 43), lunas_oleh: 'guntur@demo', klinik_id: 'k1', jenis: 'BELI', _rincian: { paket_sebelum: 'DEMO', aktif_sebelum: d(-38), aktif_sesudah: d(-13) } },
    { id: 'p8', nomor: 'TGH-261209-R2SN', dibuat_pada: h(24 * 16), nama_klinik: 'Klinik Gigi Harmoni', nama_pemilik: 'drg. Sari', kota: 'Pontianak', whatsapp: '6281200000111', email: 'sari@contoh.id', paket: 'PREMIUM', periode: 'BULANAN', bulan: 1, harga_rp: 299000, status: 'LUNAS', lunas_pada: h(24 * 15), lunas_oleh: 'guntur@demo', klinik_id: 'k1', jenis: 'PERPANJANG', _rincian: { paket_sebelum: 'PREMIUM', aktif_sebelum: d(-13), aktif_sesudah: d(17) } },
    { id: 'p6', nomor: 'PSN-261224-WL8P', dibuat_pada: h(1), nama_klinik: 'Klinik Gigi Pelangi', nama_pemilik: 'drg. Wulan', kota: 'Sambas', whatsapp: '6281200000654', email: 'wulan@contoh.id', paket: 'PREMIUM', periode: 'TAHUNAN', bulan: 12, harga_rp: 2990000, status: 'BARU', jenis: 'BELI' },
  ];
  const kode = [
    { id: 'c1', klinik_id: 'k5', akhiran: 'P4QZ', dibuat_pada: h(54), berlaku_sampai: new Date(now + 12 * 864e5).toISOString(), dipakai_pada: null, dicabut_pada: null },
    { id: 'c2', klinik_id: 'k2', akhiran: 'LCB8', dibuat_pada: h(1090), berlaku_sampai: h(800), dipakai_pada: h(1080), dicabut_pada: null },
  ];
  const bantuan = [{ id: 'a1', klinik_id: 'k1', diminta_pada: h(1.3), diminta_oleh: 'drg. Sari', alasan: 'Struk kasir tidak tercetak sejak update kemarin, printer 58 mm sudah dicek nyala.', berlaku_sampai: new Date(now + 18 * 36e5).toISOString(), dicabut_pada: null }];
  const audit = [
    { waktu: h(0.5), pelaku: 'INS-7HQM-W2XK', aksi: 'LAPOR', objek: null, klinik_id: 'k2' },
    { waktu: h(27), pelaku: 'INS-7HQM-W2XK', aksi: 'BUKA_LUAR_KOTA', objek: 'Surabaya', klinik_id: 'k2' },
    { waktu: h(1080), pelaku: 'INS-7HQM-W2XK', aksi: 'AKTIVASI', objek: 'KGK-…-LCB8', klinik_id: 'k2' },
  ];
  const toko = { toko: { buka: false, bank: '', rekening: '', atas_nama: '', whatsapp: '', catatan: '' }, paket: [
    { kode: 'LITE', nama: 'KGK Pro Dental Lite (sekali bayar)', harga_rp: 1250000, bulan: null, aktif: true, keterangan: 'Sekali bayar untuk praktik kecil. RME, odontogram, resep, kasir, laporan dan stok dasar.' },
    { kode: 'PREMIUM_BULANAN', nama: 'KGK Pro Dental Premium bulanan', harga_rp: 299000, bulan: 1, aktif: true, keterangan: 'Langganan bulanan. Semua modul yang sudah dirilis.' },
    { kode: 'PREMIUM_TAHUNAN', nama: 'KGK Pro Dental Premium tahunan', harga_rp: 2990000, bulan: 12, aktif: true, keterangan: 'Langganan tahunan, lebih hemat. Semua modul yang sudah dirilis.' }] };
  toko.paket.forEach((x) => (x.produk = 'kgk-basic'));
  toko.paket.push({ kode: 'CONTOH_BIDAN_BULANAN', produk: 'contoh-bidan', nama: 'Contoh Bidan bulanan', harga_rp: 150000, bulan: 1, aktif: true, keterangan: 'Contoh paket untuk produk yang belum dijual.' });
  toko.produk = [
    { kode: 'kgk-basic', nama: 'KGK Pro Dental', untuk: 'Dokter gigi & klinik gigi', tagline: 'Rekam medis, antrean, kasir dan laporan klinik gigi di Google Drive milik klinik sendiri.', deskripsi: '', fitur: ['Rekam medis & odontogram', 'Antrean & booking', 'Kasir & laporan', 'Data di Google Drive klinik'], ikon: 'gigi', warna: '#0f766e', halaman: 'beli.html', demo: 'demo/', status: 'TERSEDIA', urutan: 1, jumlah_klinik: 5, jumlah_pesanan: 3, jumlah_minat: 0, ekstra: { coba_hari: 14, upgrade: { jenis: 'RP', nilai: 500000 }, galeri: [], banding: [{ fitur: 'Rekam medis & odontogram', nilai: { LITE: 'ya', PREMIUM_BULANAN: 'ya', PREMIUM_TAHUNAN: 'ya' } }, { fitur: 'Kirim WA pengingat', nilai: { LITE: 'tidak', PREMIUM_BULANAN: 'ya', PREMIUM_TAHUNAN: 'ya' } }, { fitur: 'Akun staf', nilai: { LITE: '2 akun', PREMIUM_BULANAN: 'Tanpa batas', PREMIUM_TAHUNAN: 'Tanpa batas' } }] } },
    { kode: 'contoh-bidan', nama: 'Contoh: Aplikasi Bidan', untuk: 'Bidan praktik mandiri', tagline: 'Contoh produk berstatus Segera hadir. Pengunjung bisa mendaftar "Kabari saya".', deskripsi: '', fitur: ['Contoh fitur 1', 'Contoh fitur 2'], ikon: 'bayi', warna: '#be185d', halaman: null, demo: null, status: 'SEGERA', urutan: 2, jumlah_klinik: 0, jumlah_pesanan: 0, jumlah_minat: 2 },
    { kode: 'contoh-dokter', nama: 'Contoh: Aplikasi Dokter Umum', untuk: 'Dokter umum & klinik pratama', tagline: 'Contoh produk tersembunyi, belum tampil di website.', deskripsi: '', fitur: [], ikon: 'stetoskop', warna: '#1d4ed8', halaman: null, demo: null, status: 'SEMBUNYI', urutan: 3, jumlah_klinik: 0, jumlah_pesanan: 0, jumlah_minat: 0 }];
  toko.minat = [
    { id: 2, produk: 'contoh-bidan', nama: 'Bidan Contoh A', whatsapp: '6281200000001', kota: 'Pontianak', profesi: 'Bidan', catatan: null, dibuat_pada: h(3), dihubungi_pada: null },
    { id: 1, produk: 'contoh-bidan', nama: 'Bidan Contoh B', whatsapp: '6281200000002', kota: 'Sambas', profesi: 'Bidan', catatan: 'Praktik mandiri, 1 asisten', dibuat_pada: h(30), dihubungi_pada: h(20) }];
  toko.voucher = [{ kode: 'FOUNDING12', keterangan: '12 klinik pertama', jenis: 'PERSEN', nilai: 33, maks_potongan: 1000000, min_belanja: 0, paket: ['PREMIUM_TAHUNAN'], kuota: 12, terpakai: 3, mulai: null, sampai: '2027-03-31', aktif: true }];
  try { const t = JSON.parse(localStorage.getItem('kgk-portal-toko-demo') || 'null'); if (t) Object.assign(toko, t); } catch { /* abaikan */ }
  const tiket = [
    { id: 't1', nomor: 'TKT-261218-AB12', klinik_id: 'k1', klinik: 'Klinik Gigi Harmoni', judul: 'Struk kasir tidak tercetak', kategori: 'CETAK', status: 'BARU', dibuat_oleh: 'drg. Sari', dibuat_pada: h(1.5), diubah_pada: h(1.2), belum_dibaca: true,
      pesan: [{ dari: 'KLINIK', nama: 'drg. Sari', isi: 'Sejak update kemarin struk kasir tidak keluar. Printer 58 mm sudah dicek, lampunya nyala.', dibuat_pada: h(1.5) }, { dari: 'KLINIK', nama: 'drg. Sari', isi: 'Sudah saya nyalakan Akses Bantuan juga ya.', dibuat_pada: h(1.2) }] },
    { id: 't2', nomor: 'TKT-261216-CD34', klinik_id: 'k2', klinik: 'Klinik Gigi Senyum Ceria', judul: 'Saran: laporan pendapatan per dokter', kategori: 'SARAN', status: 'DIBALAS', dibuat_oleh: 'drg. Budi', dibuat_pada: h(50), diubah_pada: h(46), belum_dibaca: false,
      pesan: [{ dari: 'KLINIK', nama: 'drg. Budi', isi: 'Boleh ditambah laporan pendapatan per dokter per bulan?', dibuat_pada: h(50) }, { dari: 'ADMIN', nama: 'Tim KGK · Guntur', isi: 'Siap, kami catat untuk versi berikutnya. Terima kasih masukannya!', dibuat_pada: h(46) }] },
    { id: 't3', nomor: 'TKT-261210-EF56', klinik_id: 'k3', klinik: 'drg. Rani Dental Care', judul: 'Lupa sandi akun asisten', kategori: 'AKUN', status: 'SELESAI', dibuat_oleh: 'drg. Rani', dibuat_pada: h(200), diubah_pada: h(190), belum_dibaca: false,
      pesan: [{ dari: 'KLINIK', nama: 'drg. Rani', isi: 'Asisten saya lupa sandi.', dibuat_pada: h(200) }, { dari: 'ADMIN', nama: 'Tim KGK · Guntur', isi: 'Pemilik bisa reset dari Pengguna & SDM › Akun. Sudah bisa ya, Dok?', dibuat_pada: h(195) }] }];
  klinik[0].db_sel_persen = 24.6; klinik[0].db_sel_terpakai = 2460000; klinik[0].db_sheet = 31; klinik[0].db_file_mb = 18; klinik[0].app_url = 'https://script.google.com/macros/s/CONTOH-DEMO-HARMONI/exec'; klinik.forEach((x, i) => { x.script_id = 'SCRIPT-DEMO-' + (i + 1) + '-ABCDEFGHIJKLMNOPQRSTUV'; }); if (klinik[1]) klinik[1].cadangan_ok = false; klinik[0].whatsapp = klinik[0].whatsapp || '081234567890';
  klinik[1].db_sel_persen = 83.2; klinik[1].db_sel_terpakai = 8320000; klinik[1].db_sheet = 44; klinik[1].db_file_mb = 61;
  klinik[2].db_sel_persen = 9.4; klinik[2].db_sel_terpakai = 940000; klinik[2].db_sheet = 27; klinik[2].db_file_mb = 6;
  const demo = [
    { id: 3, nama: 'drg. Sinta Putri', whatsapp: '6281234567890', profesi: 'Dokter gigi', klinik: 'Klinik Gigi Sehat', kota: 'Kota Bandung', sumber: 'instagram.com', jumlah_kunjungan: 3, dibuat_pada: h(5), terakhir_pada: h(1), dihubungi_pada: null, catatan: null },
    { id: 2, nama: 'Andi Pratama', whatsapp: '6285700011122', profesi: 'Terapis gigi', klinik: null, kota: 'Kab. Sleman', sumber: null, jumlah_kunjungan: 1, dibuat_pada: h(30), terakhir_pada: h(30), dihubungi_pada: null, catatan: null },
    { id: 1, nama: 'drg. Bima Santoso', whatsapp: '6281399988877', profesi: 'Pemilik klinik', klinik: 'Bima Dental Care', kota: 'Kota Surabaya', sumber: 'google.com', jumlah_kunjungan: 2, dibuat_pada: h(90), terakhir_pada: h(60), dihubungi_pada: h(70), catatan: 'Minat Premium tahunan, telepon lagi Senin' }];
  return { demo, tiket, tiketSiap: true, toko, klinik, pesanan, kode, bantuan, audit, infra: { db_bytes: 40054784, baris: 4812, koneksi: 6, koneksi_maks: 60, email_portal: { siap: true, terkirim_24j: 7, gagal_24j: 0, menunggu: 0, terakhir: h(2), total: 31 } }, latensi: 142,
    tim: [{ email: 'guntur@demo', nama: 'Guntur', peran: 'PEMILIK', aktif: true, sudah_daftar: true, terakhir_masuk: new Date().toISOString() }, { email: 'rina@contoh.id', nama: 'Rina (Admin Penjualan)', peran: 'STAF', aktif: true, sudah_daftar: true, terakhir_masuk: new Date(Date.now() - 864e5).toISOString() }, { email: 'dodi@contoh.id', nama: 'Dodi', peran: 'STAF', aktif: true, sudah_daftar: false, terakhir_masuk: null }] };
}

// ---------------------------------------------------------------- state & muat data
let S = null;
let email = '';
let namaAdmin = '';
let peran = '';
const pemilik = () => DEMO || peran === 'PEMILIK';

async function muat() {
  if (DEMO) { S = dataDemo(); return; }
  const t0 = performance.now();
  const infra = await sb.rpc('admin_status_infra');
  const latensi = Math.round(performance.now() - t0);
  // V1.7.14: pesanan BARU > 3 hari tanpa bukti bayar dibatalkan otomatis agar daftar tidak penuh pesanan iseng.
  const rp3 = await sb.rpc('admin_rapikan_pesanan', { p_hari: 3 });
  if (!rp3.error && rp3.data > 0) setTimeout(() => toast(`${rp3.data} pesanan lewat 3 hari tanpa bayar dibatalkan otomatis. Lihat di Semua Pesanan › Batal.`), 600);
  const [k, p, c, b] = await Promise.all([
    sb.from('v_klinik').select('*').order('dibuat_pada', { ascending: false }),
    sb.from('pesanan').select('*').order('dibuat_pada', { ascending: false }).limit(100),
    sb.from('kode_aktivasi').select('id,klinik_id,akhiran,dibuat_pada,berlaku_sampai,dipakai_pada,dicabut_pada').order('dibuat_pada', { ascending: false }).limit(50),
    sb.from('akses_bantuan').select('*').is('dicabut_pada', null).gt('berlaku_sampai', new Date().toISOString()).order('diminta_pada', { ascending: false }),
  ]);
  const galat = [infra, k, p, c, b].find((r) => r.error);
  if (galat) throw galat.error;
  const cfg = await sb.rpc('admin_pengaturan');
  if (!cfg.error && cfg.data) { CFG = { ...CFG_DASAR, ...cfg.data }; simpanCfgLokal(CFG); terapkanCfg(); }
  let tim = [];
  if (pemilik()) { const t = await sb.rpc('admin_daftar_tim'); if (t.error) throw t.error; tim = t.data || []; }
  const cl = await sb.from('klinik').select('id,catatan_internal,label');
  CATATAN = cl.error ? {} : Object.fromEntries((cl.data || []).map((x) => [x.id, { catatan_internal: x.catatan_internal || '', label: x.label || [] }]));
  const tk = await sb.rpc('admin_toko');
  const tt = await sb.rpc('admin_tiket');
  const bk = await sb.rpc('admin_bukti_ringkas');
  const pd = await sb.rpc('admin_pengunjung_demo');
  S = { toko: tk.error ? null : tk.data, klinik: k.data, pesanan: p.data, kode: c.data, bantuan: b.data, audit: [], infra: infra.data, latensi, tim, tiket: tt.error ? [] : tt.data || [], tiketSiap: !tt.error, bukti: bk.error ? {} : bk.data || {}, demo: pd.error ? [] : pd.data || [] };
}

// ---------------------------------------------------------------- turunan
const namaKlinik = (id) => S.klinik.find((k) => k.id === id)?.nama || '—';
const demoBaru = () => (S.demo || []).filter((d) => !d.dihubungi_pada && Date.now() - new Date(d.dibuat_pada) < 14 * 864e5);
const tiketBaru = () => (S.tiket || []).filter((t) => t.belum_dibaca && t.status !== 'SELESAI');
function peringatan() {
  const w = [];
  const db = demoBaru();
  if (db.length) w.push({ jenis: 'biru', ik: 'mata', judul: 'Pengunjung demo baru', teks: db.length === 1 ? `${db[0].nama}${db[0].kota ? ' (' + db[0].kota + ')' : ''} mencoba demo dan belum dihubungi` : `${db.length} orang mencoba demo dan belum dihubungi`, ke: '#demo', tombol: 'Hubungi' });
  const tb = tiketBaru();
  if (tb.length) w.push({ jenis: 'biru', ik: 'surat', judul: 'Tiket Bantuan baru', teks: tb.length === 1 ? `${tb[0].klinik || namaKlinik(tb[0].klinik_id)}: ${tb[0].judul}` : `${tb.length} tiket dari klinik menunggu dibalas`, ke: '#tiket', tombol: 'Balas' });
  for (const k of S.klinik) {
    if (k.buka_luar_kota_7h > 0) w.push({ jenis: 'merah', ik: 'pin', judul: 'Peringatan Lokasi', teks: `${k.nama} terdaftar di ${k.kota}, tapi aplikasinya dibuka dari ${k.kota_buka_terakhir} ${k.buka_luar_kota_7h} kali minggu ini`, ke: '#klinik/' + k.id, tombol: 'Periksa' });
    const sisa = hariLagi(k.aktif_sampai);
    if (k.paket === 'PREMIUM' && sisa != null && sisa <= 7) w.push({ jenis: 'kuning', ik: 'jam', judul: 'Pengingat Langganan', teks: `${k.nama} · Premium ${sisa >= 0 ? 'habis ' + tgl(k.aktif_sampai) + ' (' + sisa + ' hari lagi)' : 'sudah lewat ' + -sisa + ' hari'}`, ke: '#klinik/' + k.id, tombol: 'Lihat' });
    if (k.db_sel_persen >= 80) w.push({ jenis: 'merah', ik: 'db', judul: 'Database klinik hampir penuh', teks: `${k.nama} memakai ${String(k.db_sel_persen).replace('.', ',')}% dari batas 10 juta sel Google Sheets`, ke: '#klinik/' + k.id, tombol: 'Lihat' });
    if (k.instalasi_id && k.cadangan_ok === false) w.push({ jenis: 'merah', ik: 'db', judul: 'Cadangan harian gagal', teks: `${k.nama}: cadangan otomatis terakhir gagal${k.cadangan_pada ? ' (' + relatif(k.cadangan_pada) + ')' : ''}. Minta Pemilik membuka aplikasi atau nyalakan Akses Bantuan.`, ke: '#klinik/' + k.id, tombol: 'Lihat' });
    if (k.instalasi_id && k.lapor_terakhir && Date.now() - new Date(k.lapor_terakhir) > 2 * 864e5 && Date.now() - new Date(k.lapor_terakhir) <= 3 * 864e5) w.push({ jenis: 'kuning', ik: 'denyut', judul: 'Laporan klinik terlambat', teks: `${k.nama} tidak lapor sejak ${relatif(k.lapor_terakhir)}`, ke: '#rilis', tombol: 'Patroli' });
    if (k.instalasi_id && (!k.lapor_terakhir || Date.now() - new Date(k.lapor_terakhir) > 3 * 864e5)) w.push({ jenis: 'biru', ik: 'denyut', judul: 'Pengingat Laporan Klinik', teks: `${k.nama} tidak lapor sejak ${relatif(k.lapor_terakhir)}`, ke: '#klinik/' + k.id, tombol: 'Lihat' });
  }
  return w;
}
function statusChip(k) {
  if (!k.instalasi_id) return `<span class="chip kuning">${ik('kunci')}Belum aktif</span>`;
  if (k.buka_luar_kota_7h > 0) return `<span class="chip merah">${ik('pin')}Lokasi janggal</span>`;
  const s = k.status_lisensi;
  if (s === 'AKTIF') return `<span class="chip hijau">${ik('centang')}Aktif</span>`;
  if (s === 'TENGGANG') return `<span class="chip kuning">${ik('jam')}Tenggang</span>`;
  return `<span class="chip merah">${ik('silang')}${s === 'DICABUT' ? 'Dicabut' : 'Terbatas'}</span>`;
}
const daftarProduk = () => (S && S.toko && S.toko.produk) || [];
const namaProduk = (kode) => (daftarProduk().find((p) => p.kode === (kode || 'kgk-basic')) || {}).nama || (kode === 'kgk-basic' || !kode ? 'KGK Pro Dental' : kode);
const jenisLisensi = (paket, periode) => periode === 'COBA' ? 'Masa coba' : ({ PREMIUM: 'Premium', LITE: 'Lite', DEMO: 'Masa coba', PENGEMBANG: 'Pengembang' }[paket] || paket) + (paket === 'PREMIUM' && periode ? ' · ' + String(periode).replace('_BULAN', ' bulan').toLowerCase() : '');
const produk = (k) => `<span class="chip ${k.paket === 'PREMIUM' ? 'biru' : 'abu'}">${ik('perisai')}${esc(namaProduk(k.produk))} ${esc(jenisLisensi(k.paket))}</span>`;

// ---------------------------------------------------------------- komponen
const strip = (w) => `<div class="strip ${w.jenis}"><span class="ik">${ik(w.ik)}</span><div><b>${esc(w.judul)}</b><small>${esc(w.teks)}</small></div><a class="btn" href="${w.ke}">${esc(w.tombol)}${ik('kanan')}</a></div>`;
const kartu = (ikon, judul, isi, ekstra = '', cls = '') => `<section class="kartu ${cls}"><div class="bar">${ik(ikon)}<h2>${esc(judul)}</h2>${ekstra}</div>${isi}</section>`;
const meter = (pct, warna) => `<div class="meter"><i style="width:${Math.max(2, Math.min(100, pct))}%;background:${warna}"></i></div>`;
const warnaPct = (sisaPct) => (sisaPct <= 10 ? 'var(--merah)' : sisaPct <= 25 ? '#c98a00' : 'var(--hijau)');

// V1.7.30: aksi cepat di daftar Klinik Pelanggan (WhatsApp Pemilik + Minta akses / Masuk).
function aksiKlinik(k) {
  const wa = nomorWa(k.whatsapp), aktif = (S.bantuan || []).some((x) => x.klinik_id === k.id);
  const t = [];
  if (wa) t.push(`<a class="btn btn-garis kecil" target="_blank" rel="noopener" href="https://wa.me/${esc(wa)}">${ik('wa')}WhatsApp</a>`);
  let r = null; try { r = rilisUntuk(k); } catch { r = null; }
  if (r && k.versi && bandingVersi(r.versi, k.versi) > 0 && pemilik()) t.push(wa ? `<a class="btn btn-garis kecil" target="_blank" rel="noopener" data-ingatkan="${esc(k.id)}" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(pesanUpdate(k, r))}">${ik('wa')}Ingatkan update</a>` : `<button type="button" class="btn btn-garis kecil" data-ingatkan="${esc(k.id)}">${ik('atas')}Ingatkan update</button>`);
  if (aktif) t.push(`<a class="btn btn-garis kecil" href="#bantuan">${ik('perisai')}Masuk</a>`);
  else if (k.instalasi_id && pemilik()) t.push(`<button type="button" class="btn btn-garis kecil" data-minta-bantuan="${esc(k.id)}">${ik('perisai')}${k.minta_bantuan_pada ? 'Menunggu izin' : 'Minta akses'}</button>`);
  return t.length ? `<span class="baris-tombol aksi-versi aksi-klinik">${t.join('')}</span>` : '';
}
function tabelKlinik(daftar) {
  if (!daftar.length) return '<div class="kosong">Belum ada klinik. Klinik muncul setelah pesanan ditandai lunas.</div>';
  return `<div class="gulir"><table><thead><tr><th class="kiri">Klinik</th><th>Produk</th><th>Masa aktif</th><th>Versi</th><th>Lapor terakhir</th><th>Status</th><th class="aksi-lebar">Aksi</th></tr></thead><tbody>${daftar.map((k) =>
    `<tr class="klik" data-ke="#klinik/${esc(k.id)}"><td class="kiri"><b>${esc(k.nama)}</b><small>${esc(k.kota || '—')} · ${esc(k.nama_pemilik)}</small>${aksiKlinik(k) ? `<span class="aksi-hp aksi-klinik-hp">${aksiKlinik(k)}</span>` : ''}</td><td>${produk(k)}</td><td>${k.aktif_sampai ? 's.d. ' + tgl(k.aktif_sampai) : 'Permanen'}</td><td>${esc(k.versi || '—')}</td><td>${k.instalasi_id ? relatif(k.lapor_terakhir) : 'Belum aktif'}</td><td>${statusChip(k)}</td><td class="aksi-lebar">${aksiKlinik(k)}</td></tr>`).join('')}</tbody></table></div>`;
}

// V1.7.16: pemakaian Pengirim Email portal (Gmail Pemilik) — kode aktivasi & salinan bukti bayar.
function tileEmailPortal(e) {
  if (!e) return '';
  const BATAS = 100, sisa = Math.max(0, BATAS - (e.terkirim_24j || 0)), pct = (sisa / BATAS) * 100;
  const [txt, j] = !e.siap ? ['Belum dipasang', 'abu'] : e.gagal_24j ? [e.gagal_24j + ' gagal', 'merah'] : sisa <= 20 ? ['Menipis', 'kuning'] : ['Aman', 'hijau'];
  const ket = !e.siap ? 'Pengirim Email belum terhubung ke portal.' : `${e.terkirim_24j || 0} terkirim 24 jam terakhir${e.menunggu ? ` · ${e.menunggu} sedang dikirim` : ''} · ${e.terakhir ? 'terakhir ' + relatif(e.terakhir) : 'belum pernah kirim'}`;
  return `<div class="lebar"><div class="judul"><span class="ik">${ik('surat')}</span>Email Portal<span class="chip ${j}">${esc(txt)}</span></div>
      <div class="angka">± ${sisa} <small>/ ${BATAS} sisa kuota Gmail-mu (24 jam)</small></div>${meter(pct, warnaPct(pct))}
      <p>${esc(ket)} · untuk kode aktivasi pembeli & salinan bukti bayar</p></div>`;
}
function panelKuota() {
  const inf = S.infra || {};
  const dbMb = (inf.db_bytes || 0) / 1048576, dbPct = (dbMb / 500) * 100;
  const aktif = S.klinik.filter((k) => k.instalasi_id);
  const minBy = (f) => aktif.filter((k) => k[f] != null).sort((a, b) => a[f] - b[f])[0];
  const em = minBy('email_sisa'), wa = minBy('wa_sisa');
  const dr = aktif.filter((k) => k.drive_terpakai_mb != null).sort((a, b) => b.drive_terpakai_mb / (b.drive_kuota_mb || 1) - a.drive_terpakai_mb / (a.drive_kuota_mb || 1))[0];
  const chip = (txt, j) => `<span class="chip ${j}">${esc(txt)}</span>`;
  const jml = (f, batas) => aktif.filter((k) => k[f] != null && k[f] <= batas).length;
  const emLow = jml('email_sisa', 20), waLow = jml('wa_sisa', 50);
  const trg = aktif.filter((k) => k.trigger_total && k.trigger_jalan < k.trigger_total).length;
  const isi = `<div class="kuota">
    <div><div class="judul"><span class="ik">${ik('db')}</span>Supabase${chip(dbPct < 80 ? 'Sehat' : 'Hampir penuh', dbPct < 80 ? 'hijau' : 'merah')}</div>
      <div class="angka">${dbMb.toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB <small>/ 500 MB</small></div>${meter(dbPct, dbPct < 80 ? 'var(--hijau)' : 'var(--merah)')}
      <p>${Number(inf.baris || 0).toLocaleString('id-ID')} baris · ${inf.koneksi ?? '—'} / ${inf.koneksi_maks ?? '—'} koneksi · ${S.latensi} ms</p></div>
    <div><div class="judul"><span class="ik">${ik('surat')}</span>Email Klinik${chip(emLow ? emLow + ' menipis' : 'Aman', emLow ? 'kuning' : 'hijau')}</div>
      <div class="angka">${em ? em.email_sisa : '—'} <small>sisa terendah hari ini</small></div>${meter(em ? em.email_sisa : 0, warnaPct(em ? em.email_sisa : 100))}
      <p>${em ? esc(em.nama) + ' · Gmail biasa 100 penerima/hari' : 'Belum ada laporan klinik.'}</p></div>
    <div><div class="judul"><span class="ik">${ik('wa')}</span>WhatsApp${chip(waLow ? waLow + ' hampir habis' : 'Aman', waLow ? 'merah' : 'hijau')}</div>
      <div class="angka">${wa ? wa.wa_sisa.toLocaleString('id-ID') : '—'} <small>kuota terendah</small></div>${meter(wa ? Math.min(100, wa.wa_sisa / 10) : 0, wa && wa.wa_sisa <= 50 ? 'var(--merah)' : 'var(--hijau)')}
      <p>${wa ? esc(wa.nama) + (wa.wa_aktif_sampai ? ' · aktif s.d. ' + tgl(wa.wa_aktif_sampai) : '') : 'Belum ada laporan WhatsApp.'}</p></div>
    <div><div class="judul"><span class="ik">${ik('drive')}</span>Drive${chip(dr && dr.drive_terpakai_mb / dr.drive_kuota_mb > 0.8 ? 'Hampir penuh' : 'Aman', dr && dr.drive_terpakai_mb / dr.drive_kuota_mb > 0.8 ? 'merah' : 'hijau')}</div>
      <div class="angka">${dr ? mb(dr.drive_terpakai_mb) : '—'} <small>/ ${dr ? mb(dr.drive_kuota_mb) : '—'} tertinggi</small></div>${meter(dr ? (dr.drive_terpakai_mb / dr.drive_kuota_mb) * 100 : 0, 'var(--hijau)')}
      <p>${dr ? esc(dr.nama) : 'Belum ada laporan Drive.'}</p></div>${tileEmailPortal(inf.email_portal)}</div>
    <div class="kaki-kuota"><span class="chip hijau">${ik('perisai')}Tanda tangan HMAC aktif</span><span>Trigger klinik: ${trg ? `<b style="color:var(--merah)">${trg} klinik ada trigger mati</b>` : 'semua jalan'}</span><span style="margin-left:auto">Angka dari laporan harian ${aktif.length} klinik · tanpa data pasien</span></div>`;
  return kartu('server', 'Status Infrastruktur', isi, `<span class="pil-garis" style="cursor:default">${jamMenit(Date.now())}</span>`, 'tegas');
}

// ---------------------------------------------------------------- halaman
function sapaan() {
  const j = Number(fmt(Date.now(), { hour: '2-digit', hour12: false }));
  return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
}
function hero({ judul, sub, tombol = '', kpi = '' }) {
  return `<section class="hero"><span class="pil">${ik('kalender')}${fmt(Date.now(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h1>${judul}</h1><p>${sub}</p>${tombol ? `<div class="baris-tombol">${tombol}</div>` : ''}${kpi ? `<div class="kpi">${kpi}</div>` : ''}</section>`;
}
const tileKpi = (ikon, nilai, label, tambahan = '') => `<div><span class="ik">${ik(ikon)}</span><div style="min-width:0"><b>${nilai}</b><span>${esc(label)}${tambahan ? `<span class="lg"> ${esc(tambahan)}</span>` : ''}</span></div></div>`;

function halRingkasan() {
  if (!RILIS) muatRilis().then(() => { if (/^#(beranda|ringkasan)?$/.test(location.hash)) router(); }).catch(() => {});
  const aktif = S.klinik.filter((k) => k.instalasi_id && k.status_lisensi !== 'DICABUT').length;
  const bulanIni = fmt(Date.now(), { year: 'numeric', month: '2-digit' });
  const pendapatan = S.pesanan.filter((p) => p.status === 'LUNAS' && fmt(p.lunas_pada, { year: 'numeric', month: '2-digit' }) === bulanIni).reduce((a, p) => a + p.harga_rp, 0);
  const menunggu = S.pesanan.filter((p) => p.status === 'BARU').length;
  const kodeBelum = S.kode.filter((c) => !c.dipakai_pada && !c.dicabut_pada && new Date(c.berlaku_sampai) > Date.now()).length;
  const nama = namaAdmin || (email.split('@')[0] || 'Admin').replace(/^./, (c) => c.toUpperCase());
  return hero({
    judul: `${sapaan()}, ${esc(DEMO ? 'Guntur' : nama)}`,
    sub: `Portal Bisnis · ${aktif} klinik aktif, ${menunggu} pesanan menunggu dicek.`,
    tombol: `<a class="btn btn-putih" href="#pesanan">${ik('plus')}<span>Buat Kode<span class="lg"> Aktivasi</span></span></a><a class="btn btn-kaca" href="#pesanan">${ik('uang')}<span><span class="lg">Cek </span>Pembayaran</span></a>${pemilik() ? `<a class="btn btn-kaca" href="#bantuan">${ik('perisai')}<span><span class="lg">Akses </span>Bantuan</span></a>` : ''}`,
    kpi: tileKpi('klinik', aktif, 'Klinik Aktif') + tileKpi('uang', `<span class="rp-penuh">${rp(pendapatan)}</span><span class="rp-ringkas">${rpRingkas(pendapatan)}</span>`, 'Pendapatan', 'Bulan Ini') + tileKpi('pesanan', menunggu, 'Pesanan', 'Baru') + tileKpi('kunci', kodeBelum, 'Kode Siap', 'Pakai'),
  }) + peringatan().map(strip).join('') + panelKuota() + kartu('klinik', 'Klinik Terbaru', S.klinik.length ? `<div class="kl-grid kl-grid-beranda">${S.klinik.slice(0, 6).map(kartuKlinik).join('')}</div>` : tabelKlinik([]), `<a class="pil-garis" href="#klinik">Semua ${S.klinik.length} klinik</a>`, 'tegas');
}

// V1.7.41: Klinik Pelanggan ditata ulang: ringkasan, cari & saring, kartu klinik (otomatis di layar < 900 px), atau tabel.
const KL = { cari: '', saring: 'SEMUA', produk: '', urut: 'baru', tampilan: ['tabel', 'peta'].includes(localStorage.getItem('kgk-portal-klinik-tampilan')) ? localStorage.getItem('kgk-portal-klinik-tampilan') : 'kartu' };
// V1.7.48: catatan internal & label per klinik (tabel klinik, kolom baru; dibaca terpisah dari v_klinik).
let CATATAN = {};
const catatanK = (k) => (DEMO && !CATATAN._demo ? (CATATAN = { _demo: 1, k1: { catatan_internal: 'Minta pelatihan kasir untuk staf baru bulan Januari.', label: ['VIP', 'Pelatihan'] }, k3: { catatan_internal: '', label: ['Perlu follow-up'] } }) : CATATAN)[k.id] || { catatan_internal: '', label: [] };
// V1.7.48: skor kesehatan 0–100 dari tanda yang sama dengan titik warna.
function skorKlinik(k, i) {
  if (!k.instalasi_id) return null;
  i = i || infoKlinik(k);
  const kurang = [[i.habis, 40], [i.segera, 15], [!!i.baru, 15], [i.telat, 20], [k.buka_luar_kota_7h > 0, 15], [k.cadangan_ok === false, 20], [k.db_sel_persen >= 80, 15], [k.trigger_total && k.trigger_jalan < k.trigger_total, 10]];
  return Math.max(0, 100 - kurang.reduce((n, [ya, b]) => n + (ya ? b : 0), 0));
}
const chipSkor = (n) => n == null ? '' : `<span class="chip ${n >= 85 ? 'hijau' : n >= 60 ? 'kuning' : 'merah'} kecil-chip" title="Skor kesehatan aplikasi">${ik('denyut')}${n}</span>`;
// V1.7.48: WA pengingat masa aktif (H-14 / H-7 / H-1 / habis), dengan link tagihan bila sudah ada.
function linkTagihan(p) { return `https://kgkproduction.my.id/beli.html?bayar=${encodeURIComponent(p.nomor)}&wa=${encodeURIComponent(p.whatsapp || '')}${(p.produk || 'kgk-basic') !== 'kgk-basic' ? '&p=' + encodeURIComponent(p.produk) : ''}`; }
function teksIngatMasa(k) {
  const i = infoKlinik(k), tg = S.pesanan.find((p) => p.klinik_id === k.id && p.status === 'BARU' && p.jenis !== 'COBA');
  const kapan = i.sisa < 0 ? `sudah berakhir ${tgl(k.aktif_sampai)}` : i.sisa === 0 ? `berakhir hari ini (${tgl(k.aktif_sampai)})` : `berakhir ${tgl(k.aktif_sampai)}, ${i.sisa} hari lagi`;
  return `Halo ${k.nama_pemilik || 'Bapak/Ibu'}, kami dari ${(S.toko && S.toko.toko && S.toko.toko.nama_website) || 'KGK Production'}. Masa aktif ${namaProduk(k.produk)} untuk ${k.nama} ${kapan}.\n\n` +
    (tg ? `Tagihan perpanjangan sudah siap, bisa dibayar lewat QRIS, VA bank atau transfer:\n${linkTagihan(tg)}\n\n` : '') +
    `Perpanjang juga bisa langsung dari aplikasi: menu akun › Lisensi & Bantuan KGK › Perpanjang sekarang. Begitu lunas, masa aktif bertambah sendiri. Terima kasih 🙏`;
}
const perluIngatMasa = (k) => { const i = infoKlinik(k); return k.paket === 'PREMIUM' && !!k.aktif_sampai && (i.segera || i.habis) && !!nomorWa(k.whatsapp); };
const tombolIngatMasa = (k, kelas = 'btn-garis kecil', label = 'Ingatkan bayar') => perluIngatMasa(k) ? `<a class="btn ${kelas}" target="_blank" rel="noopener" title="Kirim pengingat masa aktif lewat WhatsApp" href="https://wa.me/${esc(nomorWa(k.whatsapp))}?text=${encodeURIComponent(teksIngatMasa(k))}">${ik('wa')}${label}</a>` : '';
const umurLapor = (k) => (k.lapor_terakhir ? (Date.now() - new Date(k.lapor_terakhir)) / 864e5 : Infinity);
function versiTertinggal(k) {
  if (!k.instalasi_id || !k.versi) return null;
  let r = null; try { r = rilisUntuk(k); } catch { r = null; }
  return r && bandingVersi(r.versi, k.versi) > 0 ? r.versi : null;
}
function infoKlinik(k) {
  const sisa = hariLagi(k.aktif_sampai);
  const habis = ['DICABUT', 'TERBATAS'].includes(k.status_lisensi) || (sisa != null && sisa < 0);
  const segera = !habis && sisa != null && sisa <= 14;
  const baru = versiTertinggal(k);
  const telat = !!k.instalasi_id && umurLapor(k) > 2;
  const bahaya = habis || k.buka_luar_kota_7h > 0 || k.cadangan_ok === false || (!!k.instalasi_id && umurLapor(k) > 3) || k.db_sel_persen >= 80;
  const waspada = segera || !!baru || telat || k.status_lisensi === 'TENGGANG' || (k.trigger_total && k.trigger_jalan < k.trigger_total);
  const sehat = !k.instalasi_id ? 'abu' : bahaya ? 'merah' : waspada ? 'kuning' : 'hijau';
  const alasan = [habis && 'masa aktif habis', segera && 'masa aktif segera habis', baru && 'versi tertinggal', telat && 'tidak lapor > 2 hari', k.buka_luar_kota_7h > 0 && 'lokasi janggal', k.cadangan_ok === false && 'cadangan gagal', k.db_sel_persen >= 80 && 'database hampir penuh'].filter(Boolean);
  return { sisa, habis, segera, baru, telat, sehat, alasan, aktif: !!k.instalasi_id && !habis };
}
const SARING_KL = [
  ['SEMUA', 'Semua', () => true],
  ['AKTIF', 'Aktif', (k, i) => i.aktif],
  ['SEGERA', 'Segera habis', (k, i) => i.segera],
  ['HABIS', 'Kedaluwarsa', (k, i) => i.habis],
  ['COBA', 'Masa coba', (k) => k.paket === 'DEMO'],
  ['VERSI', 'Versi lama', (k, i) => !!i.baru],
  ['LAPOR', 'Tidak lapor', (k, i) => i.telat],
  ['BELUM', 'Belum aktif', (k) => !k.instalasi_id],
];
function pendapatanBulanan() {
  // Perkiraan pendapatan langganan per bulan: pembayaran Premium terakhir tiap klinik yang masih aktif.
  let total = 0;
  S.klinik.forEach((k) => {
    if (k.paket !== 'PREMIUM' || !(hariLagi(k.aktif_sampai) >= 0)) return;
    const p = S.pesanan.filter((x) => x.status === 'LUNAS' && x.klinik_id === k.id && x.periode !== 'COBA').sort((a, b) => new Date(b.lunas_pada || b.dibuat_pada) - new Date(a.lunas_pada || a.dibuat_pada))[0];
    if (!p) {
      // Belum ada pembayaran yang terhubung: perkirakan dari harga paket Premium produknya.
      const pk = ((S.toko && S.toko.paket) || []).filter((x) => (x.produk || 'kgk-basic') === (k.produk || 'kgk-basic') && x.bulan && x.aktif !== false);
      const pilih = pk.find((x) => x.bulan === (hariLagi(k.aktif_sampai) > 45 ? 12 : 1)) || pk[0];
      if (pilih) total += pilih.harga_rp / pilih.bulan;
      return;
    }
    const bulan = /TAHUN/.test(p.periode || '') ? 12 : Number(String(p.periode || '').replace(/\D/g, '')) || 1;
    total += p.harga_rp / bulan;
  });
  return Math.round(total);
}
function kartuKlinik(k) {
  const i = infoKlinik(k), pr = daftarProduk().find((p) => p.kode === (k.produk || 'kgk-basic')) || {};
  const masa = !k.aktif_sampai ? `<div class="kl-masa"><span>Masa aktif</span><b>Permanen</b></div>`
    : `<div class="kl-masa"><span>Masa aktif</span><b class="${i.habis ? 'teks-merah' : i.segera ? 'teks-kuning' : ''}">${i.sisa < 0 ? 'Lewat ' + -i.sisa + ' hari' : i.sisa === 0 ? 'Habis hari ini' : i.sisa + ' hari lagi'}</b><small>s.d. ${tgl(k.aktif_sampai)}</small>${meter(i.sisa < 0 ? 0 : Math.min(100, (i.sisa / 30) * 100), i.habis ? 'var(--merah)' : i.segera ? '#c98a00' : 'var(--hijau)')}</div>`;
  const tagihan = pemilik() && k.instalasi_id && k.paket !== 'PENGEMBANG' ? `<button type="button" class="btn btn-garis kecil" data-tagihan="${esc(k.id)}">${ik('uang')}${k.paket === 'PREMIUM' ? 'Perpanjang' : k.paket === 'LITE' ? 'Upgrade' : 'Buat tagihan'}</button>` : '';
  const aksi = aksiKlinik(k).replace(/^<span class="baris-tombol aksi-versi aksi-klinik">|<\/span>$/g, '').replace('Ingatkan update</', 'Ingatkan</').replace('Menunggu izin</', 'Menunggu</');
  return `<article class="kl-kartu" data-ke="#klinik/${esc(k.id)}" style="--wp:${esc(pr.warna || '#0f766e')}" tabindex="0" aria-label="${esc(k.nama)}">
    <div class="kl-atas"><span class="kl-ikon">${ikProduk(pr.ikon || 'gigi')}</span><div class="kl-nama"><b>${esc(k.nama)}</b><small>${esc(k.nama_pemilik || '—')} · ${esc(k.kota || '—')}</small></div><span class="kl-dot ${i.sehat}" title="${esc(i.alasan.length ? 'Perlu dicek: ' + i.alasan.join(', ') : k.instalasi_id ? 'Sehat' : 'Belum diaktifkan')}"></span></div>
    <div class="kl-chip">${produk(k)}${statusChip(k)}${chipSkor(skorKlinik(k, i))}${(catatanK(k).label || []).map((l) => `<span class="chip abu kecil-chip">${ik('label')}${esc(l)}</span>`).join('')}</div>
    ${masa}
    <div class="kl-info"><div><span>Versi</span><b>${esc(k.versi || '—')}</b>${k.versi && RILIS && RILIS.daftar ? (i.baru ? `<span class="chip kuning">${ik('atas')}Ada ${esc(i.baru)}</span>` : '<span class="chip hijau">Terbaru</span>') : ''}</div><div><span>Lapor terakhir</span><b class="${i.telat ? 'teks-merah' : ''}">${k.instalasi_id ? relatif(k.lapor_terakhir) : 'Belum aktif'}</b></div></div>
    <div class="kl-aksi">${aksi}${tombolIngatMasa(k)}${tagihan}<a class="btn btn-garis kecil kl-detail" href="#klinik/${esc(k.id)}">Detail${ik('kanan')}</a></div>
  </article>`;
}
function daftarKlinikTampil() {
  const q = KL.cari.trim().toLowerCase(), f = (SARING_KL.find((s) => s[0] === KL.saring) || SARING_KL[0])[2];
  const d = S.klinik.filter((k) => (!KL.produk || (k.produk || 'kgk-basic') === KL.produk) && f(k, infoKlinik(k)) && (!q || [k.nama, k.kota, k.nama_pemilik, k.whatsapp, k.email, k.versi, catatanK(k).catatan_internal, ...(catatanK(k).label || [])].some((v) => String(v || '').toLowerCase().includes(q))));
  const t = (v) => (v ? new Date(v).getTime() : 0);
  const urut = { baru: (a, b) => t(b.dibuat_pada) - t(a.dibuat_pada), nama: (a, b) => String(a.nama).localeCompare(String(b.nama), 'id'), masa: (a, b) => (hariLagi(a.aktif_sampai) ?? 1e9) - (hariLagi(b.aktif_sampai) ?? 1e9), lapor: (a, b) => t(a.lapor_terakhir) - t(b.lapor_terakhir), skor: (a, b) => (skorKlinik(a) ?? 101) - (skorKlinik(b) ?? 101) }[KL.urut];
  return urut ? d.slice().sort(urut) : d;
}
function isiDaftarKlinik() {
  const semua = S.klinik.filter((k) => !KL.produk || (k.produk || 'kgk-basic') === KL.produk);
  const chip = SARING_KL.map(([kode, label, f]) => { const n = semua.filter((k) => f(k, infoKlinik(k))).length; return (kode === 'SEMUA' || n) ? `<button type="button" class="pil-garis${KL.saring === kode ? ' aktif' : ''}" data-kl-saring="${kode}">${label} <b>${n}</b></button>` : ''; }).join('');
  const d = daftarKlinikTampil();
  const kosong = `<div class="kosong">${S.klinik.length ? 'Tidak ada klinik yang cocok dengan pencarian atau saringan ini.' : 'Belum ada klinik. Klinik muncul setelah pesanan ditandai lunas.'}</div>`;
  const kartuHtml = `<div class="kl-grid${KL.tampilan === 'tabel' ? ' kl-cadangan' : ''}">${d.map(kartuKlinik).join('')}</div>`;
  return `<div class="saring-pesan kl-saring">${chip}</div><div class="kl-hasil"><small class="redup">${d.length} dari ${S.klinik.length} klinik</small></div>` +
    (!d.length ? kosong : KL.tampilan === 'peta' ? petaKlinikHtml(d) : KL.tampilan === 'tabel' ? `<div class="kl-tabel">${tabelKlinik(d)}</div>` + kartuHtml : kartuHtml);
}
function gambarDaftarKlinik() { const w = $('#klinikWadah'); if (w) { w.innerHTML = isiDaftarKlinik(); if (KL.tampilan === 'peta') pasangPeta(daftarKlinikTampil()); } }
// V1.7.48: peta klinik (Leaflet + OpenStreetMap, dimuat hanya saat tampilan Peta dibuka).
let LEAFLET = null, PETA = null;
function muatLeaflet() {
  if (LEAFLET) return LEAFLET;
  LEAFLET = new Promise((ok, gagal) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; c.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; c.crossOrigin = ''; document.head.append(c);
    const j = document.createElement('script'); j.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; j.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; j.crossOrigin = '';
    j.onload = () => ok(window.L); j.onerror = () => { LEAFLET = null; gagal(new Error('Peta belum bisa dimuat. Periksa koneksi internet.')); }; document.head.append(j);
  });
  return LEAFLET;
}
function petaKlinikHtml(d) {
  const ada = d.filter((k) => Number.isFinite(Number(k.lat)) && Number.isFinite(Number(k.lng)) && (Number(k.lat) || Number(k.lng)));
  return `<div class="kl-peta-bungkus"><div id="klPeta" class="kl-peta" role="region" aria-label="Peta klinik"><div class="kosong">${ik('pin')}Memuat peta…</div></div>
    <small class="redup">${ada.length} dari ${d.length} klinik punya titik lokasi (dari aktivasi aplikasi). Warna titik = kesehatan aplikasi.${d.length > ada.length ? ' Klinik tanpa titik: ' + esc(d.filter((k) => !ada.includes(k)).map((k) => k.nama).slice(0, 6).join(', ')) + (d.length - ada.length > 6 ? ', …' : '') + '.' : ''}</small></div>`;
}
async function pasangPeta(d) {
  const w = $('#klPeta'); if (!w) return;
  let L; try { L = await muatLeaflet(); } catch (er) { w.innerHTML = `<div class="kosong">${esc(er.message)}</div>`; return; }
  if (!$('#klPeta')) return;
  if (PETA) { try { PETA.remove(); } catch {} PETA = null; }
  w.innerHTML = '';
  PETA = L.map(w, { scrollWheelZoom: false }).setView([-0.03, 109.33], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(PETA);
  const WARNA = { hijau: '#13784a', kuning: '#c98a00', merah: '#d92d20', abu: '#8492a6' }, titik = [];
  d.forEach((k) => {
    const la = Number(k.lat), ln = Number(k.lng); if (!Number.isFinite(la) || !Number.isFinite(ln) || (!la && !ln)) return;
    const i = infoKlinik(k);
    L.circleMarker([la, ln], { radius: 9, color: '#fff', weight: 2, fillColor: WARNA[i.sehat] || WARNA.abu, fillOpacity: 0.95 }).addTo(PETA)
      .bindPopup(`<b>${esc(k.nama)}</b><br>${esc(k.kota || '')}${k.aktif_sampai ? '<br>Aktif s.d. ' + tgl(k.aktif_sampai) : ''}<br><a href="#klinik/${esc(k.id)}">Buka detail</a>`);
    titik.push([la, ln]);
  });
  if (titik.length === 1) PETA.setView(titik[0], 12); else if (titik.length) PETA.fitBounds(titik, { padding: [30, 30], maxZoom: 12 });
}
function halKlinik() {
  if (!RILIS) muatRilis().then(() => { if (/^#klinik\/?$/.test(location.hash) && $('#klinikWadah')) { const c = document.activeElement && document.activeElement.id; $('#isi').innerHTML = halKlinik(); if (c) { const el = document.getElementById(c); if (el) { el.focus(); if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length); } } } }).catch(() => {});
  const info = S.klinik.map(infoKlinik);
  const aktif = info.filter((i) => i.aktif).length, segera = info.filter((i) => i.segera).length, versi = info.filter((i) => i.baru).length, telat = info.filter((i) => i.telat).length, mrr = pendapatanBulanan();
  const prod = [...new Set(S.klinik.map((k) => k.produk || 'kgk-basic'))];
  const alat = `<div class="kl-alat"><label class="kl-cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="klinikCari" placeholder="Cari nama klinik, kota, pemilik, WA…" value="${esc(KL.cari)}" autocomplete="off"></label>
    ${prod.length > 1 || daftarProduk().length > 1 ? `<select id="klinikProduk" aria-label="Produk"><option value="">Semua produk</option>${daftarProduk().filter((p) => prod.includes(p.kode)).map((p) => `<option value="${esc(p.kode)}"${KL.produk === p.kode ? ' selected' : ''}>${esc(p.nama)}</option>`).join('')}</select>` : ''}
    <select id="klinikUrut" aria-label="Urutkan">${[['baru', 'Terbaru'], ['nama', 'Nama A–Z'], ['masa', 'Masa aktif terdekat'], ['lapor', 'Paling lama tidak lapor'], ['skor', 'Skor kesehatan terendah']].map(([v, l]) => `<option value="${v}"${KL.urut === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <span class="kl-tampil" role="group" aria-label="Tampilan"><button type="button" data-kl-tampilan="kartu" class="${KL.tampilan === 'kartu' ? 'aktif' : ''}" aria-pressed="${KL.tampilan === 'kartu'}">${ik('kotak')}<span>Kartu</span></button><button type="button" data-kl-tampilan="tabel" class="${KL.tampilan === 'tabel' ? 'aktif' : ''}" aria-pressed="${KL.tampilan === 'tabel'}">${ik('menu')}<span>Tabel</span></button><button type="button" data-kl-tampilan="peta" class="${KL.tampilan === 'peta' ? 'aktif' : ''}" aria-pressed="${KL.tampilan === 'peta'}">${ik('pin')}<span>Peta</span></button></span><button type="button" class="btn btn-garis kecil" data-kl-csv>${ik('kotak')}Unduh CSV</button></div>`;
  if (KL.tampilan === 'peta') setTimeout(() => { if ($('#klPeta')) pasangPeta(daftarKlinikTampil()); }, 0);
  return hero({
    judul: 'Klinik Pelanggan',
    sub: `${S.klinik.length} klinik terdaftar. Ketuk kartu untuk detail, lokasi dan kuota.`,
    kpi: tileKpi('klinik', aktif, 'Klinik aktif') + tileKpi('jam', segera, 'Habis ≤ 14 hari') + tileKpi('atas', versi, 'Versi tertinggal') + tileKpi('denyut', telat, 'Tidak lapor', '> 2 hari') +
      tileKpi('uang', `<span class="rp-penuh">${rp(mrr)}</span><span class="rp-ringkas">${rpRingkas(mrr)}</span>`, 'Langganan', 'per bulan'),
  }) + kartu('klinik', 'Semua Klinik', alat + `<div id="klinikWadah">${isiDaftarKlinik()}</div>`, `<span class="pil-garis" style="cursor:default">${S.klinik.length} klinik</span>`, 'tegas kl-kartu-besar');
}
document.addEventListener('input', (e) => { if (e.target.id === 'klinikCari') { KL.cari = e.target.value; gambarDaftarKlinik(); } });
document.addEventListener('change', (e) => {
  if (e.target.id === 'klinikUrut') { KL.urut = e.target.value; gambarDaftarKlinik(); }
  if (e.target.id === 'klinikProduk') { KL.produk = e.target.value; gambarDaftarKlinik(); }
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-kl-csv]')) return;
  const kol = ['nama', 'nama_pemilik', 'kota', 'whatsapp', 'email', 'produk', 'paket', 'aktif_sampai', 'sisa_hari', 'status_lisensi', 'versi', 'lapor_terakhir', 'skor_kesehatan', 'label', 'catatan_internal'];
  const sel = (v) => { const t = String(v == null ? '' : v); return /[",\n\r;]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const baris = daftarKlinikTampil().map((k) => { const c = catatanK(k); return { ...k, produk: namaProduk(k.produk), sisa_hari: hariLagi(k.aktif_sampai) ?? '', skor_kesehatan: skorKlinik(k) ?? '', label: (c.label || []).join(' | '), catatan_internal: c.catatan_internal || '' }; });
  const csv = '\ufeff' + [kol.join(','), ...baris.map((r) => kol.map((x) => sel(r[x])).join(','))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'klinik-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(baris.length + ' klinik diunduh sebagai CSV.');
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('#formCatatanKl'); if (!f) return;
  e.preventDefault();
  const id = f.dataset.klinik, catatan = f.catatan.value, label = f.label.value.split(',').map((x) => x.trim()).filter(Boolean);
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (DEMO) CATATAN[id] = { catatan_internal: catatan.trim(), label: [...new Set(label.map((x) => x.slice(0, 24)))].slice(0, 8) };
    else { const r = await sb.rpc('admin_simpan_catatan_klinik', { p_klinik: id, p_catatan: catatan, p_label: label }); if (r.error) throw r.error; CATATAN[id] = { catatan_internal: catatan.trim(), label: r.data.label || [] }; }
    toast('Catatan klinik tersimpan.'); router();
  } catch (er) { toast(er.message || String(er), true); } finally { btn.disabled = false; }
});
document.addEventListener('click', (e) => {
  const s = e.target.closest('[data-kl-saring]');
  if (s) { KL.saring = s.dataset.klSaring; gambarDaftarKlinik(); return; }
  const t = e.target.closest('[data-kl-tampilan]');
  if (t) { KL.tampilan = t.dataset.klTampilan; try { localStorage.setItem('kgk-portal-klinik-tampilan', KL.tampilan); } catch {} document.querySelectorAll('[data-kl-tampilan]').forEach((b) => { const on = b === t; b.classList.toggle('aktif', on); b.setAttribute('aria-pressed', on); }); gambarDaftarKlinik(); }
});
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab-kl]'); if (!t) return;
  TAB_DETAIL = t.dataset.tabKl;
  document.querySelectorAll('[data-tab-kl]').forEach((b) => b.setAttribute('aria-selected', String(b === t)));
  document.querySelectorAll('[data-panel-kl]').forEach((p) => (p.hidden = p.dataset.panelKl !== TAB_DETAIL));
});
document.addEventListener('keydown', (e) => { const c = e.target.closest && e.target.closest('.kl-kartu[data-ke]'); if (c && e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = c.dataset.ke; } });

let TAB_DETAIL = 'ringkas', TAB_DETAIL_ID = '';
async function halDetail(id) {
  if (TAB_DETAIL_ID !== id) { TAB_DETAIL = 'ringkas'; TAB_DETAIL_ID = id; }
  if (!RILIS) muatRilis().then(() => { if (location.hash === '#klinik/' + id) router(); }).catch(() => {});
  const k = S.klinik.find((x) => x.id === id);
  if (!k) return '<div class="kosong">Klinik tidak ditemukan.</div>';
  let audit = S.audit.filter((a) => a.klinik_id === id);
  if (!DEMO) {
    const r = await sb.from('audit').select('waktu,pelaku,aksi,objek').eq('klinik_id', id).order('waktu', { ascending: false }).limit(30);
    audit = r.data || [];
  }
  const sisa = hariLagi(k.aktif_sampai);
  const kpi = tileKpi('perisai', k.status_lisensi === 'AKTIF' ? 'Aktif' : esc(k.status_lisensi), k.aktif_sampai ? 's.d. ' + tgl(k.aktif_sampai) : 'Permanen') + tileKpi('denyut', esc(k.versi || '—'), 'Versi aplikasi') + tileKpi('jam', k.lapor_terakhir ? jamMenit(k.lapor_terakhir) : '—', 'Lapor terakhir') + tileKpi('klinik', (k.akun_aktif ?? '—') + ' akun', 'Pemakaian');
  const bantuan = S.bantuan.find((b) => b.klinik_id === id);
  const tagihanBtn = (kelas) => `<button type="button" class="btn ${kelas}" data-tagihan="${esc(k.id)}">${ik('uang')}Buat tagihan</button>`;
  const prK = daftarProduk().find((p) => p.kode === (k.produk || 'kgk-basic')) || {}, upK = (prK.ekstra || {}).upgrade;
  const stripTg = (jenis, ikon, judul, teks) => `<div class="strip ${jenis}"><span class="ik">${ik(ikon)}</span><div><b>${esc(judul)}</b><small>${esc(teks)}</small></div>${tagihanBtn('')}</div>`;
  const stripK = k.paket === 'DEMO' && k.aktif_sampai ? stripTg(sisa != null && sisa < 0 ? 'merah' : 'kuning', 'jam', sisa != null && sisa < 0 ? 'Masa coba sudah habis' : 'Masa coba', `Berakhir ${tgl(k.aktif_sampai)}${sisa != null && sisa >= 0 ? ' (' + sisa + ' hari lagi)' : ''}. Aplikasi tidak dikunci. Hubungi Pemilik lalu buat tagihan pembelian.`)
    : k.paket === 'LITE' && upK ? stripTg('biru', 'bintang', 'Tawarkan upgrade ke Premium', `Klinik Lite mendapat potongan ${upK.jenis === 'PERSEN' ? upK.nilai + '%' : rp(upK.nilai)} saat pindah ke paket langganan.`)
    : sisa != null && sisa <= 7 && k.paket === 'PREMIUM' ? stripTg('kuning', 'jam', 'Langganan hampir habis', `Premium berakhir ${tgl(k.aktif_sampai)}. Buat tagihan perpanjangan dan kirim lewat WA.`) : '';
  const tombol = `${tagihanBtn('btn-kaca')}${k.whatsapp ? `<a class="btn btn-kaca" target="_blank" rel="noopener" href="https://wa.me/${esc(k.whatsapp)}">${ik('wa')}WhatsApp</a>` : ''}${bantuan ? `<a class="btn btn-putih" href="#bantuan">${ik('perisai')}Masuk<span class="lg"> sebagai Super Admin</span></a>` : k.instalasi_id && pemilik() ? `<button type="button" class="btn btn-kaca" data-minta-bantuan="${esc(k.id)}">${ik('perisai')}${k.minta_bantuan_pada ? 'Menunggu izin Pemilik' : 'Minta Akses Bantuan'}</button>` : ''}`;
  const lokasi = `<div class="isi-kartu"><div class="data-grid"><span>Alamat aktivasi</span><b>${esc(k.alamat || k.kota || '—')}</b><span>Dibuka dari</span><b style="color:${k.buka_luar_kota_7h ? 'var(--merah)' : 'inherit'}">${esc(k.kota_buka_terakhir || '—')}${k.buka_luar_kota_7h ? ` · ${k.buka_luar_kota_7h} kali minggu ini` : ''}</b></div><p style="font-size:12px;color:var(--redup);margin:12px 0 0;display:flex;gap:8px">${ik('peringatan')}Perkiraan dari alamat internet bisa meleset satu kota. Pakai sebagai tanda waspada, lalu tanyakan ke Pemilik.</p></div>`;
  const data = `<div class="isi-kartu"><div class="data-grid"><span>ID instalasi</span><b>${esc(k.instalasi_id || 'Belum aktif')}</b><span>Pemilik</span><b>${esc(k.nama_pemilik)}</b><span>Database (Sheets)</span><b style="color:${k.db_sel_persen >= 80 ? 'var(--merah)' : 'inherit'}">${k.db_sel_persen != null ? String(k.db_sel_persen).replace('.', ',') + '% dari 10 juta sel' + (k.db_sheet ? ' · ' + k.db_sheet + ' sheet' : '') + (k.db_file_mb != null ? ' · ' + mb(k.db_file_mb) : '') : '—'}</b><span>Kuota email</span><b>${k.email_sisa ?? '—'} sisa hari ini</b><span>Google Drive</span><b>${mb(k.drive_terpakai_mb)} dari ${mb(k.drive_kuota_mb)}</b><span>WhatsApp</span><b>${k.wa_sisa != null ? k.wa_sisa.toLocaleString('id-ID') + ' kuota' : '—'}${k.wa_aktif_sampai ? ' · aktif s.d. ' + tgl(k.wa_aktif_sampai) : ''}</b><span>Trigger</span><b style="color:${k.trigger_total && k.trigger_jalan < k.trigger_total ? 'var(--merah)' : 'var(--hijau)'}">${k.trigger_total ? k.trigger_jalan + ' dari ' + k.trigger_total + ' jalan' : '—'}</b></div></div>`;
  // V1.7.25: alamat pendek kgkproduction.my.id/<nama> (dialihkan ke alamat aplikasi klinik).
  const ap = k.alamat_pendek || '', apUrl = ap ? 'https://kgkproduction.my.id/' + ap : '';
  const alamat = `<form class="isi-kartu form-alamat" id="formAlamat" data-klinik="${esc(k.id)}"><div class="data-grid"><span>Alamat aplikasi</span><b style="overflow-wrap:anywhere">${k.app_url ? `<a href="${esc(k.app_url)}" target="_blank" rel="noopener">${esc(k.app_url)}</a>` : 'Belum dilaporkan aplikasi'}</b><span>Alamat pendek</span><b>${ap ? `<a href="${esc(apUrl)}" target="_blank" rel="noopener">kgkproduction.my.id/${esc(ap)}</a>` : 'Belum dibuat'}</b></div>
      <label class="isian">Nama alamat pendek<div class="awalan-isian"><span>kgkproduction.my.id/</span><input name="slug" maxlength="40" spellcheck="false" autocomplete="off" placeholder="nama-klinik" value="${esc(ap)}"></div></label>
      <small class="redup">Huruf kecil, angka, tanda minus. Kosongkan lalu simpan untuk menghapus. Pemilik klinik juga bisa mengaturnya sendiri di aplikasi (Lisensi &amp; Bantuan KGK).</small>
      <div class="baris-tombol"><button type="submit" class="btn btn-utama">${ik('centang')}Simpan</button>${ap ? `<button type="button" class="btn btn-garis" data-salin="${esc(apUrl)}">${ik('salin')}Salin</button>` : ''}<a class="btn btn-garis" href="https://kgkproduction.my.id/domain.html" target="_blank" rel="noopener">${ik('web')}Panduan domain</a></div></form>`;
  const riwayat = audit.length ? `<div class="isi-kartu daftar">${audit.map((a) => `<div><span class="waktu">${relatif(a.waktu)}</span><span class="ik">${ik('denyut')}</span><span>${esc(a.aksi.replace(/_/g, ' ').toLowerCase())}${a.objek ? ' · ' + esc(a.objek) : ''}</span></div>`).join('')}</div>` : '<div class="kosong">Belum ada riwayat.</div>';
  // V1.7.42: detail klinik dibagi per tab.
  const i = infoKlinik(k), versiBaru = i.baru;
  const pesananK = S.pesanan.filter((p) => p.klinik_id === id || (!p.klinik_id && (klinikCocok(p) || {}).id === id)).sort((a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada));
  const baris = (l, v) => `<span>${l}</span><b>${v}</b>`;
  const lisensi = `<div class="isi-kartu"><div class="data-grid">${baris('Produk', esc(namaProduk(k.produk)))}${baris('Paket', esc(jenisLisensi(k.paket)))}${baris('Status', statusChip(k))}${baris('Masa aktif', k.aktif_sampai ? `s.d. ${tgl(k.aktif_sampai)} <small class="redup">(${i.sisa < 0 ? 'lewat ' + -i.sisa + ' hari' : i.sisa + ' hari lagi'})</small>` : 'Permanen')}${baris('Pelanggan sejak', tgl(k.dibuat_pada))}</div>
    ${k.aktif_sampai ? '<div style="margin-top:14px">' + meter(i.sisa < 0 ? 0 : Math.min(100, (i.sisa / 30) * 100), i.habis ? 'var(--merah)' : i.segera ? '#c98a00' : 'var(--hijau)') + '</div>' : ''}
    ${pemilik() ? `<div class="baris-tombol" style="margin-top:12px">${tagihanBtn('btn-utama')}${tombolIngatMasa(k, 'btn-garis', 'Ingatkan perpanjang')}</div>` : ''}</div>`;
  // V1.7.44: riwayat pembelian, perpanjangan & upgrade per klinik (pesanan + pembayaran + masa aktif sebelum → sesudah dari audit).
  const idLunas = pesananK.filter((p) => p.status === 'LUNAS').map((p) => p.id);
  let bayar = [], catatLunas = [];
  if (DEMO) {
    bayar = pesananK.filter((p) => p.status === 'LUNAS').map((p) => ({ pesanan_id: p.id, jumlah_rp: p.harga_rp, metode: 'TRANSFER', referensi: 'Mandiri ' + String(p.nomor).slice(-4), dicatat_oleh: 'guntur@demo' }));
    catatLunas = pesananK.filter((p) => p._rincian).map((p) => ({ objek: p.nomor, rincian: p._rincian }));
  } else if (idLunas.length) {
    const [rb, ra] = await Promise.all([
      sb.from('pembayaran').select('pesanan_id,jumlah_rp,metode,diterima_pada,referensi,dicatat_oleh').in('pesanan_id', idLunas),
      sb.from('audit').select('waktu,objek,rincian').eq('klinik_id', id).eq('aksi', 'PESANAN_LUNAS').order('waktu', { ascending: false }).limit(60),
    ]);
    bayar = rb.data || []; catatLunas = ra.data || [];
  }
  const METODE = { TRANSFER: 'Transfer bank', QRIS: 'QRIS', EWALLET: 'E-wallet', TUNAI: 'Tunai', LAINNYA: 'Lainnya' };
  const urutLunas = pesananK.filter((p) => p.status === 'LUNAS').sort((a, b) => new Date(a.lunas_pada || a.dibuat_pada) - new Date(b.lunas_pada || b.dibuat_pada));
  const jenisRiwayat = (p) => p.jenis === 'UPGRADE' ? ['Upgrade', 'biru', 'bintang'] : p.jenis === 'PERPANJANG' || (p.paket === 'PREMIUM' && urutLunas.indexOf(p) > 0) ? ['Perpanjangan', 'hijau', 'jam'] : p.status !== 'LUNAS' ? ['Menunggu bayar', 'kuning', 'uang'] : ['Pembelian', 'ungu', 'pesanan'];
  const riwayatBayar = pesananK.filter((p) => p.jenis !== 'COBA' && p.status !== 'BATAL').length ? `<ol class="riw-bayar">${pesananK.filter((p) => p.jenis !== 'COBA' && p.status !== 'BATAL').map((p) => {
    const [label, warna, ikon] = p.status === 'LUNAS' ? jenisRiwayat(p) : ['Menunggu bayar', 'kuning', 'uang'];
    const b = bayar.find((x) => x.pesanan_id === p.id), a = (catatLunas.find((x) => x.objek === p.nomor) || {}).rincian || {};
    const masa = a.aktif_sesudah !== undefined ? `${a.aktif_sebelum ? 's.d. ' + tgl(a.aktif_sebelum) : a.paket_sebelum === 'LITE' ? 'Lite (permanen)' : '—'} → <b>${a.aktif_sesudah ? 's.d. ' + tgl(a.aktif_sesudah) : 'Permanen'}</b>` : p.status === 'LUNAS' && p.paket === 'PREMIUM' ? `+${p.bulan || (p.periode === 'TAHUNAN' ? 12 : 1)} bulan` : p.status === 'LUNAS' ? 'Permanen' : '';
    return `<li class="riw-${warna}"><span class="riw-ik">${ik(ikon)}</span><div class="riw-isi">
      <div class="riw-atas"><span class="chip ${warna}">${esc(label)}</span><b>${p.harga_rp ? rp(p.harga_rp) : 'Gratis'}</b></div>
      <div class="riw-paket">${esc(namaProduk(p.produk))} · ${esc(jenisLisensi(p.paket, p.periode))}</div>
      ${masa ? `<div class="riw-masa">${ik('kalender')}<span>Masa aktif ${masa}</span></div>` : ''}
      <small>${p.status === 'LUNAS' ? 'Lunas ' + tglJam(p.lunas_pada) : 'Dibuat ' + tglJam(p.dibuat_pada)}${b ? ' · ' + esc(METODE[b.metode] || b.metode || '') + (b.referensi ? ' (' + esc(b.referensi) + ')' : '') : ''}${p.lunas_oleh ? ' · dicatat ' + esc(String(p.lunas_oleh).split('@')[0]) : ''} · ${esc(p.nomor)}</small>
    </div></li>`; }).join('')}</ol>` : '<div class="kosong">Belum ada pembelian atau perpanjangan untuk klinik ini.</div>';
  const tabelPesanan = pesananK.length ? `<div class="gulir"><table class="kl-pesanan"><thead><tr><th class="kiri">Nomor</th><th>Jenis</th><th>Paket</th><th>Harga</th><th>Status</th></tr></thead><tbody>${pesananK.map((p) => `<tr><td class="kiri"><b>${esc(p.nomor)}</b><small>${tglJam(p.dibuat_pada)}</small></td><td>${chipJenis(p) || esc(labelJenis(p, k))}</td><td>${esc(jenisLisensi(p.paket, p.periode))}</td><td>${p.harga_rp ? rp(p.harga_rp) : 'Gratis'}</td><td><span class="chip ${p.status === 'LUNAS' ? 'hijau' : p.status === 'BARU' ? 'kuning' : 'abu'}">${esc(p.status === 'LUNAS' ? 'Lunas' : p.status === 'BARU' ? 'Menunggu' : p.status)}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="kosong">Belum ada pesanan atau tagihan untuk klinik ini.</div>';
  const kesehatan = `<div class="isi-kartu"><div class="kl-sehat ${i.sehat}"><span class="kl-dot ${i.sehat}"></span><div><b>${!k.instalasi_id ? 'Belum diaktifkan' : i.alasan.length ? 'Perlu dicek' : 'Sehat'}${skorKlinik(k, i) != null ? ` · skor ${skorKlinik(k, i)}/100` : ''}</b><small>${i.alasan.length ? esc(i.alasan.join(' · ')) : k.instalasi_id ? 'Versi, laporan harian, cadangan dan kuota dalam batas aman.' : 'Klinik belum memasukkan kode aktivasi.'}</small></div></div>
    <div class="data-grid">${baris('Versi terpasang', esc(k.versi || '—'))}${baris('Versi untuk klinik ini', versiBaru ? `<span class="chip kuning">${ik('atas')}${esc(versiBaru)} tersedia</span>` : k.versi ? '<span class="chip hijau">Sudah terbaru</span>' : '—')}${baris('Lapor terakhir', `<span class="${i.telat ? 'teks-merah' : ''}">${k.instalasi_id ? relatif(k.lapor_terakhir) : 'Belum aktif'}</span>`)}${baris('Trigger otomatis', k.trigger_total ? `${k.trigger_jalan}/${k.trigger_total} jalan` : '—')}${baris('Cadangan harian', k.cadangan_ok === false ? '<span class="teks-merah">Gagal</span>' : k.cadangan_pada ? 'OK · ' + relatif(k.cadangan_pada) : '—')}</div>
    ${aksiKlinik(k) ? `<div style="margin-top:12px">${aksiKlinik(k)}</div>` : ''}</div>`;
  const aksesBantuan = `<div class="isi-kartu"><div class="data-grid">${baris('Status', bantuan ? `<span class="chip hijau">${ik('perisai')}Dibuka Pemilik</span>` : k.minta_bantuan_pada ? `<span class="chip kuning">${ik('jam')}Menunggu izin Pemilik</span>` : '<span class="chip abu">Tertutup</span>')}${bantuan ? baris('Berlaku sampai', tglJam(bantuan.berlaku_sampai)) + baris('Alasan', esc(bantuan.alasan || '—')) : ''}${k.minta_bantuan_pada ? baris('Diminta', relatif(k.minta_bantuan_pada)) : ''}</div>
    <small class="redup" style="display:block;margin-top:10px">Tim KGK hanya bisa masuk ke aplikasi klinik setelah Pemilik menyalakan Akses Bantuan. Semua akses tercatat di Riwayat.</small>
    <div class="baris-tombol" style="margin-top:12px">${bantuan ? `<a class="btn btn-utama" href="#bantuan">${ik('perisai')}Masuk lewat Akses Bantuan</a>` : k.instalasi_id && pemilik() ? `<button type="button" class="btn btn-utama" data-minta-bantuan="${esc(k.id)}">${ik('perisai')}${k.minta_bantuan_pada ? 'Kirim ulang permintaan' : 'Minta akses'}</button>` : ''}</div></div>`;
  const ck = catatanK(k);
  const catatanKl = `<form class="isi-kartu" id="formCatatanKl" data-klinik="${esc(k.id)}">
    ${(ck.label || []).length ? `<div class="kl-chip" style="margin-bottom:10px">${ck.label.map((l) => `<span class="chip abu kecil-chip">${ik('label')}${esc(l)}</span>`).join('')}</div>` : ''}
    <label class="isian">Catatan (hanya terlihat Tim KGK)<textarea name="catatan" rows="3" maxlength="2000" placeholder="mis. minta pelatihan kasir, langganan via transfer, kontak kedua…">${esc(ck.catatan_internal || '')}</textarea></label>
    <label class="isian">Label, pisahkan dengan koma<input name="label" maxlength="200" placeholder="mis. VIP, Pontianak, Perlu follow-up" value="${esc((ck.label || []).join(', '))}"></label>
    <div class="baris-tombol"><button type="submit" class="btn btn-utama">${ik('centang')}Simpan catatan</button></div></form>`;
  const TAB_KL = [['ringkas', 'Ringkasan', 'klinik'], ['lisensi', 'Lisensi & tagihan', 'uang'], ['versi', 'Versi & kesehatan', 'denyut'], ['bantuan', 'Akses bantuan', 'perisai'], ['riwayat', 'Riwayat', 'jam']];
  const tabKl = `<div class="tab-pesan tab-toko tab-kl" role="tablist">${TAB_KL.map(([t, l, ic]) => `<button type="button" role="tab" data-tab-kl="${t}" aria-selected="${t === TAB_DETAIL}">${ik(ic)}<span>${l}</span></button>`).join('')}</div>`;
  const panel = (t, isi) => `<div data-panel-kl="${t}"${t === TAB_DETAIL ? '' : ' hidden'}>${isi}</div>`;
  return `<a href="#klinik" style="display:inline-flex;align-items:center;gap:6px;font-weight:700">${ik('kiri')}Semua klinik</a>` + hero({ judul: esc(k.nama), sub: `${esc(k.alamat || k.kota || '')} · Pemilik ${esc(k.nama_pemilik)} · pelanggan sejak ${tgl(k.dibuat_pada)}`, tombol, kpi }) +
    stripK +
    tabKl +
    panel('ringkas', `<div class="grid-2"><div style="display:flex;flex-direction:column;gap:14px">${kartu('pin', 'Lokasi', lokasi)}${kartu('web', 'Alamat aplikasi', alamat)}</div><div style="display:flex;flex-direction:column;gap:14px">${kartu('catatan', 'Catatan internal & label', catatanKl)}${kartu('server', 'Data instalasi & kuota', data)}</div></div>`) +
    panel('lisensi', `<div class="grid-2">${kartu('perisai', 'Lisensi', lisensi)}${kartu('uang', 'Riwayat pembelian & perpanjangan', riwayatBayar, `<span class="pil-garis" style="cursor:default">${pesananK.filter((p) => p.status === 'LUNAS').length}× lunas</span>`)}</div>`) +
    panel('versi', kartu('denyut', 'Versi & kesehatan aplikasi', kesehatan)) +
    panel('bantuan', kartu('perisai', 'Akses Bantuan', aksesBantuan)) +
    panel('riwayat', kartu('jam', 'Riwayat', riwayat));
}

// V1.7.12: tampilkan bukti bayar dari website pada Cek Pembayaran.
async function muatBukti() {
  const el = document.querySelector('[data-bukti-pesanan]'); if (!el || el.dataset.dimuat) return;
  el.dataset.dimuat = '1';
  if (!(S.bukti || {})[el.dataset.buktiPesanan]) return;
  let d = [];
  if (DEMO) d = [];
  else { const r = await sb.rpc('admin_bukti', { p_pesanan: el.dataset.buktiPesanan }); if (r.error) { el.innerHTML = '<small class="redup">Bukti bayar belum bisa dimuat.</small>'; return; } d = r.data || []; }
  const nm = { QRIS: 'QRIS', EWALLET: 'E-wallet', TRANSFER: 'Transfer bank' };
  el.innerHTML = d.length ? `<b class="bukti-judul">${ik('gambar')}Bukti bayar dari pembeli (${d.length})</b><div class="bukti-daftar">${d.map((b) => `<a href="${esc(b.gambar)}" target="_blank" rel="noopener" data-bukti-buka><img src="${esc(b.gambar)}" alt="Bukti bayar"><small>${tglJam(b.dibuat_pada)}${b.metode ? ' · ' + nm[b.metode] : ''}</small></a>`).join('')}</div>` : '<small class="redup">Belum ada bukti bayar.</small>';
}
new MutationObserver(() => muatBukti()).observe(document.getElementById('isi'), { childList: true, subtree: true });
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-bukti-buka]'); if (!a) return;
  e.preventDefault();
  const d = document.createElement('dialog'); d.className = 'tanya bukti-dialog';
  d.innerHTML = `<div class="tanya-kepala">${ik('gambar')}<h2>Bukti bayar</h2><button type="button" class="tutup-x" data-tutup-dialog aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bukti-besar"><img src="${esc(a.getAttribute('href'))}" alt="Bukti bayar"></div>`;
  document.body.appendChild(d); d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (ev) => { if (ev.target === d || ev.target.closest('[data-tutup-dialog]')) d.close(); });
  d.showModal();
});
// V1.7.8: halaman Pesanan memakai tab.
let PESAN_TAB = null, PESAN_SARING = 'AKTIF', CEK_ID = null, KODE_SARING = 'SEMUA', PESAN_WAKTU = 'SEMUA', PESAN_PAKET = '', PESAN_TAMPIL = [];
function tabPesanan(daftar, aktif) {
  if (!daftar.some(([k]) => k === aktif)) aktif = daftar[0][0];
  return `<div class="tab-pesan" role="tablist">${daftar.map(([k, l, n]) => `<button type="button" role="tab" data-tab-pesan="${k}" aria-selected="${k === aktif}"><span class="tp-panjang">${esc(l.split('|')[0])}</span><span class="tp-pendek">${esc(l.split('|')[1] || l)}</span>${n ? `<span class="lencana biru">${n}</span>` : ''}</button>`).join('')}</div>` +
    daftar.map(([k, , , isi]) => `<div class="panel-pesan" data-panel-pesan="${k}"${k === aktif ? '' : ' hidden'}>${isi}</div>`).join('');
}
function pilihTabPesanan(k) {
  PESAN_TAB = k;
  document.querySelectorAll('[data-tab-pesan]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tabPesan === k)));
  document.querySelectorAll('[data-panel-pesan]').forEach((p) => (p.hidden = p.dataset.panelPesan !== k));
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab-pesan]'); if (b) return pilihTabPesanan(b.dataset.tabPesan);
  const a = e.target.closest('a[href="#pesanan"]'); if (a && document.querySelector('[data-tab-pesan]') && location.hash.startsWith('#pesanan')) { e.preventDefault(); pilihTabPesanan('cek'); }
});
// V1.7.11: kirim kode ke email pembeli lewat Gmail Pemilik (antrean email di portal + web app KGK Pengirim Email).
async function kirimEmailKode(id) {
  if (DEMO) return { ok: true, ke: 'pembeli@contoh.id' };
  try { return await rpc('admin_kirim_kode_email', { p_kode: id }); } catch (er) { return { ok: false, pesan: er.message }; }
}
const teksEmail = (r) => r.ok ? `${ik('surat')}Email berisi kode sedang dikirim ke <b>${esc(r.ke)}</b>.` : `${ik('surat')}Email belum terkirim: ${esc(r.pesan || '')}`;
async function statusEmailKode(id) {
  if (DEMO) return { siap: true, ada: true, ke: 'pembeli@contoh.id', terkirim_pada: new Date().toISOString() };
  try { return await rpc('admin_status_email', { p_kode: id }); } catch { return null; }
}
function baris_email(st) {
  if (!st || !st.siap) return '<p class="email-status redup">Pengirim email otomatis belum dipasang.</p>';
  if (!st.ada) return '<p class="email-status">Belum dikirim ke email pembeli.</p>';
  if (st.terkirim_pada) return `<p class="email-status ok">${ik('centang')}Terkirim ke <b>${esc(st.ke)}</b> · ${tglJam(st.terkirim_pada)}</p>`;
  if (st.galat) return `<p class="email-status galat">Gagal kirim ke ${esc(st.ke)}: ${esc(st.galat)}</p>`;
  return `<p class="email-status">Sedang dikirim ke <b>${esc(st.ke)}</b>…</p>`;
}
async function lihatKode(id) {
  let k;
  if (DEMO) { const c = S.kode.find((x) => x.id === id) || {}; k = { id, kode: 'KGK-DEMO12-CONTOH-ABCDEF-12' + (c.akhiran || 'AB').slice(-2), berlaku_sampai: c.berlaku_sampai, dipakai_pada: c.dipakai_pada, klinik: namaKlinik(c.klinik_id) }; }
  else { await muatPemasangUrl(); k = await rpc('admin_lihat_kode', { p_kode: id }); }
  const st = k.dipakai_pada ? null : await statusEmailKode(k.id);
  const d = document.createElement('dialog'); d.className = 'tanya kode-dialog';
  d.innerHTML = `<div class="tanya-kepala">${ik('kunci')}<h2>Kode aktivasi · ${esc(k.klinik)}</h2><button type="button" class="tutup-x" data-tutup-dialog aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="kode-dialog-isi"><div class="kode-besar">${esc(k.kode)}</div>
    <p>${k.dipakai_pada ? `Sudah dipakai ${tglJam(k.dipakai_pada)}.` : `Berlaku sampai ${tglJam(k.berlaku_sampai)}.`} Kirim hanya ke pembeli klinik ini.</p>
    <div class="baris-tombol"><button class="btn btn-utama" data-salin="${esc(k.kode)}">${ik('salin')}Salin kode</button>${k.dipakai_pada ? '' : pesanPemasangan(k).replace('btn-kaca', 'btn-garis')}</div>
    ${k.dipakai_pada ? '' : `<div class="email-kotak"><div data-email-status>${baris_email(st)}</div>${st && st.siap ? `<button class="btn btn-garis" type="button" data-kirim-email="${esc(k.id)}">${ik('surat')}${st.ada ? 'Kirim ulang ke email' : 'Kirim ke email pembeli'}</button>` : ''}</div>`}</div>`;
  document.body.appendChild(d);
  if (st && st.ada && !st.terkirim_pada && !st.galat) setTimeout(() => segarkanEmail(d, k.id), 4000);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-tutup-dialog]')) d.close(); });
  d.showModal();
}
async function segarkanEmail(d, id, n = 0) {
  if (!d.isConnected) return;
  const st = await statusEmailKode(id), el = d.querySelector('[data-email-status]'); if (el) el.innerHTML = baris_email(st);
  if (st && st.ada && !st.terkirim_pada && !st.galat && n < 6) setTimeout(() => segarkanEmail(d, id, n + 1), 5000);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-kirim-email]'); if (!b) return;
  b.disabled = true;
  const r = await kirimEmailKode(b.dataset.kirimEmail), d = b.closest('dialog');
  if (r.ok) { toast('Email dikirim ke ' + r.ke); const el = d.querySelector('[data-email-status]'); if (el) el.innerHTML = `<p class="email-status">Sedang dikirim ke <b>${esc(r.ke)}</b>…</p>`; setTimeout(() => segarkanEmail(d, b.dataset.kirimEmail), 4000); b.innerHTML = `${ik('surat')}Kirim ulang ke email`; }
  else { const el = d.querySelector('[data-email-status]'); if (el) el.innerHTML = `<p class="email-status galat">${esc(r.pesan)}</p>`; }
  b.disabled = false;
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-lihat-kode]'); if (!b) return;
  b.disabled = true;
  try { await lihatKode(b.dataset.lihatKode); } catch (er) {
    const c = S.kode.find((x) => x.id === b.dataset.lihatKode);
    if (!/tidak tersimpan/.test(er.message) || !c || c.dipakai_pada) { toast(er.message, true); return; }
    if (!(await tanya({ judul: 'Kode lama tidak tersimpan', teks: `Kode untuk ${namaKlinik(c.klinik_id)} dibuat sebelum fitur Lihat kode ada, jadi portal tidak bisa menampilkannya. Buat kode baru? Kode lama otomatis dicabut, dan kode baru bisa dilihat lagi kapan saja.`, ya: 'Buat kode baru', ikon: 'kunci' }))) return;
    try {
      const k = await rpc('admin_buat_kode', { p_klinik: c.klinik_id, p_bulan: null, p_hari_berlaku: 14 });
      const em = await kirimEmailKode(k.id); await muat(); await router(); pilihTabPesanan('kode'); await lihatKode(k.id); toast(em.ok ? 'Kode baru dibuat dan dikirim ke ' + em.ke : 'Kode baru dibuat. Kode lama dicabut.');
    } catch (er2) { toast(er2.message, true); }
  } finally { b.disabled = false; }
});
// V1.7.38: masa coba & tagihan klinik lama.
const hariCobaProduk = (kode) => Number((((daftarProduk().find((x) => x.kode === (kode || 'kgk-basic')) || {}).ekstra) || {}).coba_hari) || 0;
const samaEmail = (a, b) => !!a && !!b && String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
function klinikCocok(p) {
  const wa = nomorWa(p.whatsapp);
  return S.klinik.find((k) => (k.produk || 'kgk-basic') === (p.produk || 'kgk-basic') && ((wa && nomorWa(k.whatsapp) === wa) || samaEmail(k.email, p.email))) || null;
}
const labelJenis = (p, k) => ({ UPGRADE: 'Upgrade dari Lite', PERPANJANG: 'Perpanjangan', COBA: 'Masa coba' }[p.jenis] || (k && k.paket === 'DEMO' ? 'Lanjut dari masa coba' : 'Pembelian'));
const chipJenis = (x) => chipJenisDasar(x) + (x.sementara_sampai && x.status === 'BARU' ? `<span class="chip kuning kecil-chip" title="Masa aktif diperpanjang sementara selama bukti diperiksa">Sementara s.d. ${tgl(x.sementara_sampai)}</span>` : '');
const chipJenisDasar = (x) => x.jenis === 'COBA' ? '<span class="chip ungu kecil-chip">Coba gratis</span>' : x.jenis === 'UPGRADE' ? '<span class="chip biru kecil-chip">Upgrade</span>' : x.jenis === 'PERPANJANG' ? '<span class="chip abu kecil-chip">Perpanjang</span>' : '';
function potonganUpgrade(k, x) {
  const pr = daftarProduk().find((p) => p.kode === (k.produk || 'kgk-basic')) || {}, u = (pr.ekstra || {}).upgrade;
  if (!u || k.paket !== 'LITE' || x.bulan == null) return 0;
  return u.jenis === 'PERSEN' ? Math.floor((x.harga_rp * Math.min(Number(u.nilai) || 0, 90)) / 100) : Math.min(Math.floor(x.harga_rp / 2), Number(u.nilai) || 0);
}
function halPesanan() {
  const baru = S.pesanan.filter((p) => p.status === 'BARU');
  const p = baru.find((x) => x.id === CEK_ID) || baru[0];
  const waPembeli = p && nomorWa(p.whatsapp);
  // V1.7.38: permintaan masa coba, dan pesanan milik klinik yang sudah terdaftar.
  const coba = !!p && p.jenis === 'COBA', hariCoba = p ? hariCobaProduk(p.produk) : 0;
  const klP = p && p.klinik_id ? S.klinik.find((k) => k.id === p.klinik_id) : null, calon = p && !coba && !p.klinik_id ? klinikCocok(p) : null;
  const infoJenis = !p ? '' : coba ? `<div class="isi-kartu info-jenis coba"><span class="ij-ik">${ik('jam')}</span><div><b>Permintaan masa coba ${hariCoba || ''} hari</b><small>Tidak ada pembayaran. Setujui untuk mendaftarkan klinik ini dengan status Masa coba sampai ${tgl(new Date(Date.now() + hariCoba * 864e5))}, lalu kode aktivasi dibuat dan dikirim ke email. Aplikasi tidak dikunci saat masa coba habis. Tindak lanjuti lewat WA dan buat tagihan dari detail klinik.</small></div></div>`
    : calon ? `<div class="isi-kartu info-jenis cocok"><span class="ij-ik">${ik('klinik')}</span><div><b>Sepertinya pelanggan lama: ${esc(calon.nama)}</b><small>WA atau email sama dengan klinik ${esc(jenisLisensi(calon.paket))} yang sudah terdaftar. Hubungkan supaya pesanan ini memperbarui klinik itu (${calon.paket === 'LITE' ? 'upgrade' : calon.paket === 'DEMO' ? 'lanjut dari masa coba' : 'perpanjangan'}), tanpa klinik dan kode baru.</small></div><button type="button" class="btn btn-utama kecil" data-hubungkan="${esc(p.id)}|${esc(calon.id)}">${ik('centang')}Hubungkan</button></div>`
    : klP ? `<div class="isi-kartu info-jenis lama"><span class="ij-ik">${ik('klinik')}</span><div><b>${esc(labelJenis(p, klP))} · <a href="#klinik/${esc(klP.id)}">${esc(klP.nama)}</a></b><small>Klinik ini sudah terdaftar (${esc(jenisLisensi(klP.paket))}). Setelah lunas, paket dan masa aktifnya diperbarui otomatis. Tidak perlu kode aktivasi baru.</small></div></div>` : '';
  // V1.7.34: antrean pesanan yang menunggu dicek (pilih mana yang dicek dulu).
  const antre = baru.length > 1 ? `<div class="antre-cek">${baru.map((x) => `<button type="button" class="antre-item${x === p ? ' aktif' : ''}" data-cek-pilih="${esc(x.id)}"><b>${esc(x.nama_klinik)}</b><span>${x.jenis === 'COBA' ? 'Coba gratis' : rp(x.harga_rp)}</span><small>${relatif(x.dibuat_pada)}${(S.bukti || {})[x.id] ? ' · <i class="ada-bukti">bukti masuk</i>' : ''}</small></button>`).join('')}</div>` : '';
  const formLunas = p ? antre + `<div class="isi-kartu cek-kepala"><small class="cek-nomor">${esc(p.nomor)} · masuk ${relatif(p.dibuat_pada)}${baru.length > 1 ? ` · 1 dari ${baru.length} antrean` : ''}</small><div class="cek-nama">${esc(p.nama_klinik)}</div><div class="cek-kontak"><span>${esc(p.nama_pemilik)}</span>${p.kota ? `<span>${esc(p.kota)}</span>` : ''}<span>${esc(p.whatsapp)}</span><span>${esc(p.email)}</span>${waPembeli ? `<a class="btn btn-garis kecil" target="_blank" rel="noopener" href="https://wa.me/${waPembeli}?text=${encodeURIComponent(`Halo ${p.nama_pemilik || ''}, kami dari Tim KGK. Pesanan ${p.nomor} (${namaProduk(p.produk)}) sedang kami cek pembayarannya.`)}">${ik('wa')}Chat pembeli</a>` : ''}</div><div class="cek-harga"><b>${coba ? 'Gratis' : rp(p.harga_rp)}</b>${coba ? '' : `<button type="button" class="ikon-kecil salin-v" data-salin="${esc(p.harga_rp)}" aria-label="Salin nominal" title="Salin nominal">${ik('salin')}</button>`}<span class="cek-paket">${esc(namaProduk(p.produk))}<small>${esc(jenisLisensi(p.paket, p.periode))}</small></span>${p.voucher ? `<span class="chip hijau">Voucher ${esc(p.voucher)} · −${rp(p.diskon_rp)}</span>` : ''}</div>${coba ? '' : `<div class="bukti-area" data-bukti-pesanan="${esc(p.id)}">${(S.bukti || {})[p.id] ? '<small class="redup">Memuat bukti bayar…</small>' : '<small class="redup">Belum ada bukti bayar dari website. Cek WhatsApp bila pembeli mengirim lewat sana.</small>'}</div>`}</div>${infoJenis}
    ${coba ? `<div class="isi-kartu"><div class="baris-tombol"><button class="btn btn-utama" type="button" data-beri-coba="${esc(p.id)}" style="flex:1">${ik('kunci')}Beri masa coba dan buat kode</button><button class="btn btn-bahaya" type="button" data-batal-pesanan="${esc(p.id)}">${ik('silang')}Tolak</button></div><p class="catatan-kecil">Satu nomor WA atau email hanya bisa minta masa coba sekali per produk.</p></div>` : `<form class="isi-kartu" id="formLunas" data-id="${esc(p.id)}" data-klinik="${esc(p.klinik_id || '')}"><div class="form"><label class="isian">Jumlah diterima<input name="jumlah" inputmode="numeric" required value="${p.harga_rp}"></label><label class="isian">Metode${p.metode_dipilih ? ' <small class="redup">(pilihan pembeli)</small>' : ''}<select name="metode">${[['TRANSFER', 'Transfer bank'], ['QRIS', 'QRIS'], ['EWALLET', 'E-wallet (DANA, GoPay, dll.)'], ['TUNAI', 'Tunai']].map(([v, l]) => `<option value="${v}"${p.metode_dipilih === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label class="isian">Ref. mutasi<input name="ref" maxlength="120" placeholder="mis. BCA 1712 0931"></label></div>
    <div class="baris-tombol"><button class="btn btn-utama" type="submit" style="flex:1">${ik('centang')}${p.klinik_id ? 'Tandai lunas dan perbarui klinik' : 'Tandai lunas dan buat kode'}</button><button class="btn btn-bahaya" type="button" data-batal-pesanan="${esc(p.id)}">${ik('silang')}Tolak</button></div><p class="catatan-kecil">Pesanan iseng bisa langsung dibatalkan. Pesanan yang lewat 3 hari tanpa bukti bayar dibatalkan otomatis, dan bisa diaktifkan lagi dari Semua Pesanan.</p></form>`}` : `<div class="kosong-besar"><span class="kb-ik">${ik('centang')}</span><b>Semua pembayaran sudah dicek</b><small>Pesanan baru dari website muncul di sini otomatis, dan lonceng di atas ikut berbunyi.</small><span class="baris-tombol"><a class="btn btn-garis" href="${esc(URL_TOKO)}${DEMO ? '?demo' : ''}" target="_blank" rel="noopener">${ik('web')}Buka website</a><button type="button" class="btn btn-garis" data-salin-link-toko>${ik('salin')}Salin link toko</button><button type="button" class="btn btn-utama" data-tab-pesan="semua">${ik('pesanan')}Lihat semua pesanan</button></span></div>`;
  const nBatal = S.pesanan.filter((x) => x.status === 'BATAL').length;
  const blnKe = (w, geser = 0) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + geser); return fmt(d, { year: 'numeric', month: '2-digit' }) === fmt(w, { year: 'numeric', month: '2-digit' }); };
  const cocokWaktu = (x) => PESAN_WAKTU === 'SEMUA' || (PESAN_WAKTU === 'BLN' ? blnKe(x.dibuat_pada) : PESAN_WAKTU === 'BLN_LALU' ? blnKe(x.dibuat_pada, -1) : Date.now() - new Date(x.dibuat_pada) <= Number(PESAN_WAKTU) * 864e5);
  const kunciPaket = (x) => (x.produk || '') + '|' + (x.paket || '') + '|' + (x.periode || '');
  const daftarPaket = [...new Map(S.pesanan.map((x) => [kunciPaket(x), `${namaProduk(x.produk)} · ${jenisLisensi(x.paket, x.periode)}`])).entries()];
  const tampil = S.pesanan.filter((x) => (PESAN_SARING === 'SEMUA' || (PESAN_SARING === 'AKTIF' ? x.status !== 'BATAL' : x.status === PESAN_SARING)) && cocokWaktu(x) && (!PESAN_PAKET || kunciPaket(x) === PESAN_PAKET));
  PESAN_TAMPIL = tampil;
  const omzetTampil = tampil.filter((x) => x.status === 'LUNAS').reduce((a, x) => a + (x.harga_rp || 0), 0);
  const cariTeks = (x) => esc([x.nama_klinik, x.nama_pemilik, x.nomor, x.kota, x.whatsapp, x.email, x.voucher].filter(Boolean).join(' ').toLowerCase());
  const aktifLagi = (x) => x.status === 'BATAL' ? `<button type="button" class="btn btn-garis kecil" data-aktif-pesanan="${esc(x.id)}">Aktifkan lagi</button>` : '';
  const ketBatal = (x) => x.status === 'BATAL' && x.catatan ? `<small>${esc(x.catatan)}</small>` : '';
  const nSt = (st) => S.pesanan.filter((x) => x.status === st).length;
  const saring = `<div class="bar-cari"><label class="cari-kotak">${ik('mata')}<input type="search" data-cari-pesan placeholder="Cari klinik, nomor, WA, email…" aria-label="Cari pesanan"></label><select class="pilih-kecil" data-waktu-pesan aria-label="Periode">${[['SEMUA', 'Semua waktu'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['BLN', 'Bulan ini'], ['BLN_LALU', 'Bulan lalu']].map(([k, l]) => `<option value="${k}"${PESAN_WAKTU === k ? ' selected' : ''}>${l}</option>`).join('')}</select><select class="pilih-kecil" data-paket-pesan aria-label="Paket"><option value="">Semua paket</option>${daftarPaket.map(([k, l]) => `<option value="${esc(k)}"${PESAN_PAKET === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select><button type="button" class="btn btn-garis kecil" data-csv-pesanan>${ik('kotak')}Unduh CSV</button></div>
    <div class="saring-pesan">${[['AKTIF', `Aktif (${S.pesanan.length - nBatal})`], ['BARU', `Menunggu (${nSt('BARU')})`], ['LUNAS', `Lunas (${nSt('LUNAS')})`], ['BATAL', `Batal (${nBatal})`], ['SEMUA', `Semua (${S.pesanan.length})`]].map(([k, l]) => `<button type="button" class="pil-garis${PESAN_SARING === k ? ' aktif' : ''}" data-saring-pesan="${k}">${l}</button>`).join('')}</div>
    <div class="ringkas-saring"><span>${tampil.length} pesanan ditampilkan</span>${omzetTampil ? `<span>Lunas: <b>${rp(omzetTampil)}</b></span>` : ''}${PESAN_WAKTU !== 'SEMUA' || PESAN_PAKET ? '<button type="button" class="tautan-kecil" data-reset-saring>Hapus saringan</button>' : ''}</div>`;
  const jejak = (x) => `<span class="jejak">${[['Dibuat', x.dibuat_pada], ['Lunas', x.lunas_pada], ['Kode dibuat', (S.kode.find((c) => c.klinik_id && c.klinik_id === x.klinik_id) || {}).dibuat_pada], ['Dipakai', (S.kode.find((c) => c.klinik_id && c.klinik_id === x.klinik_id) || {}).dipakai_pada]].map(([l, w]) => `<i class="${w ? 'ok' : ''}" title="${w ? esc(tglJam(w)) : 'Belum'}">${l}</i>`).join('')}</span>`;
  const stPesan = (x) => x.status === 'LUNAS' ? ['hijau', 'Lunas'] : x.status === 'BATAL' ? ['merah', 'Batal'] : ['kuning', 'Menunggu cek'];
  const kartuPesan = tampil.length ? `<div class="pesan-kartu">${tampil.map((x) => `<div data-cari="${cariTeks(x)}"><div class="pk-atas"><b>${esc(x.nama_klinik)}</b>${chipJenis(x)}<span class="chip ${stPesan(x)[0]}">${stPesan(x)[1]}</span></div>${(S.bukti || {})[x.id] && x.status === 'BARU' ? '<span class="chip biru kecil-chip">Bukti bayar masuk</span>' : ''}<small>${esc(x.nomor)} · ${relatif(x.dibuat_pada)}</small><div class="pk-bawah"><span>${esc(namaProduk(x.produk))} · ${esc(jenisLisensi(x.paket, x.periode))}</span><b>${rp(x.harga_rp)}</b></div>${ketBatal(x)}${aktifLagi(x)}</div>`).join('')}</div>` : '';
  const daftar = tampil.length ? `<div class="gulir tabel-pesanan"><table><thead><tr><th class="kiri">Pesanan</th><th>Masuk</th><th>Paket</th><th class="kanan">Harga</th><th>Status</th></tr></thead><tbody>${tampil.map((x) => `<tr data-cari="${cariTeks(x)}"><td class="kiri"><b>${esc(x.nama_klinik)}</b>${chipJenis(x)}<small>${esc(x.nomor)}${x.voucher ? ' · voucher ' + esc(x.voucher) : ''}</small>${ketBatal(x)}${x.status !== 'BATAL' ? jejak(x) : ''}</td><td>${relatif(x.dibuat_pada)}</td><td>${esc(namaProduk(x.produk))}<small>${esc(jenisLisensi(x.paket, x.periode))}</small></td><td class="kanan">${rp(x.harga_rp)}</td><td><span class="chip ${x.status === 'LUNAS' ? 'hijau' : x.status === 'BATAL' ? 'merah' : 'kuning'}">${x.status === 'LUNAS' ? 'Lunas' : x.status === 'BATAL' ? 'Batal' : 'Menunggu cek'}</span>${aktifLagi(x)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="kosong">${PESAN_SARING === 'BATAL' ? 'Tidak ada pesanan batal.' : 'Belum ada pesanan di daftar ini.'}</div>`;
  const stKode = (c) => c.dicabut_pada ? ['abu', 'Dicabut', 'LAIN'] : c.dipakai_pada ? ['hijau', 'Dipakai', 'DIPAKAI'] : new Date(c.berlaku_sampai) < Date.now() ? ['abu', 'Kedaluwarsa', 'LAIN'] : ['biru', 'Belum dipakai', 'BELUM'];
  const nK = (k) => S.kode.filter((c) => stKode(c)[2] === k).length;
  const kodeTampil = S.kode.filter((c) => KODE_SARING === 'SEMUA' || stKode(c)[2] === KODE_SARING);
  const saringKode = S.kode.length ? `<div class="isi-kartu"><div class="bar-cari"><label class="cari-kotak">${ik('mata')}<input type="search" data-cari-kode placeholder="Cari klinik atau akhiran kode…" aria-label="Cari kode"></label></div><div class="saring-pesan" style="margin:8px 0 0">${[['SEMUA', `Semua (${S.kode.length})`], ['BELUM', `Belum dipakai (${nK('BELUM')})`], ['DIPAKAI', `Dipakai (${nK('DIPAKAI')})`], ['LAIN', `Kedaluwarsa/dicabut (${nK('LAIN')})`]].map(([k, l]) => `<button type="button" class="pil-garis${KODE_SARING === k ? ' aktif' : ''}" data-saring-kode="${k}">${l}</button>`).join('')}</div></div>` : '';
  const kode = kodeTampil.length ? saringKode + `<div class="isi-kartu daftar">${kodeTampil.map((c) => {
    const st = stKode(c);
    const cabut = (st[1] === 'Belum dipakai' || st[1] === 'Dipakai' ? `<button class="btn btn-garis kecil" data-lihat-kode="${esc(c.id)}">${ik('kunci')}Lihat kode</button>` : '') + (st[1] === 'Belum dipakai' ? `<button class="btn btn-bahaya kecil" data-cabut="${esc(c.id)}">${ik('silang')}Cabut</button>` : '');
    return `<div class="kode-baris" data-cari="${esc((namaKlinik(c.klinik_id) + ' ' + c.akhiran).toLowerCase())}"><div class="kb-info"><b>${c.klinik_id ? `<a href="#klinik/${esc(c.klinik_id)}">${esc(namaKlinik(c.klinik_id))}</a>` : esc(namaKlinik(c.klinik_id))}</b><small>KGK-…-${esc(c.akhiran)} · dibuat ${tgl(c.dibuat_pada)}${c.dipakai_pada ? ' · dipakai ' + tgl(c.dipakai_pada) : st[1] === 'Belum dipakai' ? ' · berlaku s.d. ' + tgl(c.berlaku_sampai) : ''}</small></div><span class="chip ${st[0]}">${st[1]}</span><span class="kb-aksi">${cabut}</span></div>`;
  }).join('')}</div>` : saringKode + `<div class="kosong">${S.kode.length ? 'Tidak ada kode di daftar ini.' : 'Belum ada kode aktivasi. Kode dibuat otomatis saat pesanan ditandai lunas.'}</div>`;
  const bulanIni = fmt(Date.now(), { year: 'numeric', month: '2-digit' }), lunasBulan = S.pesanan.filter((x) => x.status === 'LUNAS' && x.lunas_pada && fmt(x.lunas_pada, { year: 'numeric', month: '2-digit' }) === bulanIni);
  const omzet = lunasBulan.reduce((a, x) => a + (x.harga_rp || 0), 0), kodeBelum = S.kode.filter((c) => stKode(c)[2] === 'BELUM').length;
  return hero({ judul: 'Pesanan &amp; Kode Aktivasi', sub: 'Pembeli dari website. Cek mutasi rekening, tandai lunas, lalu kode aktivasi dibuat otomatis.',
    kpi: tileKpi('jam', baru.length, 'Menunggu dicek') + tileKpi('centang', lunasBulan.length, 'Lunas', 'bulan ini') + tileKpi('uang', `<span class="rp-penuh">${rp(omzet)}</span><span class="rp-ringkas">${rpRingkas(omzet)}</span>`, 'Pendapatan', 'bulan ini') + tileKpi('kunci', kodeBelum, 'Kode belum dipakai') }) +
    (baru.length ? strip({ jenis: 'kuning', ik: 'uang', judul: 'Menunggu Cek Mutasi', teks: `${baru.length} pesanan menunggu. Cocokkan jumlah dan nama pengirim di mutasi rekening sebelum tandai lunas.`, ke: '#pesanan', tombol: 'Cek' }) : '') +
    `<div id="kodeBaru"></div>` + tabPesanan([
      ['cek', 'Cek Pembayaran|Cek bayar', baru.length, kartu('pesanan', 'Cek Pembayaran', formLunas)],
      ['kode', 'Kode Aktivasi|Kode', S.kode.filter((c) => !c.dicabut_pada && !c.dipakai_pada && new Date(c.berlaku_sampai) >= Date.now()).length, kartu('kunci', 'Kode aktivasi', kode, `<button type="button" class="pil-garis" data-kode-manual>${ik('plus')}Buat kode</button>`)],
      ['semua', 'Semua Pesanan|Semua', 0, kartu('pesanan', 'Semua Pesanan', saring + daftar + kartuPesan, '', 'tegas')],
    ], location.hash.startsWith('#kode') ? 'kode' : PESAN_TAB || (baru.length ? 'cek' : 'kode'));
}

function halBantuan() {
  const isi = S.bantuan.length ? S.bantuan.map((b) => `<div class="isi-kartu" style="border-bottom:1px solid var(--garis)"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="chip hijau">${ik('perisai')}Izin aktif · sampai ${tglJam(b.berlaku_sampai)}</span><b style="font-size:17px;color:var(--brand)">${esc(namaKlinik(b.klinik_id))}</b></div><p style="margin:8px 0;color:var(--redup)">Dinyalakan ${esc(b.diminta_oleh)}, ${relatif(b.diminta_pada)} · akses penuh termasuk data pasien</p><div style="padding:12px 14px;border-radius:12px;background:#eef3f9">"${esc(b.alasan)}"</div><div class="baris-tombol"><button class="btn btn-utama" data-token="${esc(b.id)}">${ik('kunci')}Buat token masuk</button>${linkOperator(b.klinik_id)}</div><div data-hasil="${esc(b.id)}"></div></div>`).join('') : '<div class="kosong">Tidak ada klinik yang sedang menyalakan Akses Bantuan.<br>Pemilik klinik menyalakannya dari aplikasi: Pengaturan › Akses Bantuan.</div>';
  return hero({ judul: 'Akses Bantuan', sub: 'Masuk ke aplikasi klinik sebagai Super Admin, hanya setelah Pemilik klinik menyalakan izinnya. Semua langkah tercatat dan bisa dibaca Pemilik.' }) +
    strip({ jenis: 'biru', ik: 'perisai', judul: 'Cara masuk', teks: 'Buat token, tekan Buka halaman operator (atau buka aplikasi klinik lalu Masuk Tim KGK), lalu tempel tokennya. Token sekali pakai dan hangus 10 menit.', ke: '#bantuan', tombol: 'Oke' }) +
    kartu('perisai', 'Izin yang sedang aktif', isi, `<span class="pil-garis" style="cursor:default">${S.bantuan.length} aktif</span>`, 'tegas');
}

function linkOperator(klinikId) {
  const k = S.klinik.find((x) => x.id === klinikId);
  if (!k || !/^https:\/\/script\.google\.com\//.test(k.app_url || '')) return '';
  return `<a class="btn btn-garis" target="_blank" rel="noopener" href="${esc(k.app_url)}?operator=1">${ik('server')}Buka halaman operator</a>`;
}

// ---------------------------------------------------------------- tiket bantuan
const KATEGORI_TIKET = { AKUN: 'Akun & login', DATA: 'Data / rekam medis', KASIR: 'Kasir & pembayaran', CETAK: 'Cetak & printer', CADANGAN: 'Cadangan data', LISENSI: 'Lisensi & aktivasi', SARAN: 'Saran fitur', LAINNYA: 'Lainnya' };
const STATUS_TIKET = { BARU: ['kuning', 'Perlu dibalas'], DIBALAS: ['biru', 'Sudah dibalas'], SELESAI: ['hijau', 'Selesai'] };
let TIKET_BUKA = '', TIKET_SARING = 'AKTIF';
function isiTiket() {
  let d = S.tiket || [];
  if (TIKET_SARING === 'AKTIF') d = d.filter((t) => t.status !== 'SELESAI'); else if (TIKET_SARING === 'SELESAI') d = d.filter((t) => t.status === 'SELESAI');
  if (!S.tiketSiap) return '<div class="kosong">Fitur tiket belum terpasang di database portal.</div>';
  if (!d.length) return `<div class="kosong">${TIKET_SARING === 'AKTIF' ? 'Tidak ada tiket yang perlu ditangani.' : 'Belum ada tiket.'}</div>`;
  return d.map((t) => {
    const st = STATUS_TIKET[t.status] || ['abu', t.status], buka = TIKET_BUKA === t.id;
    const chat = buka ? `<div class="tiket-chat">${(t.pesan || []).map((m) => `<div class="gelembung ${m.dari === 'ADMIN' ? 'admin' : 'klinik'}"><small>${esc(m.nama || (m.dari === 'ADMIN' ? 'Tim KGK' : 'Klinik'))} · ${tglJam(m.dibuat_pada)}</small>${esc(m.isi).replace(/\n/g, '<br>')}</div>`).join('')}</div>
      <form class="tiket-balas" data-tiket="${esc(t.id)}"><label class="isian">Balasan untuk klinik<textarea name="isi" rows="3" maxlength="2000" placeholder="Tulis jawaban. Jangan minta data pasien lewat tiket."></textarea></label>
      <div class="baris-tombol"><button class="btn btn-utama" type="submit">${ik('kanan')}Kirim balasan</button>${t.status !== 'SELESAI' ? `<button class="btn btn-garis" type="button" data-tiket-selesai="${esc(t.id)}">${ik('centang')}Tandai selesai</button>` : ''}${S.bantuan.some((b) => b.klinik_id === t.klinik_id) ? `<a class="btn btn-garis" href="#bantuan">${ik('perisai')}Akses Bantuan aktif</a>` : ''}</div></form>` : '';
    return `<div class="tiket-item${buka ? ' buka' : ''}"><button type="button" class="tiket-kepala" data-tiket-buka="${esc(t.id)}" aria-expanded="${buka}"><span><b>${esc(t.judul)}${t.belum_dibaca ? ' <i class="titik-baru" title="Belum dibaca"></i>' : ''}</b><small>${esc(t.klinik || namaKlinik(t.klinik_id))} · ${esc(KATEGORI_TIKET[t.kategori] || t.kategori)} · ${esc(t.nomor)} · ${relatif(t.diubah_pada || t.dibuat_pada)}</small></span><span class="chip ${st[0]}">${st[1]}</span></button>${chat}</div>`;
  }).join('');
}
// ---------------------------------------------------------------- pengunjung demo
// Orang yang mengisi nama & WhatsApp sebelum membuka kgkproduction.my.id/demo/ (tabel pengunjung_demo).
let DEMO_SARING = 'BELUM', DEMO_CARI = '';
const pesanDemo = (d) => `Halo ${d.nama}, terima kasih sudah mencoba demo KGK Pro Dental. Saya dari KGK Production. Bagaimana kesannya? Kalau ada yang ingin ditanyakan atau mau dibantu pasang di klinik${d.klinik ? ' ' + d.klinik : ''}, kabari saya ya.`;
function isiDemo() {
  const semua = S.demo || [], q = DEMO_CARI.toLowerCase();
  const d = semua.filter((x) => (DEMO_SARING === 'SEMUA' || (DEMO_SARING === 'BELUM' ? !x.dihubungi_pada : !!x.dihubungi_pada)) && (!q || [x.nama, x.whatsapp, x.kota, x.profesi, x.klinik].some((v) => String(v || '').toLowerCase().includes(q))));
  if (!d.length) return `<div class="kosong">${semua.length ? 'Tidak ada yang cocok di daftar ini.' : 'Belum ada yang mencoba demo. Bagikan tautan kgkproduction.my.id/demo/ ke calon pembeli.'}</div>`;
  return `<div class="gulir"><table><thead><tr><th class="kiri">Nama</th><th>WhatsApp</th><th>Kota</th><th>Kunjungan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${d.map((x) => `<tr>
    <td class="kiri"><b>${esc(x.nama)}</b><small>${esc([x.profesi, x.klinik].filter(Boolean).join(' · ') || '—')}${x.sumber ? ' · dari ' + esc(x.sumber) : ''}</small>${x.catatan ? `<small>${ik('surat')}${esc(x.catatan)}</small>` : ''}</td>
    <td>+${esc(x.whatsapp)}</td>
    <td>${esc(x.kota || '—')}</td>
    <td><b>${x.jumlah_kunjungan || 1}×</b><small>pertama ${tglJam(x.dibuat_pada)}</small><small>terakhir ${relatif(x.terakhir_pada)}</small></td>
    <td><span class="chip ${x.dihubungi_pada ? 'hijau' : 'kuning'}">${x.dihubungi_pada ? ik('centang') + 'Sudah dihubungi' : ik('jam') + 'Belum'}</span>${x.dihubungi_pada ? `<small>${tgl(x.dihubungi_pada)}</small>` : ''}</td>
    <td><span class="baris-tombol" style="margin:0;justify-content:center;flex-wrap:nowrap"><a class="btn btn-utama kecil" target="_blank" rel="noopener" href="https://wa.me/${esc(x.whatsapp)}?text=${encodeURIComponent(pesanDemo(x))}" data-d-wa="${x.id}">${ik('wa')}WA</a><button type="button" class="btn btn-garis kecil" data-d-tandai="${x.id}" data-sudah="${x.dihubungi_pada ? 0 : 1}">${x.dihubungi_pada ? 'Batal tandai' : 'Tandai dihubungi'}</button><button type="button" class="btn btn-garis kecil" data-d-catat="${x.id}" aria-label="Catatan">${ik('surat')}</button><button type="button" class="btn btn-bahaya kecil" data-d-hapus="${x.id}" aria-label="Hapus">${ik('silang')}</button></span></td></tr>`).join('')}</tbody></table></div>`;
}
function halDemo() {
  const d = S.demo || [], belum = d.filter((x) => !x.dihubungi_pada).length, mgg = d.filter((x) => Date.now() - new Date(x.dibuat_pada) < 7 * 864e5).length;
  const pil = [['BELUM', `Belum dihubungi (${belum})`], ['SUDAH', `Sudah (${d.length - belum})`], ['SEMUA', `Semua (${d.length})`]].map(([k, l]) => `<button type="button" class="pil-garis${DEMO_SARING === k ? ' aktif' : ''}" data-demo-saring="${k}">${esc(l)}</button>`).join('');
  return hero({ judul: 'Pengunjung Demo', sub: 'Orang yang mengisi nama dan WhatsApp sebelum mencoba demo di website. Hubungi mereka selagi masih hangat, lalu tandai supaya tim tahu.', tombol: `<a class="btn btn-putih" href="https://kgkproduction.my.id/demo/" target="_blank" rel="noopener">${ik('mata')}<span>Buka demo</span></a><button type="button" class="btn btn-putih" data-demo-unduh>${ik('db')}<span>Unduh CSV</span></button>`, kpi: tileKpi('tim', d.length, 'Total', 'Pengunjung') + tileKpi('kalender', mgg, 'Baru', '7 Hari') + tileKpi('jam', belum, 'Belum', 'Dihubungi') + tileKpi('denyut', d.filter((x) => (x.jumlah_kunjungan || 1) > 1).length, 'Kembali', 'Lagi') }) +
    kartu('mata', 'Daftar pengunjung', `<div class="saring-pesan">${pil}<input type="search" class="cari-demo" placeholder="Cari nama, nomor, kota…" value="${esc(DEMO_CARI)}" data-demo-cari style="margin-left:auto;min-width:200px;padding:6px 12px;border:1px solid var(--garis);border-radius:999px;font:inherit"></div><div id="isiDemo">${isiDemo()}</div>`, '', 'tegas');
}
async function rpcDemo(nama, arg, demo) {
  if (DEMO) { demo(); return; }
  const r = await sb.rpc(nama, arg); if (r.error) throw new Error(r.error.message); S.demo = r.data || [];
}
const gambarDemo = () => { const el = $('#isiDemo'); if (el) el.innerHTML = isiDemo(); gambarMenu('demo'); gambarNotif(); };
document.addEventListener('input', (e) => { const c = e.target.closest('[data-demo-cari]'); if (c) { DEMO_CARI = c.value; gambarDemo(); } });
document.addEventListener('click', async (e) => {
  const b = (n) => e.target.closest(`[data-${n}]`); let x;
  try {
    if ((x = b('demo-saring'))) { DEMO_SARING = x.dataset.demoSaring; $('#isi').innerHTML = halDemo(); return; }
    if ((x = b('demo-unduh'))) {
      const kol = ['nama', 'whatsapp', 'profesi', 'klinik', 'kota', 'sumber', 'jumlah_kunjungan', 'dibuat_pada', 'terakhir_pada', 'dihubungi_pada', 'catatan'];
      const sel = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const csv = '\ufeff' + [kol.join(','), ...(S.demo || []).map((r) => kol.map((k) => sel(r[k])).join(','))].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'pengunjung-demo-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); return;
    }
    if ((x = b('d-wa'))) {
      const id = Number(x.dataset.dWa), d = S.demo.find((y) => y.id === id);
      if (d && !d.dihubungi_pada) setTimeout(async () => { if (await tanya({ judul: 'Sudah menghubungi ' + d.nama + '?', teks: 'Tandai sebagai sudah dihubungi supaya tidak terhubungi dua kali oleh tim.', ya: 'Tandai dihubungi', ikon: 'wa' })) { await rpcDemo('admin_demo_dihubungi', { p_id: id, p_sudah: true }, () => { d.dihubungi_pada = new Date().toISOString(); }); gambarDemo(); } }, 400);
      return;
    }
    if ((x = b('d-tandai'))) { const id = Number(x.dataset.dTandai), sudah = x.dataset.sudah === '1'; await rpcDemo('admin_demo_dihubungi', { p_id: id, p_sudah: sudah }, () => { const d = S.demo.find((y) => y.id === id); d.dihubungi_pada = sudah ? new Date().toISOString() : null; }); gambarDemo(); return; }
    if ((x = b('d-catat'))) {
      const id = Number(x.dataset.dCatat), d = S.demo.find((y) => y.id === id); const t = prompt('Catatan untuk ' + d.nama + ' (misal: minat paket Premium, telepon lagi Senin):', d.catatan || ''); if (t == null) return;
      await rpcDemo('admin_demo_dihubungi', { p_id: id, p_sudah: !!d.dihubungi_pada, p_catatan: t }, () => { d.catatan = t.trim() || null; }); gambarDemo(); toast('Catatan disimpan.'); return;
    }
    if ((x = b('d-hapus'))) { const id = Number(x.dataset.dHapus), d = S.demo.find((y) => y.id === id); if (!(await tanya({ judul: 'Hapus ' + d.nama + '?', teks: 'Data pengunjung ini dihapus permanen dari portal.', ya: 'Hapus', bahaya: true }))) return; await rpcDemo('admin_hapus_demo', { p_id: id }, () => { S.demo = S.demo.filter((y) => y.id !== id); }); gambarDemo(); toast('Data pengunjung dihapus.'); }
  } catch (er) { toast(er.message, true); }
});

function halTiket() {
  const d = S.tiket || [], aktif = d.filter((t) => t.status !== 'SELESAI').length;
  const pil = [['AKTIF', `Perlu ditangani (${aktif})`], ['SEMUA', `Semua (${d.length})`], ['SELESAI', 'Selesai']].map(([k, l]) => `<button type="button" class="pil-garis${TIKET_SARING === k ? ' aktif' : ''}" data-tiket-saring="${k}">${esc(l)}</button>`).join('');
  return hero({ judul: 'Tiket Bantuan', sub: 'Pesan dari klinik lewat menu Hubungi Tim KGK di aplikasi. Isinya hanya keluhan, tanpa data pasien.' }) +
    kartu('surat', 'Kotak masuk', `<div id="isiTiket">${isiTiket()}</div>`, `<span class="bar-tiket">${pil}</span>`, 'tegas');
}
async function muatTiketLagi() {
  if (DEMO) return;
  const r = await sb.rpc('admin_tiket'); if (r.error) throw new Error(r.error.message); S.tiket = r.data || []; S.tiketSiap = true;
}
const gambarTiket = () => { const el = $('#isiTiket'); if (el) el.innerHTML = isiTiket(); gambarMenu('tiket'); gambarNotif(); };
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-tiket-buka]');
  if (b) {
    const id = b.dataset.tiketBuka; TIKET_BUKA = TIKET_BUKA === id ? '' : id;
    const t = (S.tiket || []).find((x) => x.id === id);
    if (TIKET_BUKA && t && t.belum_dibaca) {
      t.belum_dibaca = false;
      if (!DEMO) sb.rpc('admin_balas_tiket', { p_tiket: id }).then(() => {});
    }
    gambarTiket(); return;
  }
  const sr = e.target.closest('[data-tiket-saring]');
  if (sr) { TIKET_SARING = sr.dataset.tiketSaring; $('#isi').innerHTML = halTiket(); return; }
  const sl = e.target.closest('[data-tiket-selesai]');
  if (sl) {
    sl.disabled = true;
    try {
      if (DEMO) { const t = S.tiket.find((x) => x.id === sl.dataset.tiketSelesai); t.status = 'SELESAI'; } else { await rpc('admin_balas_tiket', { p_tiket: sl.dataset.tiketSelesai, p_status: 'SELESAI' }); await muatTiketLagi(); }
      toast('Tiket ditandai selesai.'); TIKET_BUKA = ''; gambarTiket();
    } catch (er) { toast(er.message, true); sl.disabled = false; }
  }
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('form.tiket-balas'); if (!f) return;
  e.preventDefault();
  const isi = f.isi.value.trim(); if (!isi) { toast('Tulis balasannya dulu.', true); return; }
  const tb = f.querySelector('[type=submit]'); tb.disabled = true;
  try {
    if (DEMO) { const t = S.tiket.find((x) => x.id === f.dataset.tiket); t.pesan.push({ dari: 'ADMIN', nama: 'Tim KGK · Guntur', isi, dibuat_pada: new Date().toISOString() }); t.status = 'DIBALAS'; t.diubah_pada = new Date().toISOString(); }
    else { await rpc('admin_balas_tiket', { p_tiket: f.dataset.tiket, p_isi: isi }); await muatTiketLagi(); }
    toast('Balasan terkirim. Klinik melihatnya di menu Hubungi Tim KGK.'); gambarTiket();
  } catch (er) { toast(er.message, true); tb.disabled = false; }
});

function halTim() {
  const sandi = kartu('gembok', 'Kata sandi saya', `<form class="isi-kartu" id="formSandi"><p style="margin:0;color:var(--redup)">Buat atau ganti kata sandi supaya bisa masuk langsung dengan email dan sandi, tanpa menunggu tautan email.</p><label class="isian">Sandi baru (minimal 8 karakter)<input type="password" name="sandi" minlength="8" required autocomplete="new-password"></label><label class="isian">Ulangi sandi baru<input type="password" name="ulang" minlength="8" required autocomplete="new-password"></label><button class="btn btn-utama" type="submit">${ik('gembok')}Simpan sandi</button></form>`);
  if (!pemilik()) return hero({ judul: 'Akun Saya', sub: `${esc(namaAdmin || email)} · Staf portal` }) + sandi;
  const baris = S.tim.length ? `<div class="gulir"><table><thead><tr><th class="kiri">Nama</th><th>Peran</th><th>Status</th><th>Terakhir masuk</th><th>Aksi</th></tr></thead><tbody>${S.tim.map((t) => {
    const st = !t.aktif ? ['abu', 'Nonaktif'] : t.sudah_daftar ? ['hijau', 'Aktif'] : ['kuning', 'Belum daftar'];
    const saya = t.email === email;
    const aksi = saya ? '<small>Akun kamu</small>' : `<div class="aksi-tim"><button class="btn btn-garis" data-tim-aktif="${esc(t.email)}" data-nama="${esc(t.nama)}" data-peran="${esc(t.peran)}" data-aktif="${t.aktif ? 1 : 0}">${t.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button> <button class="btn btn-bahaya" data-tim-hapus="${esc(t.email)}">${ik('silang')}Hapus</button></div>`;
    return `<tr><td class="kiri"><b>${esc(t.nama)}</b><small>${esc(t.email)}</small></td><td><span class="chip ${t.peran === 'PEMILIK' ? 'biru' : 'abu'}">${t.peran === 'PEMILIK' ? 'Pemilik' : 'Staf'}</span></td><td><span class="chip ${st[0]}">${st[1]}</span></td><td>${t.terakhir_masuk ? relatif(t.terakhir_masuk) : '—'}</td><td>${aksi}</td></tr>`;
  }).join('')}</tbody></table></div>` : '<div class="kosong">Belum ada anggota tim.</div>';
  const form = `<form class="isi-kartu" id="formTim"><label class="isian">Nama karyawan<input name="nama" required autocomplete="off"></label><label class="isian">Email karyawan<input type="email" name="email" required autocomplete="off"></label><label class="isian">Peran<select name="peran"><option value="STAF">Staf: klinik, pesanan, kode aktivasi</option><option value="PEMILIK">Pemilik: semua, termasuk Akses Bantuan dan Tim</option></select></label><button class="btn btn-utama" type="submit">${ik('plus')}Tambah ke tim</button><p style="margin:0;color:var(--redup);font-size:13px">Setelah ditambahkan, karyawan buka portal, pilih <b>Karyawan baru? Buat sandi</b>, lalu konfirmasi sekali lewat email.</p></form>`;
  return hero({ judul: 'Tim Portal', sub: 'Atur siapa saja yang boleh mengelola Portal Bisnis. Staf tidak bisa membuka Akses Bantuan (data pasien) dan menu Tim.' }) +
    `<div class="grid-2">${kartu('tim', 'Anggota tim', baris, `<span class="pil-garis" style="cursor:default">${S.tim.length} orang</span>`, 'tegas')}<div>${kartu('plus', 'Tambah karyawan', form)}${sandi}</div></div>`;
}

// ---------------------------------------------------------------- menu & router
function menuTampil() {
  return susunMenu().filter((m) => m.tampil && (!m.pemilik || pemilik()));
}
function gambarMenu(aktif) {
  const lenc = { klinik: S ? S.klinik.length : 0, pesanan: S ? S.pesanan.filter((p) => p.status === 'BARU').length : 0, bantuan: S ? S.bantuan.length : 0, tiket: S ? tiketBaru().length : 0, demo: S ? demoBaru().length : 0 };
  const M = menuTampil();
  const L = (m) => lenc[m.kunci] ? `<span class="lencana ${m.kunci === 'pesanan' || m.kunci === 'bantuan' || m.kunci === 'tiket' || m.kunci === 'demo' ? 'biru' : ''}">${lenc[m.kunci]}</span>` : '';
  const cur = (m) => (m.kunci === aktif ? ' aria-current="page"' : '');
  const a = (m) => `<a href="#${m.kunci}"${cur(m)} title="${esc(m.label)}">${ik(m.ikon)}<span class="teks">${esc(m.label)}</span>${L(m)}</a>`;
  const utama = M.filter((m) => !m.atur), atur = M.filter((m) => m.atur);
  const kepala = `<div class="samping-kepala"><span class="logo${CFG.logo ? ' ada-gambar' : ''}">${CFG.logo ? `<img src="${esc(CFG.logo)}" alt="">` : ik('klinik')}</span><div><b>${esc(CFG.nama_portal)}</b><small>${esc(namaAdmin || email)} · ${pemilik() ? 'Pemilik' : 'Staf'}</small></div></div>`;
  $('#menu').innerHTML = kepala + `<div class="grup">MENU UTAMA</div>${utama.map(a).join('')}${atur.length ? `<div class="grup">PENGATURAN</div>${atur.map(a).join('')}` : ''}<button type="button" class="samping-keluar" data-keluar>${ik('masuk')}<span class="teks">Keluar</span></button><div class="versi" title="Versi Portal"><span class="v-penuh">Portal ${VERSI_PORTAL}${DEMO ? ' · demo' : ''}</span><span class="v-pendek">${VERSI_PORTAL.replace(/^V/, 'v')}</span></div>`;
  // HP: 4 menu pertama + tombol Menu untuk semua menu
  const bawah = M.length > 5 ? M.slice(0, 4) : M;
  const singkat = (l) => (l === 'Akses Bantuan' ? 'Bantuan' : l === 'Pesanan & Kode' ? 'Pesanan' : l);
  $('#menuBawah').innerHTML = bawah.map((m) => `<a href="#${m.kunci}"${cur(m)}><span class="tab">${ik(m.ikon)}</span><span class="teks">${esc(singkat(m.label))}</span>${L(m)}</a>`).join('') +
    (M.length > 5 ? `<button type="button" data-buka-laci ${bawah.some((m) => m.kunci === aktif) ? '' : 'aria-current="page"'}><span class="tab">${ik('menu')}</span><span class="teks">Menu</span></button>` : '');
}
function bukaLaci(buka) {
  document.body.classList.toggle('laci-buka', buka);
  $('#laci').setAttribute('aria-hidden', buka ? 'false' : 'true');
}

async function router() {
  if (!S) return;
  document.body.classList.remove('di-masuk');
  bukaLaci(false);
  let [hal, id] = (location.hash.slice(1) || 'beranda').split('/');
  if (hal === 'ringkasan') hal = 'beranda';
  const boleh = menuTampil().some((m) => m.kunci === hal) || (hal === 'klinik' && id) || hal === 'tim';
  if (!boleh) hal = 'beranda';
  gambarMenu(hal === 'kode' ? 'pesanan' : hal);
  const isi = $('#isi');
  try {
    isi.innerHTML = hal === 'klinik' && id ? await halDetail(id) : hal === 'klinik' ? halKlinik() : hal === 'pesanan' || hal === 'kode' ? halPesanan() : hal === 'bantuan' ? halBantuan() : hal === 'tiket' ? halTiket() : hal === 'demo' ? halDemo() : hal === 'tim' ? halTim() : hal === 'pengaturan' ? halPengaturan() : hal === 'toko' ? halToko() : hal === 'produk' ? halProduk() : hal === 'rilis' ? halRilis() : halRingkasan();
  } catch (e) { isi.innerHTML = `<div class="kosong">Gagal menampilkan halaman: ${esc(e.message)}</div>`; }
  gambarNotif(); tutupPanel();
  if ($('#mtKartu') && !MT) gambarMidtrans();
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- pengaturan
let DRAF = null;
function halPengaturan() {
  DRAF = JSON.parse(JSON.stringify({ ...CFG, menu: susunMenu().map(({ kunci, label, ikon, tampil }) => ({ kunci, label, ikon, tampil })) }));
  return hero({ judul: 'Pengaturan Portal', sub: 'Atur logo, nama, tema warna, dan menu portal. Perubahan langsung terlihat sebagai pratinjau, lalu tekan Simpan supaya berlaku untuk semua tim.', tombol: `<span class="pil">${ik('server')}Portal ${VERSI_PORTAL}</span>` }) +
    `<div id="formAtur">${isiPengaturan()}</div>`;
}
function halToko() {
  if (!pemilik()) return '<div class="kosong">Menu ini khusus Pemilik portal.</div>';
  if (!TOKO_UBAH && S.toko) TOKO_ASLI = salinToko(S.toko);
  return hero({ judul: 'Website & Toko', sub: 'Atur rekening, e-wallet, QRIS, WhatsApp dan harga paket yang tampil di website penjualan. Toko tetap tutup sampai saklar Toko dibuka dinyalakan.', tombol: `<a class="btn btn-putih" href="${esc(URL_TOKO)}${DEMO ? '?demo' : ''}" target="_blank" rel="noopener">${ik('web')}<span>Buka website</span></a><button type="button" class="btn btn-kaca" data-salin-link-toko>${ik('salin')}<span>Salin link</span></button>` }) +
    `<div id="formToko">${isiToko()}</div><div id="formVoucher"${TAB_TOKO === 'voucher' ? '' : ' hidden'}>${isiVoucher()}</div>`;
}
let EDIT_V = null;
const potongan = (v) => (v.jenis === 'PERSEN' ? v.nilai + '%' + (v.maks_potongan ? ' (maks ' + rp(v.maks_potongan) + ')' : '') : rp(v.nilai));
function isiVoucher() {
  const T = S.toko; if (!T) return '';
  const vs = T.voucher || [], pk = T.paket || [], e = EDIT_V || { jenis: 'PERSEN', aktif: true, paket: [] };
  const daftar = vs.length ? `<div class="gulir"><table><thead><tr><th class="kiri">Kode</th><th class="kanan">Potongan</th><th>Paket</th><th>Berlaku</th><th>Terpakai</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${vs.map((v) => `<tr>
      <td class="kiri"><b class="kode-v">${esc(v.kode)}<button type="button" class="ikon-kecil salin-v" data-salin="${esc(v.kode)}" aria-label="Salin kode">${ik('salin')}</button></b><small>${esc(v.keterangan || '')}</small></td>
      <td class="kanan">${potongan(v)}${v.min_belanja ? `<small>min. ${rp(v.min_belanja)}</small>` : ''}</td>
      <td>${v.paket && v.paket.length ? v.paket.map((k) => esc((pk.find((x) => x.kode === k) || {}).nama || k)).join('<br>') : 'Semua'}</td>
      <td>${v.mulai || v.sampai ? `${v.mulai ? tgl(v.mulai) : '…'} – ${v.sampai ? tgl(v.sampai) : '…'}` : 'Tanpa batas'}</td>
      <td>${v.terpakai}${v.kuota ? ' / ' + v.kuota : ''}</td>
      <td><span class="chip ${v.aktif ? 'hijau' : 'merah'}">${v.aktif ? 'Aktif' : 'Mati'}</span></td>
      <td><span class="baris-tombol" style="margin:0;justify-content:center"><button type="button" class="btn btn-garis kecil" data-v-ubah="${esc(v.kode)}">Ubah</button><button type="button" class="btn btn-garis kecil" data-v-saklar="${esc(v.kode)}">${v.aktif ? 'Matikan' : 'Nyalakan'}</button><button type="button" class="btn btn-bahaya kecil" data-v-hapus="${esc(v.kode)}" aria-label="Hapus voucher">${ik('silang')}</button></span></td></tr>`).join('')}</tbody></table></div>` : '<div class="kosong">Belum ada voucher.</div>';
  const form = `<dialog class="tanya dlg-voucher" id="dlgVoucher"><div class="tanya-kepala">${ik('bintang')}<h2>${EDIT_V ? 'Ubah voucher ' + esc(e.kode) : 'Buat voucher baru'}</h2><button type="button" class="tutup-x" data-v-batal aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><form class="isi-kartu" id="formV">
    <div class="grid-2 rata">
      <label class="isian"><span class="lbl-ik">${ik('kunci')}Kode voucher</span><input name="kode" required maxlength="30" placeholder="mis. FOUNDING12" value="${esc(e.kode || '')}"${EDIT_V ? ' readonly' : ''} style="text-transform:uppercase"></label>
      <label class="isian"><span class="lbl-ik">${ik('catatan')}Keterangan (untuk tim)</span><input name="keterangan" maxlength="120" placeholder="mis. 12 klinik pertama" value="${esc(e.keterangan || '')}"></label>
      <label class="isian">Jenis potongan<select name="jenis"><option value="PERSEN"${e.jenis === 'PERSEN' ? ' selected' : ''}>Persen (%)</option><option value="RUPIAH"${e.jenis === 'RUPIAH' ? ' selected' : ''}>Rupiah (Rp)</option></select></label>
      <label class="isian">Nilai potongan<input name="nilai" required inputmode="numeric" placeholder="mis. 30 atau 100000" value="${esc(e.nilai || '')}"></label>
      <label class="isian">Maks. potongan Rp (untuk persen)<input name="maks_potongan" inputmode="numeric" placeholder="kosong = tanpa batas" value="${esc(e.maks_potongan || '')}"></label>
      <label class="isian">Minimal belanja Rp<input name="min_belanja" inputmode="numeric" placeholder="0" value="${esc(e.min_belanja || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('kalender')}Mulai berlaku</span><input name="mulai" type="date" value="${esc(e.mulai || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('kalender')}Berakhir</span><input name="sampai" type="date" value="${esc(e.sampai || '')}"></label>
      <label class="isian">Kuota pemakaian<input name="kuota" inputmode="numeric" placeholder="kosong = tanpa batas" value="${esc(e.kuota || '')}"></label>
      <div class="isian"><span>Berlaku untuk paket</span><div class="pilih-paket-v">${pk.map((x) => `<label><input type="checkbox" name="paket" value="${esc(x.kode)}"${(e.paket || []).includes(x.kode) ? ' checked' : ''}>${esc(x.nama)}</label>`).join('')}</div><small class="redup">Tidak dicentang semua = berlaku untuk semua paket.</small></div>
    </div>
    <div class="baris-tombol"><button type="button" class="btn btn-garis" data-v-batal>Batal</button><button type="submit" class="btn btn-utama">${ik('centang')}${EDIT_V ? 'Simpan perubahan' : 'Simpan voucher'}</button></div>
  </form></dialog>`;
  const kosongV = vs.length ? '' : `<div class="isi-kartu kosong-v">${ik('bintang')}<b>Belum ada voucher</b><small class="redup">Buat kode seperti FOUNDING12 untuk potongan harga.</small></div>`;
  return kartu('bintang', 'Voucher & diskon', kosongV + `<div class="isi-kartu"><small class="redup">Pembeli mengetik kode voucher di form pesanan. Potongan dihitung ulang di server, dan kuota berkurang saat pesanan dibuat. Untuk diskon tanpa kode, isi <b>Harga coret</b> pada paket di atas.</small></div>` + daftar + form, `<button type="button" class="pil-garis" data-v-baru>${ik('plus')}Buat voucher</button>`, 'tegas');
}
async function simpanVoucher(isi) {
  if (DEMO) {
    const vs = S.toko.voucher || (S.toko.voucher = []), i = vs.findIndex((v) => v.kode === isi.kode), lama = vs[i] || { terpakai: 0 };
    const baru = { ...lama, ...isi }; if (i >= 0) vs[i] = baru; else vs.unshift(baru);
    localStorage.setItem('kgk-portal-toko-demo', JSON.stringify(S.toko)); return;
  }
  const r = await sb.rpc('admin_simpan_voucher', { p: isi }); if (r.error) throw new Error(r.error.message); S.toko = r.data;
}
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'formV') return;
  e.preventDefault();
  const f = e.target, v = (n) => (f.elements[n].value || '').trim(), angka = (n) => Number(v(n).replace(/[^0-9]/g, '') || 0) || null;
  const isi = { kode: v('kode').toUpperCase().replace(/[^A-Z0-9-]/g, ''), keterangan: v('keterangan'), jenis: v('jenis'), nilai: angka('nilai'), maks_potongan: angka('maks_potongan'), min_belanja: angka('min_belanja') || 0, mulai: v('mulai') || null, sampai: v('sampai') || null, kuota: angka('kuota'), paket: [...f.querySelectorAll('input[name=paket]:checked')].map((x) => x.value), aktif: EDIT_V ? EDIT_V.aktif : true };
  if (isi.kode.length < 3) return toast('Kode voucher minimal 3 huruf/angka.', true);
  if (!isi.nilai || (isi.jenis === 'PERSEN' && isi.nilai > 100)) return toast('Nilai potongan belum benar (persen maks. 100).', true);
  if (isi.mulai && isi.sampai && isi.sampai < isi.mulai) return toast('Tanggal berakhir sebelum tanggal mulai.', true);
  if (!EDIT_V && (S.toko.voucher || []).some((x) => x.kode === isi.kode)) return toast('Kode voucher sudah ada. Pakai tombol Ubah.', true);
  try { await simpanVoucher(isi); EDIT_V = null; $('#formVoucher').innerHTML = isiVoucher(); toast('Voucher ' + isi.kode + ' disimpan.'); } catch (er) { toast('Gagal simpan: ' + er.message, true); }
});
document.addEventListener('click', async (e) => {
  if (!e.target.closest('#formVoucher')) return;
  const b = (n) => e.target.closest(`[data-${n}]`), cari = (k) => (S.toko.voucher || []).find((v) => v.kode === k);
  let x;
  try {
    if ((x = b('v-ubah'))) { EDIT_V = { ...cari(x.dataset.vUbah) }; $('#formVoucher').innerHTML = isiVoucher(); $('#dlgVoucher').showModal(); }
    else if (b('v-baru')) { EDIT_V = null; $('#formVoucher').innerHTML = isiVoucher(); $('#dlgVoucher').showModal(); }
    else if (b('v-batal')) { EDIT_V = null; $('#formVoucher').innerHTML = isiVoucher(); }
    else if ((x = b('v-saklar'))) { const v = cari(x.dataset.vSaklar); await simpanVoucher({ ...v, aktif: !v.aktif }); $('#formVoucher').innerHTML = isiVoucher(); toast('Voucher ' + v.kode + (v.aktif ? ' dimatikan.' : ' dinyalakan.')); }
    else if ((x = b('v-hapus'))) {
      const k = x.dataset.vHapus;
      if (DEMO) { S.toko.voucher = S.toko.voucher.filter((v) => v.kode !== k); localStorage.setItem('kgk-portal-toko-demo', JSON.stringify(S.toko)); }
      else { const r = await sb.rpc('admin_hapus_voucher', { p_kode: k }); if (r.error) throw new Error(r.error.message); S.toko = r.data; }
      $('#formVoucher').innerHTML = isiVoucher(); toast(cari(k) ? 'Voucher sudah pernah dipakai, jadi dimatikan (tidak dihapus).' : 'Voucher ' + k + ' dihapus.');
    }
  } catch (er) { toast('Gagal: ' + er.message, true); }
});
// ---------------------------------------------------------------- rilis aplikasi & Halaman Pemasangan (V1.7.4)
// V1.7.49: unggah + versi aktif di atas, daftar rilis sejajar, galat jujur dengan Coba lagi, unggah 4 berkas sekaligus.
let RILIS = null, RILIS_TAB = 'daftar', UNGGAH = { status: 'kosong' }, RILIS_SEMUA = false;
const tglRilis = (d) => (d ? fmt(d, { weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit' }) + ' · ' + jamMenit(d) : '—');
const ukuranRilis = (kb) => (Number(kb || 0) >= 1024 ? (kb / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' MB' : Number(kb || 0).toLocaleString('id-ID') + ' KB');
// Rilis yang ditawarkan ke semua klinik: aturan yang sama dengan rilis_terbaru_ di database (aktif, sasaran SEMUA, diunggah terakhir).
function rilisUtama(produk = 'kgk-basic') {
  return ((RILIS && RILIS.daftar) || []).filter((r) => r.aktif && r.sasaran !== 'PILIH' && (r.produk || 'kgk-basic') === produk).sort((a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada) || b.id - a.id)[0] || null;
}
function galatRilis(er) {
  const m = (er && er.message) || String(er || ''), k = er && er.code;
  if (k === '57014' || /statement timeout/i.test(m)) return ['Database terlalu lama menjawab', 'Rilis yang sudah diunggah tetap aman, hanya daftarnya yang belum bisa dibaca. Coba lagi sebentar.'];
  if (k === 'PGRST202') return ['Fitur rilis belum terpasang di database', 'Hubungi pengembang Portal untuk memasangnya.'];
  if (/fetch|network|koneksi/i.test(m)) return ['Tidak tersambung ke internet', 'Periksa koneksi, lalu coba lagi.'];
  return ['Daftar rilis belum bisa dibaca', m];
}
function kartuUnggah() {
  const u = UNGGAH, d = (RILIS && RILIS.daftar) || [];
  if (u.status === 'jalan') {
    const pct = Math.round((u.i / u.n) * 100);
    return `<div class="isi-kartu ru-isi"><div class="ru-berkas"><span class="ru-ik putar">${ik('unggah')}</span><div><b>${esc(u.versi)}</b><small>Sedang diunggah, jangan tutup halaman ini.</small></div></div>
      <div class="ru-jalan" role="progressbar" aria-label="Unggah rilis" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
      <div class="ru-angka" aria-live="polite"><b>${pct}%</b><small>${u.i} dari ${u.n} berkas</small></div></div>`;
  }
  if (u.status === 'selesai') {
    return `<div class="isi-kartu ru-isi"><div class="ru-berkas hijau"><span class="ru-ik">${ik('centang')}</span><div><b>${esc(u.versi)} sudah terunggah</b><small>${u.n} berkas masuk. Klinik belum ditawari sebelum kamu aktifkan.</small></div></div>
      <div class="ru-tombol"><button type="button" class="btn btn-garis" data-unggah-ulang>Nanti saja</button><button type="button" class="btn btn-utama" data-rilis-aktif="${u.id}" data-nilai="1">${ik('centang')}Aktifkan sekarang</button></div></div>`;
  }
  if (u.status === 'siap' || u.status === 'gagal') {
    const lama = d.find((r) => r.versi === u.versi && (r.produk || 'kgk-basic') === u.produk), akt = rilisUtama(u.produk);
    const beda = akt ? bandingVersi(u.versi, akt.versi) : 1;
    const tanda = lama && lama.aktif ? ['merah', 'Sudah aktif', 'Versi ini sudah aktif, jadi tidak perlu diunggah lagi.'] : lama ? ['kuning', 'Pernah diunggah', 'Berkas lama versi ini akan diganti dengan yang baru.']
      : beda < 0 ? ['kuning', 'Lebih lama', `Versi yang aktif sekarang ${akt.versi}, lebih baru dari berkas ini.`] : ['hijau', 'Versi baru', akt ? `Menggantikan ${akt.versi} setelah kamu aktifkan.` : 'Siap menjadi rilis pertama.'];
    return `<form class="isi-kartu ru-isi" id="formRilis"><div class="ru-berkas"><span class="ru-ik">${ik('kotak')}</span><div><b>${esc(u.versi)}</b><small>${u.n} berkas · ${ukuranRilis(u.kb)}</small></div></div>
      <p class="ru-ket"><span class="chip ${tanda[0]}">${tanda[1]}</span>${esc(tanda[2])}</p>
      ${u.status === 'gagal' ? `<div class="ru-galat" role="alert">${ik('peringatan')}<span><b>Unggahan berhenti</b>${esc(u.pesan || '')}</span></div>` : ''}
      <label class="isian">Catatan untuk klinik (opsional)<input name="catatan" maxlength="300" placeholder="mis. Tampilan Kunjungan baru" value="${esc(u.catatan || '')}"></label>
      <div class="ru-tombol"><button type="button" class="btn btn-garis" data-unggah-ulang>Ganti berkas</button><button type="submit" class="btn btn-utama"${lama && lama.aktif ? ' disabled' : ''}>${ik('unggah')}${u.status === 'gagal' ? 'Coba lagi' : 'Unggah'}</button></div></form>`;
  }
  return `<div class="isi-kartu ru-isi"><label class="unggah-zona ru-zona"><input type="file" id="berkasRilis" accept=".json,application/json" aria-label="Pilih berkas rilis"><span class="unggah-ik">${ik('unggah')}</span><b>Pilih atau tarik berkas rilis ke sini</b><small>Namanya berakhiran -rilis.json</small></label>
    ${u.pesan ? `<div class="ru-galat" role="alert">${ik('peringatan')}<span><b>Berkas ditolak</b>${esc(u.pesan)}</span></div>` : ''}
    <ol class="ru-langkah"><li><b>1</b>Pilih berkas</li><li><b>2</b>Unggah</li><li><b>3</b>Aktifkan</li></ol></div>`;
}
function kartuAktif() {
  if (!RILIS) return `<div class="ra-isi">${'<span class="rangka"></span>'.repeat(3)}</div>`;
  if (RILIS.galat) return `<div class="kosong-besar"><span class="kb-ik kuning">${ik('peringatan')}</span><b>${esc(RILIS.galat[0])}</b><small>${esc(RILIS.galat[1])}</small><div class="baris-tombol"><button type="button" class="btn btn-utama" data-rilis-muat>Coba lagi</button></div></div>`;
  const r = rilisUtama();
  if (!r) return `<div class="kosong-besar"><span class="kb-ik">${ik('server')}</span><b>Belum ada versi aktif</b><small>Unggah rilis lalu tekan Aktifkan supaya pembeli bisa memasang aplikasi.</small></div>`;
  const ikut = S.klinik.filter((k) => k.instalasi_id && k.versi && rilisUntuk(k)), baru = ikut.filter((k) => bandingVersi(rilisUntuk(k).versi, k.versi) <= 0).length, pct = ikut.length ? Math.round((baru / ikut.length) * 100) : 0;
  return `<div class="ra-isi"><div class="ra-atas"><div><small>Dipakai pembeli sekarang</small><b class="ra-versi">${esc(r.versi)}</b></div><span class="chip hijau">${ik('centang')}Aktif</span></div>
    ${r.catatan ? `<p class="ra-catatan">${esc(r.catatan)}</p>` : ''}
    <dl class="ra-data"><div><dt>Diunggah</dt><dd>${tglRilis(r.dibuat_pada)}</dd></div><div><dt>Isi</dt><dd>${r.berkas} berkas · ${ukuranRilis(r.ukuran_kb)}</dd></div><div><dt>Dipasang</dt><dd>${r.otomatis ? 'Otomatis pukul 02.00' : 'Oleh Pemilik klinik'}</dd></div></dl>
    <button type="button" class="ra-klinik" data-tab-rilis="versi"><span><b>${baru} dari ${ikut.length} klinik</b> sudah memakai versi terbaru</span>${ik('kanan')}<i><em style="width:${pct}%"></em></i></button>
    <div class="ru-tombol"><button type="button" class="btn btn-garis" data-rilis-atur="${r.id}">${ik('atur')}Atur sasaran</button><button type="button" class="btn btn-bahaya" data-rilis-aktif="${r.id}" data-nilai="0">Matikan</button></div>${RILIS.atur === r.id ? formSasaran(r) : ''}</div>`;
}
function barisRilis(r) {
  const akt = rilisUtama(r.produk || 'kgk-basic'), utama = akt && akt.id === r.id, lama = akt && bandingVersi(akt.versi, r.versi) > 0;
  const st = r.aktif ? (utama || r.sasaran === 'PILIH' ? ['hijau', 'Aktif'] : ['abu', 'Tergantikan']) : lama ? ['abu', 'Versi lama'] : ['kuning', 'Belum aktif'];
  const tombol = r.aktif ? `<button type="button" class="btn btn-garis kecil" data-rilis-aktif="${r.id}" data-nilai="0">Matikan</button>` : `<button type="button" class="btn ${lama ? 'btn-garis' : 'btn-utama'} kecil" data-rilis-aktif="${r.id}" data-nilai="1">${lama ? 'Pakai lagi' : 'Aktifkan'}</button>`;
  return `<div class="rr-baris${st[0] === 'hijau' ? ' aktif' : st[0] === 'kuning' ? ' siap' : ''}"><span class="rilis-ik">${ik(r.aktif ? 'centang' : 'kotak')}</span>
    <div class="rr-nama"><b>${esc(r.versi)}</b><small title="${esc(r.catatan || '')}">${esc(r.catatan || 'Tanpa catatan')}</small></div>
    <div class="rr-waktu"><b>${tglRilis(r.dibuat_pada)}</b><small>${r.berkas} berkas · ${ukuranRilis(r.ukuran_kb)}</small></div>
    <button type="button" class="rr-sasaran" data-rilis-atur="${r.id}" aria-expanded="${RILIS.atur === r.id && !utama}" title="Atur sasaran"><b>${r.sasaran === 'PILIH' ? (r.klinik || []).length + ' klinik' : 'Semua klinik'}</b><small>${r.otomatis ? 'Otomatis 02.00' : 'Ditawarkan'}</small></button>
    <span class="chip ${st[0]}">${st[1]}</span>${tombol}${RILIS.atur === r.id && !utama ? formSasaran(r) : ''}</div>`;
}
function isiRilis() {
  const d = (RILIS && RILIS.daftar) || [], siap = RILIS && !RILIS.galat, p = siap ? RILIS.pengguna : null, nP = p ? Number(p.jumlah || 0) : 0, perlu = siap ? perluUpdate().length : 0;
  const kpi = siap ? tileKpi('server', d.length, 'Rilis', 'tersimpan') + tileKpi('klinik', perlu, 'Perlu update') + tileKpi('web', RILIS.url ? 'Siap' : 'Belum', 'Pemasangan') + tileKpi('orang', p ? `${nP}/${Number(p.batas || 100)}` : '—', 'Akun Google') : '';
  const kepala = hero({ judul: 'Rilis Aplikasi', sub: 'Unggah versi baru, aktifkan, lalu pantau klinik yang sudah memakainya.', kpi });
  const atas = `<div class="rr-atas">${kartu('unggah', 'Unggah rilis baru', kartuUnggah())}${kartu('denyut', 'Versi aktif', kartuAktif())}</div>`;
  if (!siap) return kepala + atas;
  const BATAS = 5, tampil = RILIS_SEMUA ? d : d.slice(0, BATAS);
  const daftar = d.length ? `<div class="rr-daftar">${tampil.map(barisRilis).join('')}</div>${d.length > BATAS ? `<button type="button" class="rr-lagi" data-rilis-semua>${RILIS_SEMUA ? 'Ringkas lagi' : `Tampilkan ${d.length - BATAS} versi sebelumnya`}${ik(RILIS_SEMUA ? 'atas' : 'bawahPanah')}</button>` : ''}` : '<div class="kosong">Belum ada rilis yang diunggah.</div>';
  const pemasang = `<form class="isi-kartu rilis-form" id="formPemasang">
      <div class="status-baris"><span class="chip ${RILIS.url ? 'hijau' : 'kuning'}">${RILIS.url ? 'Tersambung' : 'Belum diisi'}</span>${RILIS.url ? `<a class="btn btn-garis kecil" href="${esc(RILIS.url)}" target="_blank" rel="noopener">${ik('web')}Buka</a>` : ''}</div>
      <label class="isian">Alamat Halaman Pemasangan KGK<input name="url" inputmode="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(RILIS.url || '')}"></label>
      <small class="redup">Dipakai di tombol "Salin pesan untuk pembeli" dan tombol Perbarui di aplikasi klinik.</small>
      <button type="submit" class="btn btn-garis lebar">${ik('centang')}Simpan alamat</button></form>`;
  const tanda = S.klinik.filter((k) => { const r = rilisUntuk(k); return (k.instalasi_id && r && k.versi && bandingVersi(r.versi, k.versi) > 0) || kesehatan(k).some((x) => x[0] === 'merah'); }).length;
  const tabs = [
    ['daftar', 'Rilis|Rilis', d.length, atas + kartu('server', 'Semua rilis', daftar)],
    ['versi', 'Versi klinik|Klinik', tanda || '', kartu('klinik', 'Versi tiap klinik', isiVersiKlinik(), tombolIngatkanSemua(), 'versi-kartu')],
    ['pemasang', 'Halaman Pemasangan|Pemasangan', p && nP >= 70 ? '!' : '', `<div class="rilis-grid">${kartu('web', 'Halaman Pemasangan', pemasang)}${kartuBatasPemasang() || '<div></div>'}</div>`]
  ];
  if (!tabs.some(([k]) => k === RILIS_TAB)) RILIS_TAB = 'daftar';
  return kepala + `<div class="tab-pesan" role="tablist">${tabs.map(([k, l, n]) => `<button type="button" role="tab" data-tab-rilis="${k}" aria-selected="${k === RILIS_TAB}"><span class="tp-panjang">${esc(l.split('|')[0])}</span><span class="tp-pendek">${esc(l.split('|')[1])}</span>${n !== '' && n != null ? `<span class="lencana ${n === '!' ? (nP >= 90 ? 'merah' : 'kuning') : 'biru'}">${n}</span>` : ''}</button>`).join('')}</div>` +
    tabs.map(([k, , , isi]) => `<div class="panel-pesan" data-panel-rilis="${k}"${k === RILIS_TAB ? '' : ' hidden'}>${isi}</div>`).join('');
}
// V1.7.23: akun Google yang memakai Halaman Pemasangan. Selama aplikasi Google "KGK Pemasang" belum diverifikasi,
// Google membatasi 100 akun seumur aplikasi. Pemasang V1.5 mengirim sidik SHA-256 Gmail (bukan Gmail-nya).
function kartuBatasPemasang() {
  const p = RILIS.pengguna;
  if (!p) return '';
  const n = Number(p.jumlah || 0), batas = Number(p.batas || 100), pct = Math.min(100, Math.round((n / batas) * 100));
  const nada = n >= 90 ? 'merah' : n >= 70 ? 'kuning' : 'hijau';
  const pesan = n >= batas ? 'Batas tercapai. Akun Google baru tidak bisa membuka Halaman Pemasangan sampai aplikasi diverifikasi Google. Klinik yang sudah terpasang tetap berjalan.'
    : n >= 90 ? 'Hampir penuh. Segera ajukan verifikasi Google untuk aplikasi KGK Pemasang (prosesnya bisa beberapa minggu).'
    : n >= 70 ? 'Mulai ajukan verifikasi Google sekarang, supaya selesai sebelum batas 100 tercapai.'
    : 'Masih aman. Ajukan verifikasi Google sekitar 60–70 akun.';
  const isi = `<div class="isi-kartu batas-pemasang ${nada}">
      <div class="status-baris"><b class="bp-angka">${n}<small> / ${batas} akun</small></b><span class="chip ${nada}">${nada === 'hijau' ? 'Aman' : nada === 'kuning' ? 'Siapkan verifikasi' : 'Hampir penuh'}</span></div>
      <div class="bp-bar" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${batas}"><span style="width:${pct}%"></span></div>
      <small>${esc(pesan)}</small>
      <small class="redup">${Number(p.baru_30hari || 0)} akun baru dalam 30 hari${p.terakhir ? ' · terakhir dibuka: ' + relatif(p.terakhir) : ''}. Dihitung sejak Pemasang V1.5. Angka resmi ada di Google Cloud › Google Auth Platform › Audience.</small></div>`;
  return kartu('perisai', 'Batas pengguna Google', isi);
}
// V1.7.27: patroli (WA pengingat update, link pembaruan, tanda kesehatan).
// V1.7.26: sasaran rilis (semua klinik / klinik tertentu) dan mode otomatis 02.00, plus versi tiap klinik.
const bandingVersi = (a, b) => { const x = String(a || '').replace(/^V/, '').split('.').map(Number), y = String(b || '').replace(/^V/, '').split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
function formSasaran(r) {
  const pilih = new Set(r.klinik || []), daftar = S.klinik.filter((k) => (k.produk || 'kgk-basic') === (r.produk || 'kgk-basic'));
  return `<form class="sasaran-form" data-sasaran="${r.id}">
    <div class="sasaran-pilih"><label><input type="radio" name="sasaran" value="SEMUA"${r.sasaran !== 'PILIH' ? ' checked' : ''}> <b>Semua klinik</b><small>Termasuk pemasangan baru</small></label>
      <label><input type="radio" name="sasaran" value="PILIH"${r.sasaran === 'PILIH' ? ' checked' : ''}> <b>Klinik tertentu</b><small>Uji coba dulu ke beberapa klinik</small></label></div>
    <div class="sasaran-klinik"${r.sasaran === 'PILIH' ? '' : ' hidden'}>${daftar.length ? daftar.map((k) => `<label><input type="checkbox" name="klinik" value="${esc(k.id)}"${pilih.has(k.id) ? ' checked' : ''}> <span>${esc(k.nama)}<small>${esc(k.versi || 'Belum aktif')}</small></span></label>`).join('') : '<small class="redup">Belum ada klinik untuk produk ini.</small>'}</div>
    <label class="sasaran-oto"><input type="checkbox" name="otomatis"${r.otomatis ? ' checked' : ''}> <span><b>Perbarui otomatis pukul 02.00</b><small>Aplikasi klinik memperbarui sendiri malam hari. Tanpa centang, Pemilik klinik menekan Perbarui sekarang.</small></span></label>
    <div class="baris-tombol"><button type="submit" class="btn btn-utama kecil">${ik('centang')}Simpan sasaran</button><button type="button" class="btn btn-garis kecil" data-rilis-atur="${r.id}">Batal</button></div></form>`;
}
function rilisUntuk(k) {
  // Produk yang memakai aplikasi produk lain (mis. Terapis memakai rilis KGK Pro Dental) ikut rilis aplikasi itu.
  const pk = daftarProduk().find((p) => p.kode === (k.produk || 'kgk-basic')), app = (pk && pk.aplikasi) || k.produk || 'kgk-basic';
  return ((RILIS && RILIS.daftar) || []).filter((r) => r.aktif && (r.produk || 'kgk-basic') === app && (r.sasaran !== 'PILIH' || (r.klinik || []).includes(k.id)))
    .sort((a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada))[0] || null;
}
// V1.7.29: Portal segar sendiri (segarDiam).
// V1.7.28: Ingatkan tercatat (spanduk oranye di aplikasi), Ingatkan semua, Minta Akses Bantuan.
// V1.7.27: patroli versi & kesehatan aplikasi tiap klinik, tanpa membuka data pasien.
const nomorWa = (n) => { let x = String(n || '').replace(/\D/g, ''); if (x.startsWith('0')) x = '62' + x.slice(1); return /^62\d{8,13}$/.test(x) ? x : ''; };
function linkPerbarui(k) { return RILIS && RILIS.url && k.script_id ? RILIS.url + '?perbarui=' + encodeURIComponent(k.script_id) : ''; }
function pesanUpdate(k, r) {
  const link = linkPerbarui(k);
  return `Halo ${k.nama_pemilik || 'Pemilik'} (${k.nama}), ada versi baru KGK Pro Dental ${r.versi} untuk aplikasi klinik Anda (sekarang ${k.versi || 'versi lama'}).\n\n` +
    (link ? `Cara memperbarui (± 1 menit, data pasien aman):\n1. Buka link ini dengan Gmail klinik: ${link}\n2. Tekan "Perbarui sekarang", tunggu sampai selesai.\n3. Buka aplikasi seperti biasa, lalu tekan Izinkan bila Google meminta.\n\n`
      : `Cara memperbarui: buka aplikasi › foto profil › Lisensi & Bantuan KGK › Versi aplikasi › Perbarui.\n\n`) +
    `Sebaiknya dilakukan di luar jam pelayanan. Butuh bantuan? Balas pesan ini.`;
}
function kesehatan(k) {
  const m = [];
  if (!k.instalasi_id) return m;
  const hari = k.lapor_terakhir ? (Date.now() - new Date(k.lapor_terakhir)) / 864e5 : 99;
  if (hari >= 2) m.push(['merah', k.lapor_terakhir ? 'Tidak lapor ' + Math.floor(hari) + ' hari' : 'Belum pernah lapor']);
  if (k.cadangan_ok === false) m.push(['merah', 'Cadangan gagal']);
  if (k.trigger_total && k.trigger_jalan < k.trigger_total) m.push(['kuning', 'Jadwal ' + k.trigger_jalan + '/' + k.trigger_total]);
  if (k.drive_kuota_mb && k.drive_terpakai_mb / k.drive_kuota_mb >= 0.9) m.push(['kuning', 'Drive ' + Math.round(k.drive_terpakai_mb / k.drive_kuota_mb * 100) + '%']);
  if (k.galat_kode) m.push(['kuning', 'Galat ' + k.galat_kode]);
  return m;
}
function perluUpdate() { return S.klinik.filter((k) => { const r = rilisUntuk(k); return k.instalasi_id && r && k.versi && bandingVersi(r.versi, k.versi) > 0; }); }
function tombolIngatkanSemua() { const n = perluUpdate().length; return n ? `<button type="button" class="pil-garis" data-ingatkan-semua>${ik('wa')}Ingatkan semua (${n})</button>` : ''; }
async function ingatkan(ids, diam) {
  if (DEMO) { ids.forEach((id) => { const k = S.klinik.find((x) => x.id === id), r = k && rilisUntuk(k); if (k && r) Object.assign(k, { pengingat_update_pada: new Date().toISOString(), pengingat_update_versi: r.versi }); }); if (!diam) toast('Mode demo: pengingat tidak dikirim.'); return gambarRilis(); }
  try { const h = await rpc('admin_ingatkan_update', { p_klinik: ids }); ids.forEach((id) => { const k = S.klinik.find((x) => x.id === id), r = k && rilisUntuk(k); if (k && r) Object.assign(k, { pengingat_update_pada: new Date().toISOString(), pengingat_update_versi: r.versi }); }); if (!diam) toast(`${h.jumlah} klinik akan melihat spanduk oranye "Tim KGK meminta segera diperbarui" di aplikasinya.`); setTimeout(gambarRilis, 300); } catch (er) { toast(er.message, true); }
}
// V1.7.30: jendela Minta Akses Bantuan bertema (pengganti prompt() bawaan browser).
const ALASAN_BANTUAN = ['Pemeriksaan rutin Tim KGK: cek pembaruan, cadangan, dan jadwal otomatis.', 'Membantu memperbarui aplikasi ke versi terbaru.', 'Memeriksa laporan atau galat yang terlihat di Portal.'];
function dialogMintaBantuan(k) {
  return new Promise((selesai) => {
    const d = document.createElement('dialog'); d.className = 'tanya minta-dialog';
    d.innerHTML = `<form method="dialog"><div class="tanya-kepala">${ik('perisai')}<h2>Minta Akses Bantuan · ${esc(k.nama)}</h2><button type="button" class="tutup-x" data-tutup-dialog aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="minta-isi">
        <p class="minta-info">${ik('orang')}<span>Permintaan muncul di Beranda aplikasi Pemilik <b>${esc(k.nama_pemilik || k.nama)}</b>. Tim KGK baru bisa masuk setelah Pemilik menekan <b>Izinkan</b>. Semua tindakan tercatat dan bisa dicabut Pemilik.</span></p>
        <label class="minta-label" for="mintaAlasan">Alasan (dibaca Pemilik)</label>
        <div class="minta-pilih">${ALASAN_BANTUAN.map((t, i) => `<button type="button" class="chip-pilih${i ? '' : ' aktif'}" data-alasan="${esc(t)}">${esc(['Pemeriksaan rutin', 'Bantu pembaruan', 'Cek laporan/galat'][i])}</button>`).join('')}</div>
        <textarea id="mintaAlasan" rows="3" maxlength="300" required>${esc(ALASAN_BANTUAN[0])}</textarea>
        <label class="minta-label">Lama akses</label>
        <div class="minta-pilih" role="radiogroup">${[2, 6, 12, 24, 48, 72].map((j) => `<button type="button" class="chip-pilih${j === 24 ? ' aktif' : ''}" role="radio" aria-checked="${j === 24}" data-jam="${j}">${j} jam</button>`).join('')}</div>
        <p class="minta-kecil">Maksimal 3 permintaan per klinik per hari. Butuh aplikasi versi 1.6.711.154 ke atas.</p>
      </div>
      <div class="baris-tombol"><button class="btn btn-garis" value="batal">Batal</button><button class="btn btn-utama" value="ya">${ik('perisai')}Kirim permintaan</button></div></form>`;
    document.body.appendChild(d);
    let jam = 24; const ta = d.querySelector('#mintaAlasan');
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-tutup-dialog]')) return d.close('batal');
      const al = e.target.closest('[data-alasan]'); if (al) { ta.value = al.dataset.alasan; d.querySelectorAll('[data-alasan]').forEach((x) => x.classList.toggle('aktif', x === al)); ta.focus(); }
      const jb = e.target.closest('[data-jam]'); if (jb) { jam = Number(jb.dataset.jam); d.querySelectorAll('[data-jam]').forEach((x) => { const on = x === jb; x.classList.toggle('aktif', on); x.setAttribute('aria-checked', String(on)); }); }
    });
    ta.addEventListener('input', () => d.querySelectorAll('[data-alasan]').forEach((x) => x.classList.toggle('aktif', x.dataset.alasan === ta.value)));
    d.addEventListener('close', () => { const ok = d.returnValue === 'ya' && ta.value.trim(); selesai(ok ? { alasan: ta.value.trim(), jam } : null); d.remove(); });
    d.showModal(); ta.focus();
  });
}
async function mintaBantuan(id) {
  const k = S.klinik.find((x) => x.id === id); if (!k) return;
  const isi = await dialogMintaBantuan(k); if (!isi) return;
  const { alasan, jam } = isi;
  const segar = () => { if (location.hash.startsWith('#klinik')) router(); else gambarRilis(); };
  if (DEMO) { k.minta_bantuan_pada = new Date().toISOString(); segar(); return toast('Mode demo: permintaan tidak dikirim.'); }
  try { await rpc('admin_minta_bantuan', { p_klinik: id, p_alasan: alasan, p_jam: jam }); k.minta_bantuan_pada = new Date().toISOString(); toast(`Permintaan terkirim. Pemilik ${k.nama} melihatnya di Beranda aplikasi dan memilih Izinkan atau Tolak.`); segar(); } catch (er) { toast(er.message, true); }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ingatkan]'); if (a) { ingatkan([a.dataset.ingatkan], true); return; }
  const s = e.target.closest('[data-ingatkan-semua]'); if (s) { const ids = perluUpdate().map((k) => k.id); if (ids.length && confirm(`Tandai ${ids.length} klinik "diminta segera update"? Pemilik melihat spanduk oranye di aplikasinya. Pesan WA tetap dikirim satu per satu lewat tombol Ingatkan.`)) ingatkan(ids, false); return; }
  const m = e.target.closest('[data-minta-bantuan]'); if (m) mintaBantuan(m.dataset.mintaBantuan);
});
function isiVersiKlinik() {
  const baris = S.klinik.map((k) => {
    const r = rilisUntuk(k), v = k.versi || '';
    const st = !k.instalasi_id ? ['abu', 'Belum aktif'] : !r ? ['abu', 'Tidak ada rilis'] : !v ? ['kuning', 'Belum lapor'] : bandingVersi(r.versi, v) > 0 ? ['kuning', 'Perlu update'] : ['hijau', 'Terbaru'];
    return { k, r, v, st, sehat: kesehatan(k) };
  });
  const perlu = baris.filter((b) => b.st[1] === 'Perlu update').length, sakit = baris.filter((b) => b.sehat.some((x) => x[0] === 'merah')).length;
  if (!baris.length) return '<div class="kosong">Belum ada klinik.</div>';
  const aksi = ({ k, r, st }) => {
    const aktif = S.bantuan.some((x) => x.klinik_id === k.id);
    const masuk = aktif ? `<a class="btn btn-garis kecil" href="#bantuan">${ik('perisai')}Masuk</a>` : k.instalasi_id && pemilik() ? `<button type="button" class="btn btn-garis kecil" data-minta-bantuan="${esc(k.id)}">${ik('perisai')}${k.minta_bantuan_pada ? 'Menunggu izin' : 'Minta akses'}</button>` : '';
    if (st[1] !== 'Perlu update') return masuk ? `<span class="baris-tombol aksi-versi">${masuk}</span>` : '';
    const wa = nomorWa(k.whatsapp), link = linkPerbarui(k), teks = pesanUpdate(k, r);
    return `<span class="baris-tombol aksi-versi">${wa ? `<a class="btn btn-utama kecil" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(teks)}" data-ingatkan="${esc(k.id)}">${ik('wa')}Ingatkan</a>` : `<button type="button" class="btn btn-utama kecil" data-salin="${esc(teks)}" data-ingatkan="${esc(k.id)}">${ik('salin')}Salin pesan</button>`}${link ? `<button type="button" class="btn btn-garis kecil" data-salin="${esc(link)}">${ik('salin')}Link</button>` : ''}${masuk}</span>`;
  };
  return `<div class="isi-kartu"><small class="redup">${perlu ? perlu + ' klinik belum memakai versi untuknya. Tekan <b>Ingatkan</b> untuk mengirim WA berisi link pembaruan ke Pemilik.' : 'Semua klinik aktif sudah memakai versi untuknya.'}${sakit ? ' ' + sakit + ' klinik perlu dicek (tanda merah).' : ''} Data dari laporan harian aplikasi (07.00), tanpa data pasien. Untuk masuk ke aplikasi, tekan <b>Minta akses</b>: Pemilik memilih Izinkan atau Tolak di aplikasinya.</small></div>
    <div class="gulir"><table><thead><tr><th class="kiri">Klinik</th><th>Terpasang</th><th>Versi untuknya</th><th>Lapor terakhir</th><th>Status</th><th class="aksi-lebar">Aksi</th></tr></thead><tbody>${baris.map((b) => { const { k, r, v, st, sehat } = b; return `<tr class="klik" data-ke="#klinik/${esc(k.id)}"><td class="kiri"><b>${esc(k.nama)}</b><small>${esc(k.kota || '—')} · terpasang ${esc(v || '—')}</small>${sehat.length ? `<span class="chip-sehat">${sehat.map((x) => `<span class="chip ${x[0]}">${esc(x[1])}</span>`).join('')}</span>` : ''}</td><td>${esc(v || '—')}</td><td>${r ? esc(r.versi) + (r.otomatis ? ' <small>(otomatis)</small>' : '') : '—'}</td><td>${k.lapor_terakhir ? relatif(k.lapor_terakhir) : '—'}</td><td><span class="chip ${st[0]}">${st[1]}</span>${st[1] === 'Perlu update' && k.pengingat_update_pada && r && k.pengingat_update_versi === r.versi ? `<small>diingatkan ${relatif(k.pengingat_update_pada)}</small>` : ''}${aksi(b) ? `<span class="aksi-hp">${aksi(b)}</span>` : ''}</td><td class="aksi-lebar">${aksi(b)}</td></tr>`; }).join('')}</tbody></table></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rilis-atur]'); if (!b) return;
  const id = Number(b.dataset.rilisAtur); RILIS.atur = RILIS.atur === id ? null : id; gambarRilis();
});
document.addEventListener('change', (e) => {
  const f = e.target.closest('.sasaran-form'); if (!f || e.target.name !== 'sasaran') return;
  f.querySelector('.sasaran-klinik').hidden = e.target.value !== 'PILIH';
});
document.addEventListener('submit', async (e) => {
  const f = e.target; if (!f.matches('.sasaran-form')) return;
  e.preventDefault();
  const id = Number(f.dataset.sasaran), sasaran = f.elements.sasaran.value, klinik = [...f.querySelectorAll('input[name=klinik]:checked')].map((x) => x.value), oto = f.elements.otomatis.checked;
  if (sasaran === 'PILIH' && !klinik.length) return toast('Pilih minimal satu klinik.', true);
  if (DEMO) { const r = RILIS.daftar.find((x) => x.id === id); Object.assign(r, { sasaran, klinik: sasaran === 'PILIH' ? klinik : [], otomatis: oto }); RILIS.atur = null; gambarRilis(); return toast('Mode demo: sasaran tidak disimpan.'); }
  try { RILIS.daftar = await rpc('admin_rilis_sasaran', { p_rilis: id, p_sasaran: sasaran, p_klinik: sasaran === 'PILIH' ? klinik : [], p_otomatis: oto }); RILIS.atur = null; gambarRilis(); toast('Sasaran rilis disimpan.'); } catch (er) { toast(er.message, true); }
});
function halRilis() {
  if (!pemilik()) return '<div class="kosong">Menu ini khusus Pemilik portal.</div>';
  muatRilis();
  return `<div id="isiRilis">${isiRilis()}</div>`;
}
document.addEventListener('change', async (e) => {
  if (!e.target.matches('#berkasRilis')) return;
  const f = e.target.files[0]; if (!f) return;
  const tolak = (pesan) => { UNGGAH = { status: 'kosong', pesan }; gambarRilis(); };
  let j;
  try { j = JSON.parse(await f.text()); } catch { return tolak(`"${f.name}" bukan berkas rilis. Pilih berkas yang namanya berakhiran -rilis.json.`); }
  const files = j && Array.isArray(j.files) ? j.files : [];
  if (!/^V[0-9]+(\.[0-9]+){1,4}$/.test((j && j.versi) || '') || !files.length || !files.some((x) => x.name === 'appsscript' && x.type === 'JSON')) return tolak(`"${f.name}" tidak lengkap. Unduh ulang berkas rilisnya, lalu pilih lagi.`);
  UNGGAH = { status: 'siap', files, versi: j.versi, produk: j.produk || 'kgk-basic', n: files.length, kb: Math.round(f.size / 1024), catatan: j.catatan || '' };
  gambarRilis();
});
document.addEventListener('input', (e) => { if (e.target.matches('#formRilis [name=catatan]')) UNGGAH.catatan = e.target.value; });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-unggah-ulang]')) { UNGGAH = { status: 'kosong' }; return gambarRilis(); }
  if (e.target.closest('[data-rilis-semua]')) { RILIS_SEMUA = !RILIS_SEMUA; return gambarRilis(); }
  if (e.target.closest('[data-rilis-muat]')) { RILIS = null; gambarRilis(); muatRilis(); }
});
window.addEventListener('beforeunload', (e) => { if (UNGGAH.status === 'jalan') e.preventDefault(); });
const gambarRilis = () => { const el = $('#isiRilis'); if (el) el.innerHTML = isiRilis(); };
function gambarUnggah() { // hanya angka kemajuan, supaya bilahnya bergerak halus
  const b = $('.ru-jalan'); if (!b || UNGGAH.status !== 'jalan') return;
  const pct = Math.round((UNGGAH.i / UNGGAH.n) * 100);
  b.setAttribute('aria-valuenow', pct); b.firstElementChild.style.width = pct + '%'; $('.ru-angka').innerHTML = `<b>${pct}%</b><small>${UNGGAH.i} dari ${UNGGAH.n} berkas</small>`;
}
function rilisDemo() {
  const r = (id, versi, catatan, jam, x = {}) => ({ id, produk: 'kgk-basic', versi, catatan, aktif: false, dibuat_pada: new Date(Date.now() - jam * 36e5).toISOString(), berkas: 92, ukuran_kb: 5120 + id * 12, sasaran: 'SEMUA', klinik: [], otomatis: false, ...x });
  return { daftar: [r(9, 'V1.6.711.157', 'Alamat pendek klinik', 4, { aktif: true }), r(8, 'V1.6.711.155', 'Uji coba spanduk versi baru', 28, { sasaran: 'PILIH', klinik: S.klinik.slice(0, 1).map((k) => k.id) }), r(7, 'V1.6.711.154', 'Minta akses bantuan dari Beranda', 30), r(6, 'V1.6.711.152', 'Pembaruan dari dalam aplikasi', 80), r(5, 'V1.6.711.150', 'Alamat pendek klinik', 96), r(4, 'V1.6.711.149', 'Pengingat cicilan pindah ke menu akun', 110), r(3, 'V1.6.711.148', '', 170)], url: 'https://script.google.com/macros/s/CONTOH-PEMASANG/exec', pengguna: { jumlah: 12, batas: 100, baru_30hari: 12, terakhir: new Date().toISOString() } };
}
async function muatRilis() {
  if (DEMO) { RILIS = RILIS && RILIS.daftar ? RILIS : rilisDemo(); return setTimeout(gambarRilis); }
  try {
    const [a, b, c] = await Promise.all([sb.rpc('admin_rilis'), sb.rpc('rilis_info', { p_produk: 'kgk-basic' }), sb.rpc('admin_pengguna_pemasang')]);
    const jumlah = (RILIS && RILIS.jumlah) || {};
    RILIS = a.error ? { galat: galatRilis(a.error) } : { daftar: a.data || [], url: (b.data && b.data.pemasang_url) || '', jumlah, pengguna: c.error ? null : c.data };
  } catch (er) { RILIS = { galat: galatRilis(er) }; }
  gambarRilis();
}
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'formAlamat') return;
  e.preventDefault();
  const f = e.target, id = f.dataset.klinik, v = f.elements.slug.value.trim().toLowerCase();
  if (v && !/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(v)) return toast('Alamat pendek 3–40 huruf kecil, angka atau tanda minus, tidak diawali/diakhiri minus.', true);
  if (DEMO) return toast('Mode demo: alamat tidak disimpan.');
  try {
    const r = await rpc('admin_alamat_pendek', { p_klinik: id, p_slug: v });
    const k = S.klinik.find((x) => x.id === id); if (k) k.alamat_pendek = r.alamat_pendek || null;
    toast(r.alamat_pendek ? 'Alamat aktif: kgkproduction.my.id/' + r.alamat_pendek : 'Alamat pendek dihapus.');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } catch (er) { toast(er.message, true); }
});
document.addEventListener('submit', async (e) => {
  const f = e.target;
  if (f.id === 'formPemasang') {
    e.preventDefault();
    const url = f.elements.url.value.trim();
    if (url && !/^https:\/\/script\.google\.com\/[A-Za-z0-9/_.-]{10,200}$/.test(url)) return toast('Alamat harus diawali https://script.google.com/', true);
    try { const r = await rpc('admin_pemasang_url', { p_url: url }); RILIS.url = r.url || ''; PEMASANG_URL = RILIS.url; gambarRilis(); toast('Alamat Halaman Pemasangan disimpan.'); } catch (er) { toast(er.message, true); }
    return;
  }
  if (f.id !== 'formRilis') return;
  e.preventDefault();
  if (!UNGGAH.files || UNGGAH.status === 'jalan') return;
  const u = Object.assign(UNGGAH, { status: 'jalan', i: 0, pesan: '', catatan: f.elements.catatan.value });
  gambarRilis();
  try {
    const id = DEMO ? 99 : await rpc('admin_rilis_mulai', { p_produk: u.produk, p_versi: u.versi, p_catatan: u.catatan });
    const antre = u.files.slice();
    const kirim = async (x) => {
      if (DEMO) return new Promise((ok) => setTimeout(ok, 30));
      for (let coba = 1; ; coba++) {
        try { return await rpc('admin_rilis_berkas', { p_rilis: id, p_nama: x.name, p_jenis: x.type, p_isi: x.source }); }
        catch (er) { if (coba === 3 || !antre) throw new Error(`${x.name}: ${er.message}`); await new Promise((ok) => setTimeout(ok, 800 * coba)); }
      }
    };
    let berhenti = false;
    const pekerja = async () => { while (antre.length && !berhenti) { const x = antre.shift(); try { await kirim(x); } catch (er) { berhenti = true; throw er; } u.i++; gambarUnggah(); } };
    await Promise.all([1, 2, 3, 4].map(pekerja));
    Object.assign(u, { status: 'selesai', id, files: null });
    if (RILIS) RILIS.jumlah = { ...(RILIS.jumlah || {}), [id]: u.n };
    if (DEMO) RILIS.daftar = [{ id, produk: u.produk, versi: u.versi, catatan: u.catatan, aktif: false, dibuat_pada: new Date().toISOString(), berkas: u.n, ukuran_kb: u.kb, sasaran: 'SEMUA', klinik: [], otomatis: false }, ...RILIS.daftar.filter((r) => r.id !== id)];
    await muatRilis();
  } catch (er) { Object.assign(u, { status: 'gagal', pesan: er.message }); gambarRilis(); }
});
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab-rilis]'); if (!t) return;
  RILIS_TAB = t.dataset.tabRilis; if (t.getAttribute('role') !== 'tab') window.scrollTo(0, 0);
  document.querySelectorAll('[data-tab-rilis]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tabRilis === RILIS_TAB)));
  document.querySelectorAll('[data-panel-rilis]').forEach((x) => (x.hidden = x.dataset.panelRilis !== RILIS_TAB));
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-rilis-aktif]'); if (!b) return;
  const id = Number(b.dataset.rilisAktif), nyala = b.dataset.nilai === '1';
  const r = ((RILIS && RILIS.daftar) || []).find((x) => x.id === id) || {}, v = r.versi || UNGGAH.versi || '';
  // Hanya satu rilis "Semua klinik" yang aktif per produk: yang lain ikut dimatikan setelah yang dipilih menyala.
  const lain = nyala && r.sasaran !== 'PILIH' ? (RILIS.daftar || []).filter((x) => x.id !== id && x.aktif && x.sasaran !== 'PILIH' && (x.produk || 'kgk-basic') === (r.produk || 'kgk-basic')) : [];
  const mundur = lain.some((x) => bandingVersi(x.versi, v) > 0);
  if (!(await tanya(nyala ? { judul: (mundur ? 'Pakai lagi ' : 'Aktifkan ') + v + '?', teks: (r.sasaran === 'PILIH' ? 'Hanya klinik terpilih yang ditawari versi ini.' : 'Pemasangan baru dan tombol Perbarui di semua klinik akan memakai versi ini.') + (lain.length ? ` ${lain.map((x) => x.versi).join(', ')} otomatis dimatikan.` : '') + (mundur ? ' Klinik yang sudah memakai versi lebih baru tidak ditawari turun versi.' : ''), ya: mundur ? 'Pakai lagi' : 'Aktifkan', ikon: 'centang' } : { judul: 'Matikan rilis ' + v + '?', teks: 'Klinik tidak akan ditawari versi ini lagi. Aplikasi yang sudah terpasang tetap berjalan.', ya: 'Matikan', bahaya: true }))) return;
  if (DEMO) { r.aktif = nyala; lain.forEach((x) => (x.aktif = false)); UNGGAH = { status: 'kosong' }; gambarRilis(); return toast('Mode demo: aksi tidak disimpan.'); }
  b.disabled = true;
  try {
    const jml = (RILIS.jumlah || {})[id];
    RILIS.daftar = await rpc('admin_rilis_aktif', { p_rilis: id, p_aktif: nyala, p_jumlah: jml == null ? null : jml });
    if (nyala && UNGGAH.id === id) UNGGAH = { status: 'kosong' };
    for (const x of lain) RILIS.daftar = await rpc('admin_rilis_aktif', { p_rilis: x.id, p_aktif: false, p_jumlah: null });
    toast(nyala ? v + ' sekarang aktif.' : v + ' dimatikan.');
  } catch (er) { toast(galatRilis(er)[0] + (galatRilis(er)[1] ? ': ' + galatRilis(er)[1] : ''), true); }
  gambarRilis();
});
// ---------------------------------------------------------------- produk (banyak aplikasi)
const IKON_PRODUK = { gigi: 'Gigi', stetoskop: 'Stetoskop', bayi: 'Ibu & bayi', medis: 'Palang medis', otak: 'Psikologi', mata: 'Mata', jantung: 'Jantung', obat: 'Apotek & obat', lab: 'Laboratorium', gizi: 'Gizi', tulang: 'Fisioterapi', sikat: 'Terapis gigi', aplikasi: 'Aplikasi' };
const SVG_PRODUK = {
  gigi: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 2 .8 3.4 1.4 5 .6 1.8.8 4 1.4 6.2.4 1.6 1 2.3 1.7 2.3 1.2 0 1.3-2.2 1.8-4 .4-1.4.9-2.2 2.7-2.2s2.3.8 2.7 2.2c.5 1.8.6 4 1.8 4 .7 0 1.3-.7 1.7-2.3.6-2.2.8-4.4 1.4-6.2.6-1.6 1.4-3 1.4-5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z"/>',
  stetoskop: '<path d="M5 3v6a5 5 0 0 0 10 0V3"/><path d="M10 14v2a5 5 0 0 0 10 0v-3"/><circle cx="20" cy="11" r="2"/>',
  bayi: '<circle cx="12" cy="7" r="4"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M10.5 7h.01M13.5 7h.01"/>',
  medis: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  otak: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1ZM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  aplikasi: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  mata: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  jantung: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/><path d="M3.5 12h4l2-3 3 6 2-3h6"/>',
  obat: '<rect x="1.5" y="8.5" width="21" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
  lab: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>',
  gizi: '<path d="M12 7c-1-2-3-3-5-2.5C4 5.5 3 9 4 12.5 5 16.5 8 21 10.5 21c.8 0 1-.5 1.5-.5s.7.5 1.5.5c2.5 0 5.5-4.5 6.5-8.5 1-3.5 0-7-3-8C15 4 13 5 12 7Z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  tulang: '<path d="M17 10c.7.7 2.1.6 2.8-.1a2 2 0 0 0-1.4-3.4 2 2 0 0 0-3.4-1.4c-.7.7-.8 2.1-.1 2.8l-6.8 6.8c-.7-.7-2.1-.6-2.8.1a2 2 0 0 0 1.4 3.4 2 2 0 0 0 3.4 1.4c.7-.7.8-2.1.1-2.8Z"/>',
  sikat: '<path d="M5.5 7.5c-1.75 0-2.8 1.4-2.8 3.15 0 1.4 .56 2.38 .98 3.5 .42 1.26 .56 2.8 .98 4.34 .28 1.12 .7 1.61 1.19 1.61 .84 0 .91-1.54 1.26-2.8 .28-.98 .63-1.54 1.89-1.54s1.61 .56 1.89 1.54c.35 1.26 .42 2.8 1.26 2.8 .49 0 .91-.49 1.19-1.61 .42-1.54 .56-3.08 .98-4.34 .42-1.12 .98-2.1 .98-3.5C15.3 8.9 14.25 7.5 12.5 7.5c-1.4 0-2.1 .7-3.5 .7S6.9 7.5 5.5 7.5Z"/><path d="M20 11v10.5"/><rect x="18.5" y="2" width="3" height="9" rx="1.5"/><path d="M15.5 4h3M15.5 6.5h3M15.5 9h3"/>',
};
const ikProduk = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG_PRODUK[n] || SVG_PRODUK.aplikasi}</svg>`;
const STATUS_PRODUK = { TERSEDIA: ['hijau', 'Dijual'], SEGERA: ['kuning', 'Segera hadir'], SEMBUNYI: ['abu', 'Disembunyikan'] };
let EDIT_P = null, PAKET_BARU = null, PRODUK_SARING = 'SEMUA', TAB_P = 'info', MINAT_SARING = { produk: '', status: 'BELUM' };
// V1.7.36: Produk ditata ulang: kartu produk berwarna, jendela ubah produk bertab (galeri ikon, palet warna, pratinjau), paket sebagai kartu.
const WARNA_PRODUK = ['#0f766e', '#0e7490', '#1d4ed8', '#4f46e5', '#7c3aed', '#be185d', '#dc2626', '#ea580c', '#ca8a04', '#15803d', '#334155'];
const urlWebProduk = (p) => 'https://kgkproduction.my.id/' + (p.halaman ? p.halaman : 'produk.html?p=' + encodeURIComponent(p.kode));
const paketProduk = (kode) => (S.toko.paket || []).filter((x) => (x.produk || 'kgk-basic') === kode);
function cekProduk(p) {
  const pk = paketProduk(p.kode);
  return [['Paket aktif', pk.some((x) => x.aktif)], ['Tagline', !!(p.tagline || '').trim()], ['Deskripsi', (p.deskripsi || '').trim().length >= 40], ['Minimal 3 fitur', (p.fitur || []).length >= 3]];
}
function halProduk() {
  if (!pemilik()) return '<div class="kosong">Menu ini khusus Pemilik portal.</div>';
  if (!S.toko) return '<div class="kosong">Data produk belum bisa dimuat. Muat ulang halaman.</div>';
  const pr = daftarProduk(), mi = S.toko.minat || [];
  const kpi = tileKpi('kotak', pr.length, 'Produk') + tileKpi('centang', pr.filter((p) => p.status === 'TERSEDIA').length, 'Dijual') + tileKpi('jam', pr.filter((p) => p.status === 'SEGERA').length, 'Segera hadir') + tileKpi('orang', mi.filter((m) => !m.dihubungi_pada).length, 'Minat', 'belum dihubungi');
  return hero({ judul: 'Produk & Aplikasi', sub: 'Semua aplikasi yang kamu jual di satu website. Produk baru mulai dari Disembunyikan atau Segera hadir. Harga tampil setelah statusnya Dijual dan toko dibuka.', tombol: `<button type="button" class="btn btn-putih" data-p-baru>${ik('plus')}<span>Tambah produk</span></button><a class="btn btn-kaca" href="https://kgkproduction.my.id/produk.html${DEMO ? '?demo' : ''}" target="_blank" rel="noopener">${ik('web')}<span>Lihat katalog</span></a>`, kpi }) +
    `<div id="isiProduk">${isiProduk()}</div>`;
}
function kartuPaketItem(x) {
  const per = x.bulan ? (x.bulan === 1 ? '/bulan' : `/${x.bulan} bulan`) : '';
  return `<div class="pk-item${x.aktif ? '' : ' mati'}">
    <div class="pk-atas"><span class="chip ${x.bulan ? 'biru' : 'ungu'} kecil-chip">${x.bulan ? 'Langganan' : 'Sekali bayar'}</span>${x.label_promo ? `<span class="pk-promo">${esc(x.label_promo)}</span>` : ''}</div>
    <b class="pk-nama">${esc(x.nama)}</b>
    <div class="pk-harga">${x.harga_coret > x.harga_rp ? `<s>${rp(x.harga_coret)}</s>` : ''}<b>${rp(x.harga_rp)}</b><small>${per}</small></div>
    ${x.keterangan ? `<p>${esc(x.keterangan)}</p>` : ''}
    <div class="pk-aksi"><label class="saklar kecil" title="${x.aktif ? 'Sedang dijual' : 'Tidak dijual'}"><input type="checkbox" data-pk-aktif="${esc(x.kode)}"${x.aktif ? ' checked' : ''}><span></span>${x.aktif ? 'Dijual' : 'Mati'}</label>
      <span class="pk-tombol"><button type="button" class="ikon-kecil" data-pk-ubah="${esc(x.kode)}" aria-label="Ubah paket" title="Ubah paket">${ik('catatan')}</button><button type="button" class="ikon-kecil bahaya" data-pk-hapus="${esc(x.kode)}" aria-label="Hapus paket" title="Hapus paket">${ik('silang')}</button></span></div></div>`;
}
function kartuProduk(p, i, semua) {
  const pk = paketProduk(p.kode), st = STATUS_PRODUK[p.status] || STATUS_PRODUK.SEMBUNYI, cek = cekProduk(p), n = cek.filter((c) => c[1]).length;
  const aktif = pk.filter((x) => x.aktif), mulai = aktif.length ? Math.min(...aktif.map((x) => x.harga_rp)) : null;
  return `<section class="kartu produk-v2" style="--wp:${esc(p.warna || '#0f766e')}">
    <div class="pv2-kepala">
      <span class="pv2-ikon">${ikProduk(p.ikon)}</span>
      <div class="pv2-judul"><small>${esc(p.untuk || 'Belum diisi untuk siapa')}</small><b>${esc(p.nama)}</b>${p.tagline ? `<p>${esc(p.tagline)}</p>` : ''}</div>
      <div class="pv2-kanan"><span class="chip ${st[0]}">${st[1]}</span>${mulai != null ? `<span class="pv2-mulai"><small>mulai</small>${rp(mulai)}</span>` : ''}</div>
    </div>
    <div class="pv2-status" role="group" aria-label="Status ${esc(p.nama)}">${Object.entries(STATUS_PRODUK).map(([k, v]) => `<button type="button" class="${p.status === k ? 'aktif ' + v[0] : ''}" data-p-status="${esc(p.kode)}" data-nilai="${k}">${v[1]}</button>`).join('')}</div>
    <div class="pv2-angka"><span>${ik('klinik')}<b>${p.jumlah_klinik || 0}</b> klinik</span><span>${ik('pesanan')}<b>${p.jumlah_pesanan || 0}</b> pesanan</span><span>${ik('orang')}<b>${p.jumlah_minat || 0}</b> minat</span>${(p.ekstra || {}).coba_hari ? `<span>${ik('jam')}<b>${p.ekstra.coba_hari}</b> hari coba</span>` : ''}${p.aplikasi && p.aplikasi !== p.kode ? `<span title="Kode aktivasi, pemasangan dan pembaruan memakai aplikasi ${esc(namaProduk(p.aplikasi))}">${ik('server')}Aplikasi ${esc(namaProduk(p.aplikasi))}</span>` : ''}
      <span class="pv2-siap${n === cek.length ? ' penuh' : ''}" title="${esc(cek.map((c) => (c[1] ? '✓ ' : '✗ ') + c[0]).join('\n'))}">${ik(n === cek.length ? 'centang' : 'peringatan')}Kesiapan ${n}/${cek.length}</span></div>
    ${n < cek.length ? `<div class="pv2-kurang">${cek.filter((c) => !c[1]).map((c) => `<span>${ik('plus')}${c[0]}</span>`).join('')}</div>` : ''}
    ${grafikProduk(p)}
    <div class="pv2-paket-judul"><b>Paket &amp; harga</b><small>${pk.length} paket · ${aktif.length} dijual</small></div>
    <div class="pk-grid">${pk.map(kartuPaketItem).join('')}<button type="button" class="pk-tambah" data-pk-baru="${esc(p.kode)}">${ik('plus')}<span>Tambah paket</span></button></div>
    <div class="pv2-kaki">
      <span class="pv2-urut"><button type="button" class="ikon-kecil" data-p-geser="${esc(p.kode)}:-1" aria-label="Geser ke kiri" title="Tampil lebih dulu"${i === 0 ? ' disabled' : ''}>${ik('kiri')}</button><button type="button" class="ikon-kecil" data-p-geser="${esc(p.kode)}:1" aria-label="Geser ke kanan" title="Tampil belakangan"${i === semua.length - 1 ? ' disabled' : ''}>${ik('kanan')}</button></span>
      ${p.status !== 'SEMBUNYI' ? `<a class="btn btn-garis kecil" href="${esc(urlWebProduk(p))}${DEMO ? (urlWebProduk(p).includes('?') ? '&demo' : '?demo') : ''}" target="_blank" rel="noopener">${ik('web')}Lihat di website</a>` : ''}
      ${p.demo ? `<a class="btn btn-garis kecil" href="https://kgkproduction.my.id/${esc(p.demo)}" target="_blank" rel="noopener">${ik('mata')}Demo</a>` : ''}
      <button type="button" class="btn btn-utama kecil" data-p-ubah="${esc(p.kode)}">${ik('atur')}Ubah produk</button></div>
  </section>`;
}
function formPaket(e) {
  return `<dialog class="tanya dlg-lebar" id="dlgPaket"><form id="formPaket"><div class="tanya-kepala">${ik('pesanan')}<h2>${e.kode ? 'Ubah paket' : 'Paket baru'} · ${esc(namaProduk(e.produk))}</h2><button type="button" class="tutup-x" data-pk-batal aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="dlg-isi">
    <div class="pilih-jenis" role="radiogroup" aria-label="Jenis paket"><label><input type="radio" name="jenis" value="SEKALI"${!e.bulan ? ' checked' : ''}><span>${ik('kunci')}<b>Sekali bayar</b><small>Lisensi permanen</small></span></label><label><input type="radio" name="jenis" value="LANGGANAN"${e.bulan ? ' checked' : ''}><span>${ik('kalender')}<b>Langganan</b><small>Bayar per periode</small></span></label></div>
    <div class="grid-2 rata">
      <label class="isian">Nama paket<input name="nama" required maxlength="80" placeholder="mis. Premium tahunan" value="${esc(e.nama || '')}"></label>
      <label class="isian">Harga jual (Rp)<input name="harga_rp" required inputmode="numeric" placeholder="mis. 299000" value="${esc(e.harga_rp ?? '')}"></label>
      <label class="isian isian-bulan">Masa langganan<select name="bulan">${[...new Set([1, 3, 6, 12, 24, Number(e.bulan) || 12])].sort((x, y) => x - y).map((b) => `<option value="${b}"${Number(e.bulan || 12) === b ? ' selected' : ''}>${b} bulan</option>`).join('')}</select></label>
      <label class="isian">Harga coret (opsional)<input name="harga_coret" inputmode="numeric" placeholder="Harga sebelum diskon" value="${esc(e.harga_coret || '')}"></label>
      <label class="isian">Label promo (opsional)<input name="label_promo" maxlength="40" placeholder="mis. Paling laris" value="${esc(e.label_promo || '')}"></label>
    </div>
    <label class="isian" style="margin-top:10px">Keterangan singkat<input name="keterangan" maxlength="400" placeholder="Apa saja yang didapat pembeli" value="${esc(e.keterangan || '')}"></label>
    <label class="saklar" style="margin-top:12px"><input type="checkbox" name="aktif"${e.aktif !== false ? ' checked' : ''}><span></span>Dijual di website</label></div>
    <div class="baris-tombol"><button type="button" class="btn btn-garis" data-pk-batal>Batal</button><button type="submit" class="btn btn-utama">${ik('centang')}Simpan paket</button></div></form></dialog>`;
}
function pratinjauProduk(e) {
  const st = STATUS_PRODUK[e.status] || STATUS_PRODUK.SEMBUNYI;
  return `<div class="pp-kartu" style="--wp:${esc(e.warna || '#0f766e')}"><div class="pp-atas"><span class="pp-ikon">${ikProduk(e.ikon)}</span><span class="chip ${st[0]} kecil-chip">${st[1]}</span></div><small>${esc(e.untuk || 'Untuk siapa')}</small><b>${esc(e.nama || 'Nama produk')}</b><p>${esc(e.tagline || 'Kalimat singkat produk tampil di sini.')}</p>${(e.fitur || []).length ? `<ul>${e.fitur.slice(0, 4).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}<span class="pp-tombol">Lihat produk</span></div>`;
}
function formProduk(e) {
  const baru = !e.kode, tab = (k) => (TAB_P === k ? '' : ' hidden');
  const tabs = [['info', 'Info dasar', 'catatan'], ['tampilan', 'Tampilan', 'palet'], ['isi', 'Isi', 'bintang'], ['galeri', 'Galeri', 'gambar'], ['banding', 'Perbandingan', 'grafik'], ['coba', 'Coba & upgrade', 'jam'], ['halaman', 'Halaman', 'web']];
  return `<dialog class="tanya dlg-produk" id="dlgProduk"><form id="formProduk" novalidate><div class="tanya-kepala">${ik('kotak')}<h2>${baru ? 'Produk baru' : 'Ubah ' + esc(e.nama)}</h2><button type="button" class="tutup-x" data-p-batal aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="dp-badan${TAB_P === 'galeri' || TAB_P === 'banding' ? ' lebar' : ''}"><div class="dp-kiri">
    <div class="tab-p" role="tablist">${tabs.map(([k, l, i]) => `<button type="button" role="tab" aria-selected="${TAB_P === k}" data-tab-p="${k}">${ik(i)}<span>${l}</span></button>`).join('')}</div>
    <div data-panel-p="info"${tab('info')}>
      <label class="isian">Nama produk<input name="nama" required maxlength="60" placeholder="mis. KGK Bidan" value="${esc(e.nama || '')}"></label>
      <label class="isian">Kode (untuk sistem)<input name="kode" required maxlength="30" placeholder="otomatis dari nama" value="${esc(e.kode || '')}"${baru ? '' : ' readonly'}><small>${baru ? 'Terisi otomatis dari nama. Huruf kecil, angka dan tanda minus. Tidak bisa diubah nanti.' : 'Kode tidak bisa diubah.'}</small></label>
      <label class="isian">Untuk siapa<input name="untuk" maxlength="60" placeholder="mis. Bidan praktik mandiri" value="${esc(e.untuk || '')}"></label>
      <div class="isian"><span>Status</span><div class="seg-status">${Object.entries(STATUS_PRODUK).map(([k, v]) => `<label><input type="radio" name="status" value="${k}"${(e.status || 'SEMBUNYI') === k ? ' checked' : ''}><span class="${v[0]}">${v[1]}</span></label>`).join('')}</div><small>Dijual butuh minimal 1 paket aktif. Segera hadir menampilkan tombol "Kabari saya".</small></div>
    </div>
    <div data-panel-p="tampilan"${tab('tampilan')}>
      <div class="isian"><span>Ikon</span><div class="galeri-ikon">${Object.entries(IKON_PRODUK).map(([k, v]) => `<label title="${esc(v)}"><input type="radio" name="ikon" value="${k}"${(e.ikon || 'aplikasi') === k ? ' checked' : ''}><span>${ikProduk(k)}<small>${esc(v)}</small></span></label>`).join('')}</div></div>
      <div class="isian"><span>Warna</span><div class="palet-warna">${WARNA_PRODUK.map((w) => `<button type="button" class="${(e.warna || '#0f766e').toLowerCase() === w ? 'aktif' : ''}" style="--w:${w}" data-p-warna="${w}" aria-label="Warna ${w}"></button>`).join('')}<label class="warna-sendiri" title="Warna lain"><input name="warna" type="color" value="${esc(e.warna || '#0f766e')}">${ik('palet')}</label></div></div>
    </div>
    <div data-panel-p="isi"${tab('isi')}>
      <label class="isian">Kalimat singkat (tagline)<input name="tagline" maxlength="140" placeholder="Satu kalimat yang menjual" value="${esc(e.tagline || '')}"><small data-hitung="tagline">${(e.tagline || '').length}/140</small></label>
      <label class="isian">Deskripsi<textarea name="deskripsi" maxlength="1500" rows="4" placeholder="Jelaskan masalah yang diselesaikan aplikasi ini">${esc(e.deskripsi || '')}</textarea></label>
      <div class="isian"><span>Fitur utama <small class="redup">(maks. 12)</small></span><div class="fitur-chip" data-fitur-daftar>${(e.fitur || []).map((f, i) => `<span>${esc(f)}<button type="button" data-fitur-hapus="${i}" aria-label="Hapus fitur">×</button></span>`).join('')}</div>
        <div class="fitur-tambah"><input data-fitur-baru maxlength="80" placeholder="Ketik fitur lalu tekan Enter"><button type="button" class="btn btn-garis kecil" data-fitur-tambah>${ik('plus')}Tambah</button></div></div>
    </div>
    <div data-panel-p="galeri"${tab('galeri')}><div data-galeri-p>${panelGaleriP()}</div></div>
    <div data-panel-p="banding"${tab('banding')}><div data-banding-p>${panelBandingP()}</div></div>
    <div data-panel-p="coba"${tab('coba')}>${panelCobaP(e)}</div>
    <div data-panel-p="halaman"${tab('halaman')}>
      <label class="isian">Halaman khusus (opsional)<input name="halaman" maxlength="60" placeholder="mis. beli.html" value="${esc(e.halaman || '')}"><small>Kosong = halaman produk umum (produk.html?p=kode). Isi beli.html?p=kode untuk halaman beli lengkap seperti Pro Dental.</small></label>
      <label class="isian">Folder demo (opsional)<input name="demo" maxlength="60" placeholder="mis. demo/" value="${esc(e.demo || '')}"><small>Folder di website, misalnya demo/. Kosongkan bila belum ada demo.</small></label>
      <p class="catatan-kecil">Urutan tampil diatur dengan tombol panah di kartu produk.</p>
    </div>
    </div><div class="dp-kanan"><small class="redup">Pratinjau di website</small><div data-pratinjau-p>${pratinjauProduk(e)}</div></div></div>
    <div class="baris-tombol">${!baru && e.kode !== 'kgk-basic' ? `<button type="button" class="btn btn-bahaya" data-p-hapus="${esc(e.kode)}" style="margin-right:auto">${ik('silang')}Hapus produk</button>` : ''}<button type="button" class="btn btn-garis" data-p-batal>Batal</button><button type="submit" class="btn btn-utama">${ik('centang')}Simpan produk</button></div>
  </form></dialog>`;
}
function ambilFormProduk(f) {
  const v = (n) => ((f.elements[n] && f.elements[n].value) || '').trim();
  return { kode: v('kode').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, ''), nama: v('nama'), untuk: v('untuk'), status: v('status') || 'SEMBUNYI', ikon: v('ikon') || 'aplikasi', warna: v('warna') || '#0f766e', halaman: v('halaman'), demo: v('demo'), urutan: EDIT_P.urutan ?? 0, tagline: v('tagline'), deskripsi: v('deskripsi'), fitur: (EDIT_P.fitur || []).slice(0, 12), ekstra: ekstraP() };
}
function tabelMinat() {
  const semua = S.toko.minat || [];
  const mi = semua.filter((m) => (!MINAT_SARING.produk || m.produk === MINAT_SARING.produk) && (MINAT_SARING.status === 'SEMUA' || (MINAT_SARING.status === 'BELUM') === !m.dihubungi_pada));
  const produkMinat = [...new Set(semua.map((m) => m.produk))];
  const nB = semua.filter((m) => !m.dihubungi_pada).length;
  const wa = (m) => `https://wa.me/${esc(nomorWa(m.whatsapp) || m.whatsapp)}?text=${encodeURIComponent('Halo ' + m.nama + ', terima kasih sudah mendaftar untuk ' + namaProduk(m.produk) + '. ' + (((daftarProduk().find((p) => p.kode === m.produk) || {}).status === 'TERSEDIA') ? 'Kabar baik, aplikasinya sudah bisa dibeli: ' + urlWebProduk(daftarProduk().find((p) => p.kode === m.produk)) : 'Kami akan kabari begitu aplikasinya siap.'))}`;
  const saring = semua.length ? `<div class="isi-kartu bar-cari"><select class="pilih-kecil" data-minat-produk aria-label="Produk"><option value="">Semua produk</option>${produkMinat.map((k) => `<option value="${esc(k)}"${MINAT_SARING.produk === k ? ' selected' : ''}>${esc(namaProduk(k))}</option>`).join('')}</select>
    <div class="saring-pesan" style="margin:0">${[['BELUM', `Belum dihubungi (${nB})`], ['SUDAH', `Sudah (${semua.length - nB})`], ['SEMUA', `Semua (${semua.length})`]].map(([k, l]) => `<button type="button" class="pil-garis${MINAT_SARING.status === k ? ' aktif' : ''}" data-minat-status="${k}">${l}</button>`).join('')}</div>
    <button type="button" class="btn btn-garis kecil" data-minat-csv style="margin-left:auto">${ik('kotak')}Unduh CSV</button></div>` : '';
  const kartuM = mi.map((m) => `<div class="minat-item"><span class="avatar-m">${esc((m.nama || '?').trim().charAt(0).toUpperCase())}</span><div class="mi-info"><b>${esc(m.nama)}</b><small>${esc(m.profesi || 'Profesi tidak diisi')} · ${esc(m.kota || 'kota —')} · ${relatif(m.dibuat_pada)}</small><small class="mi-produk">${esc(namaProduk(m.produk))}${m.catatan ? ' · ' + esc(m.catatan) : ''}</small></div>
    <span class="chip ${m.dihubungi_pada ? 'hijau' : 'kuning'}">${m.dihubungi_pada ? 'Sudah dihubungi' : 'Belum'}</span>
    <span class="mi-aksi"><a class="btn btn-garis kecil" target="_blank" rel="noopener" href="${wa(m)}">${ik('wa')}WA</a><button type="button" class="btn btn-garis kecil" data-m-tandai="${m.id}" data-sudah="${m.dihubungi_pada ? 0 : 1}">${m.dihubungi_pada ? 'Batal tandai' : ik('centang') + 'Tandai'}</button><button type="button" class="ikon-kecil bahaya" data-m-hapus="${m.id}" aria-label="Hapus" title="Hapus">${ik('silang')}</button></span></div>`).join('');
  const isi = semua.length ? saring + (mi.length ? `<div class="isi-kartu daftar-minat">${kartuM}</div>` : '<div class="kosong">Tidak ada data di saringan ini.</div>') : `<div class="kosong-besar"><span class="kb-ik">${ik('orang')}</span><b>Belum ada yang mendaftar "Kabari saya"</b><small>Pasang status Segera hadir pada produk baru. Pengunjung website bisa menitipkan nomor WA supaya dikabari saat produk dijual.</small></div>`;
  return kartu('orang', 'Daftar minat "Kabari saya"', `<div class="isi-kartu"><small class="redup">Pengunjung website yang ingin dikabari saat produk Segera hadir mulai dijual. Hanya nama, WhatsApp, kota dan profesi.</small></div>` + isi, `<span class="pil-garis" style="cursor:default">${semua.length} orang</span>`, 'tegas');
}
function isiProduk() {
  const pr = daftarProduk(), tampil = pr.filter((p) => PRODUK_SARING === 'SEMUA' || p.status === PRODUK_SARING);
  const saring = `<div class="saring-pesan saring-produk">${[['SEMUA', 'Semua', pr.length], ...Object.entries(STATUS_PRODUK).map(([k, v]) => [k, v[1], pr.filter((p) => p.status === k).length])].map(([k, l, n]) => `<button type="button" class="pil-garis${PRODUK_SARING === k ? ' aktif' : ''}" data-p-saring="${k}">${l} <b>${n}</b></button>`).join('')}</div>`;
  return saring + `<div class="grid-produk-v2">${tampil.map((p) => kartuProduk(p, pr.indexOf(p), pr)).join('')}<button type="button" class="produk-tambah" data-p-baru>${ik('plus')}<b>Tambah produk</b><small>Aplikasi untuk profesi lain, misalnya bidan atau psikolog</small></button></div>` + tabelMinat() +
    (EDIT_P ? formProduk(EDIT_P) : '') + (PAKET_BARU ? formPaket(PAKET_BARU) : '');
}
function simpanDemoToko() { localStorage.setItem('kgk-portal-toko-demo', JSON.stringify(S.toko)); }
async function rpcToko(nama, arg, demo) {
  if (DEMO) { demo(); simpanDemoToko(); return; }
  const r = await sb.rpc(nama, arg); if (r.error) throw new Error(r.error.message); S.toko = r.data;
}
const gambarProduk = () => {
  const el = $('#isiProduk'); if (!el) return;
  el.innerHTML = isiProduk();
  for (const [id, tutup] of [['#dlgProduk', () => { EDIT_P = null; }], ['#dlgPaket', () => { PAKET_BARU = null; }]]) {
    const d = el.querySelector(id); if (!d) continue;
    d.addEventListener('cancel', (ev) => { ev.preventDefault(); tutup(); gambarProduk(); });
    d.showModal();
    if (id === '#dlgPaket') segarkanJenisPaket(d);
  }
};
// V1.7.37: galeri, tabel perbandingan paket (produk.ekstra), grafik penjualan per produk.
function ekstraP() {
  const e = EDIT_P.ekstra = EDIT_P.ekstra || {}; e.galeri = e.galeri || []; e.banding = e.banding || [];
  document.querySelectorAll('[data-g-judul]').forEach((el) => { const g = e.galeri[Number(el.dataset.gJudul)]; if (g) g.judul = el.value.trim(); });
  document.querySelectorAll('[data-bd-fitur]').forEach((el) => { const r = e.banding[Number(el.dataset.bdFitur)]; if (r) r.fitur = el.value.trim(); });
  document.querySelectorAll('[data-bd-teks]').forEach((el) => { const [i, k] = el.dataset.bdTeks.split('|'), r = e.banding[Number(i)]; if (!r) return; r.nilai = r.nilai || {}; const v = el.value.trim(); if (v) r.nilai[k] = v; else if (r.nilai[k] !== 'ya' && r.nilai[k] !== 'tidak') delete r.nilai[k]; });
  const ch = $('[data-cu-hari]'), cj = $('[data-cu-jenis]'), cn = $('[data-cu-nilai]');
  if (ch) e.coba_hari = Math.max(0, Math.min(60, Number(ch.value) || 0));
  if (cj) { const n = Number(String(cn.value).replace(/[^0-9]/g, '')) || 0; e.upgrade = cj.value && n > 0 ? { jenis: cj.value, nilai: cj.value === 'PERSEN' ? Math.min(n, 90) : n } : null; }
  return { coba_hari: Number(e.coba_hari) || 0, ...(e.upgrade ? { upgrade: e.upgrade } : {}), galeri: e.galeri.map((g) => ({ url: g.url, judul: g.judul || '' })), banding: e.banding.filter((r) => (r.fitur || '').trim()).map((r) => ({ fitur: r.fitur.trim(), nilai: r.nilai || {} })) };
}
function panelGaleriP() {
  const L = ((EDIT_P.ekstra || {}).galeri) || [];
  return `<p class="catatan-kecil" style="margin:0">Screenshot aplikasi tampil di halaman produk website sebagai slide. Maksimal 8 gambar, otomatis dikecilkan.</p>
    <div class="galeri-p">${L.map((g, i) => `<figure><img src="${esc(g.url)}" alt=""><input data-g-judul="${i}" maxlength="80" placeholder="Keterangan (opsional)" value="${esc(g.judul || '')}"><span class="g-aksi"><button type="button" class="ikon-kecil" data-g-geser="${i}:-1" aria-label="Geser kiri"${i ? '' : ' disabled'}>${ik('kiri')}</button><button type="button" class="ikon-kecil" data-g-geser="${i}:1" aria-label="Geser kanan"${i < L.length - 1 ? '' : ' disabled'}>${ik('kanan')}</button><button type="button" class="ikon-kecil bahaya" data-g-hapus="${i}" aria-label="Hapus gambar">${ik('silang')}</button></span></figure>`).join('')}
    ${L.length < 8 ? `<label class="g-tambah">${ik('gambar')}<b>Tambah gambar</b><small>JPG/PNG, bisa pilih beberapa</small><input type="file" accept="image/*" multiple data-g-unggah hidden></label>` : ''}</div>`;
}
function panelCobaP(e) {
  const x = e.ekstra || {}, u = x.upgrade || {};
  return `<label class="isian">Masa coba gratis (hari)<input data-cu-hari type="number" min="0" max="60" inputmode="numeric" value="${Number(x.coba_hari) || 0}"><small>0 = tidak ada tombol Coba gratis di website. Maksimal 60 hari. Permintaan masuk ke Cek Pembayaran untuk Anda setujui.</small></label>
    <p class="catatan-kecil" style="margin:0">${ik('peringatan')}Masa coba hanya dicatat di Portal. Aplikasi tidak dikunci saat masa coba habis, jadi tindak lanjuti lewat WA dan buat tagihan dari detail klinik.</p>
    <div class="isian"><span>Potongan upgrade dari Lite ke paket langganan</span><div class="cu-baris"><select data-cu-jenis aria-label="Jenis potongan"><option value="">Tanpa potongan</option><option value="RP"${u.jenis === 'RP' ? ' selected' : ''}>Rupiah</option><option value="PERSEN"${u.jenis === 'PERSEN' ? ' selected' : ''}>Persen</option></select><input data-cu-nilai inputmode="numeric" maxlength="9" placeholder="${u.jenis === 'PERSEN' ? 'mis. 30' : 'mis. 500000'}" value="${u.nilai || ''}"${u.jenis ? '' : ' disabled'}></div><small>Dipakai otomatis saat membuat tagihan upgrade dari detail klinik Lite, dan diumumkan di website. Persen maksimal 90. Potongan Rupiah paling banyak separuh harga paket.</small></div>`;
}
function segarkanGaleriP() { ekstraP(); const el = $('[data-galeri-p]'); if (el) el.innerHTML = panelGaleriP(); }
function panelBandingP() {
  const pk = EDIT_P.kode ? paketProduk(EDIT_P.kode).filter((x) => x.aktif) : [], R = ((EDIT_P.ekstra || {}).banding) || [];
  if (!pk.length) return `<div class="kosong">Tambahkan dan aktifkan paket dulu, lalu kembali ke sini untuk membandingkan isinya.</div>`;
  const sel = (r, i, x) => { const v = (r.nilai || {})[x.kode] || ''; return `<td><div class="bd-sel"><button type="button" class="${v === 'ya' ? 'on ya' : ''}" data-bd-set="${i}|${esc(x.kode)}|ya" aria-label="Ada" title="Ada">✓</button><button type="button" class="${v === 'tidak' ? 'on tidak' : ''}" data-bd-set="${i}|${esc(x.kode)}|tidak" aria-label="Tidak ada" title="Tidak ada">✕</button><input data-bd-teks="${i}|${esc(x.kode)}" maxlength="40" placeholder="atau teks" value="${v === 'ya' || v === 'tidak' ? '' : esc(v)}"></div></td>`; };
  return `<p class="catatan-kecil" style="margin:0">Tabel ini tampil di website di bawah daftar harga. Tekan ✓ atau ✕, atau tulis teks singkat seperti "5 akun" atau "Prioritas".</p>
    <div class="gulir"><table class="tabel-banding"><thead><tr><th class="kiri">Fitur</th>${pk.map((x) => `<th>${esc(x.nama)}</th>`).join('')}<th></th></tr></thead><tbody>
    ${R.map((r, i) => `<tr><td class="kiri"><input data-bd-fitur="${i}" maxlength="80" placeholder="Nama fitur" value="${esc(r.fitur || '')}"></td>${pk.map((x) => sel(r, i, x)).join('')}<td><button type="button" class="ikon-kecil bahaya" data-bd-hapus="${i}" aria-label="Hapus baris">${ik('silang')}</button></td></tr>`).join('') || `<tr><td colspan="${pk.length + 2}" class="redup" style="text-align:center;padding:18px">Belum ada baris.</td></tr>`}
    </tbody></table></div>
    <div class="baris-tombol" style="margin:0;justify-content:flex-start">${R.length < 20 ? `<button type="button" class="btn btn-garis kecil" data-bd-tambah>${ik('plus')}Tambah baris</button>` : ''}${(EDIT_P.fitur || []).length ? `<button type="button" class="btn btn-garis kecil" data-bd-dari-fitur>${ik('salin')}Ambil dari Fitur utama</button>` : ''}</div>`;
}
function segarkanBandingP() { ekstraP(); const el = $('[data-banding-p]'); if (el) el.innerHTML = panelBandingP(); }
document.addEventListener('change', async (e) => {
  const t = e.target; if (!t.matches || !t.matches('[data-g-unggah]') || !t.files.length || !EDIT_P) return;
  ekstraP(); const L = EDIT_P.ekstra.galeri, lbl = t.closest('.g-tambah');
  if (lbl) lbl.classList.add('memuat');
  try {
    for (const f of [...t.files].slice(0, 8 - L.length)) { const blob = await kecilkanGambarSitus(f, { lebar: 1600, tinggi: 1200 }); L.push({ url: await unggahSitus(blob, 'produk/' + (EDIT_P.kode || 'baru')), judul: '' }); }
    toast('Gambar ditambahkan. Tekan Simpan produk supaya tampil di website.');
  } catch (er) { toast('Gagal unggah: ' + er.message, true); }
  segarkanGaleriP();
});
function grafikProduk(p) {
  const bln = [], now = new Date();
  for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); bln.push({ k: fmt(d, { year: 'numeric', month: '2-digit' }), l: d.toLocaleDateString('id-ID', { month: 'short' }), rp: 0, n: 0 }); }
  (S.pesanan || []).filter((x) => x.status === 'LUNAS' && x.lunas_pada && (x.produk || 'kgk-basic') === p.kode).forEach((x) => { const k = fmt(x.lunas_pada, { year: 'numeric', month: '2-digit' }); const b = bln.find((y) => y.k === k); if (b) { b.rp += Number(x.harga_rp) || 0; b.n++; } });
  const total = bln.reduce((a, b) => a + b.rp, 0), nTot = bln.reduce((a, b) => a + b.n, 0), maks = Math.max(1, ...bln.map((b) => b.rp));
  if (!nTot) return `<div class="pv2-grafik kosong-g"><span>${ik('grafik')}Belum ada penjualan lunas dalam 12 bulan terakhir.</span></div>`;
  return `<div class="pv2-grafik"><div class="pg-atas"><b>Penjualan 12 bulan</b><span><b>${rpRingkas(total)}</b> · ${nTot} pesanan lunas</span></div>
    <div class="pg-batang" role="img" aria-label="Pendapatan per bulan ${esc(p.nama)}, total ${rp(total)}">${bln.map((b, i) => `<div class="pg-kol" title="${esc(b.l)}: ${rp(b.rp)} · ${b.n} pesanan"><span class="pg-bar${b.rp ? '' : ' nol'}" style="height:${b.rp ? Math.max(6, Math.round((b.rp / maks) * 100)) : 0}%"></span><small>${i % 3 === 2 || i === 11 ? esc(b.l) : ''}</small></div>`).join('')}</div></div>`;
}
document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-g-judul],[data-bd-fitur],[data-bd-teks],[data-cu-hari],[data-cu-nilai]') && EDIT_P) ekstraP(); });
document.addEventListener('change', (e) => { if (!e.target.matches || !e.target.matches('[data-cu-jenis]')) return; const n = $('[data-cu-nilai]'); n.disabled = !e.target.value; n.placeholder = e.target.value === 'PERSEN' ? 'mis. 30' : 'mis. 500000'; if (!e.target.value) n.value = ''; if (EDIT_P) ekstraP(); });
const KUNCI_PRODUK = ['kode', 'nama', 'untuk', 'status', 'ikon', 'warna', 'halaman', 'demo', 'urutan', 'tagline', 'deskripsi', 'fitur'];
const isiProdukDari = (p, ubah = {}) => { const o = {}; KUNCI_PRODUK.forEach((k) => { o[k] = p[k] ?? (k === 'fitur' ? [] : k === 'urutan' ? 0 : ''); }); if (p.ekstra) o.ekstra = p.ekstra; return { ...o, ...ubah }; };
async function simpanProdukRpc(isi) {
  await rpcToko('admin_simpan_produk', { p: isi }, () => { const i = S.toko.produk.findIndex((p) => p.kode === isi.kode); if (i >= 0) S.toko.produk[i] = { ...S.toko.produk[i], ...isi }; else S.toko.produk.push({ ...isi, jumlah_klinik: 0, jumlah_pesanan: 0, jumlah_minat: 0 }); S.toko.produk.sort((a, b) => a.urutan - b.urutan); });
}
function segarkanJenisPaket(d) { const f = d.querySelector('form'); const lgn = f.elements.jenis.value === 'LANGGANAN'; d.querySelector('.isian-bulan').hidden = !lgn; }
function segarkanPratinjauProduk() {
  const f = $('#formProduk'); if (!f) return;
  const e = ambilFormProduk(f), w = $('[data-pratinjau-p]'); if (w) w.innerHTML = pratinjauProduk(e);
  const h = f.querySelector('[data-hitung="tagline"]'); if (h) h.textContent = e.tagline.length + '/140';
}
function gambarFitur() {
  const el = $('[data-fitur-daftar]'); if (el) el.innerHTML = (EDIT_P.fitur || []).map((f, i) => `<span>${esc(f)}<button type="button" data-fitur-hapus="${i}" aria-label="Hapus fitur">×</button></span>`).join('');
  segarkanPratinjauProduk();
}
function tambahFitur() {
  const inp = $('[data-fitur-baru]'); if (!inp) return; const t = inp.value.trim(); if (!t) return;
  EDIT_P.fitur = EDIT_P.fitur || []; if (EDIT_P.fitur.length >= 12) return toast('Maksimal 12 fitur.', true);
  EDIT_P.fitur.push(t); inp.value = ''; gambarFitur(); inp.focus();
}
document.addEventListener('input', (e) => {
  const f = e.target.closest && e.target.closest('#formProduk'); if (!f) return;
  if (e.target.name === 'nama' && !EDIT_P.kode && !f.elements.kode.dataset.manual) f.elements.kode.value = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  if (e.target.name === 'kode') f.elements.kode.dataset.manual = '1';
  if (e.target.name === 'warna') f.querySelectorAll('[data-p-warna]').forEach((b) => b.classList.remove('aktif'));
  segarkanPratinjauProduk();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-fitur-baru]')) { e.preventDefault(); tambahFitur(); } });
document.addEventListener('change', async (e) => {
  const t = e.target; if (!t.matches) return;
  if (t.closest('#formPaket') && t.name === 'jenis') return segarkanJenisPaket(t.closest('dialog'));
  if (t.closest('#formProduk')) return segarkanPratinjauProduk();
  if (t.matches('[data-minat-produk]')) { MINAT_SARING.produk = t.value; return gambarProduk(); }
  if (t.matches('[data-pk-aktif]')) {
    const x = S.toko.paket.find((y) => y.kode === t.dataset.pkAktif); if (!x) return;
    const pr = daftarProduk().find((y) => y.kode === (x.produk || 'kgk-basic'));
    if (!t.checked && pr && pr.status === 'TERSEDIA' && !S.toko.paket.some((y) => (y.produk || 'kgk-basic') === pr.kode && y.aktif && y.kode !== x.kode)) { t.checked = true; return toast('Ini paket aktif terakhir produk yang sedang dijual. Ubah status produk dulu.', true); }
    try { const isi = { ...x, produk: x.produk || 'kgk-basic', aktif: t.checked }; await rpcToko('admin_simpan_paket', { p: isi }, () => { x.aktif = t.checked; }); gambarProduk(); toast(`${x.nama} ${t.checked ? 'dijual lagi' : 'tidak dijual'}.`); } catch (er) { t.checked = !t.checked; toast('Gagal: ' + er.message, true); }
  }
});
document.addEventListener('submit', async (e) => {
  const f = e.target;
  if (f.id === 'formProduk') {
    e.preventDefault();
    const isi = ambilFormProduk(f);
    if (isi.nama.length < 2) { TAB_P = 'info'; return toast('Isi nama produk.', true); }
    if (isi.kode.length < 3) return toast('Kode produk minimal 3 huruf.', true);
    if (!EDIT_P.kode && daftarProduk().some((p) => p.kode === isi.kode)) return toast('Kode produk sudah dipakai.', true);
    if (isi.status === 'TERSEDIA' && !(S.toko.paket || []).some((x) => x.produk === isi.kode && x.aktif)) return toast('Tambahkan minimal satu paket aktif sebelum produk dijual.', true);
    try {
      await simpanProdukRpc(isi);
      EDIT_P = null; gambarProduk(); toast(isi.nama + ' disimpan.' + (DEMO ? ' (mode demo)' : ''));
    } catch (er) { toast('Gagal simpan: ' + er.message, true); }
  } else if (f.id === 'formPaket') {
    e.preventDefault();
    const v = (n) => (f.elements[n].value || '').trim(), angka = (n) => Number(v(n).replace(/[^0-9]/g, '') || 0);
    const lgn = v('jenis') === 'LANGGANAN';
    const isi = { kode: PAKET_BARU.kode || '', produk: PAKET_BARU.produk, nama: v('nama'), harga_rp: angka('harga_rp'), bulan: lgn ? angka('bulan') || null : null, harga_coret: angka('harga_coret') || null, label_promo: v('label_promo'), keterangan: v('keterangan'), aktif: f.elements.aktif.checked, urutan: PAKET_BARU.urutan || 0 };
    if (lgn && !(isi.bulan >= 1 && isi.bulan <= 60)) return toast('Isi masa langganan 1–60 bulan.', true);
    if (isi.nama.length < 2) return toast('Isi nama paket.', true);
    try {
      await rpcToko('admin_simpan_paket', { p: isi }, () => { if (!isi.kode) isi.kode = (isi.produk + '_' + isi.nama).toUpperCase().replace(/[^A-Z0-9]+/g, '_'); const i = S.toko.paket.findIndex((x) => x.kode === isi.kode); if (i >= 0) S.toko.paket[i] = { ...S.toko.paket[i], ...isi }; else S.toko.paket.push(isi); });
      PAKET_BARU = null; gambarProduk(); toast('Paket disimpan.' + (DEMO ? ' (mode demo)' : ''));
    } catch (er) { toast('Gagal simpan: ' + er.message, true); }
  }
});
document.addEventListener('click', async (e) => {
  if (!e.target.closest('#isi')) return;
  const b = (n) => e.target.closest(`[data-${n}]`);
  let x;
  try {
    if (b('p-baru')) { TAB_P = 'info'; EDIT_P = { status: 'SEMBUNYI', ikon: 'aplikasi', warna: '#0f766e', urutan: daftarProduk().length + 1, fitur: [] }; gambarProduk(); }
    else if ((x = b('p-ubah'))) { TAB_P = x.dataset.tab || 'info'; const p = daftarProduk().find((y) => y.kode === x.dataset.pUbah); EDIT_P = { ...p, fitur: [...(p.fitur || [])], ekstra: salinToko(p.ekstra || {}) }; gambarProduk(); }
    else if ((x = b('g-hapus'))) { EDIT_P.ekstra.galeri.splice(Number(x.dataset.gHapus), 1); segarkanGaleriP(); }
    else if ((x = b('g-geser'))) { const [i, d] = x.dataset.gGeser.split(':').map(Number), L = EDIT_P.ekstra.galeri, j = i + d; if (j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; segarkanGaleriP(); } }
    else if (b('bd-tambah')) { ekstraP(); EDIT_P.ekstra.banding.push({ fitur: '', nilai: {} }); segarkanBandingP(); const L = document.querySelectorAll('[data-bd-fitur]'); if (L.length) L[L.length - 1].focus(); }
    else if (b('bd-dari-fitur')) { ekstraP(); const ada = new Set(EDIT_P.ekstra.banding.map((r) => r.fitur)); (EDIT_P.fitur || []).forEach((f) => { if (!ada.has(f) && EDIT_P.ekstra.banding.length < 20) EDIT_P.ekstra.banding.push({ fitur: f, nilai: {} }); }); segarkanBandingP(); }
    else if ((x = b('bd-hapus'))) { EDIT_P.ekstra.banding.splice(Number(x.dataset.bdHapus), 1); segarkanBandingP(); }
    else if ((x = b('bd-set'))) { const [i, k, v] = x.dataset.bdSet.split('|'), r = EDIT_P.ekstra.banding[Number(i)]; if (r) { r.nilai = r.nilai || {}; if (r.nilai[k] === v) delete r.nilai[k]; else r.nilai[k] = v; segarkanBandingP(); } }
    else if (b('p-batal')) { EDIT_P = null; gambarProduk(); }
    else if ((x = b('tab-p'))) { TAB_P = x.dataset.tabP; document.querySelectorAll('[data-tab-p]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tabP === TAB_P))); document.querySelectorAll('[data-panel-p]').forEach((p) => (p.hidden = p.dataset.panelP !== TAB_P)); const bd = $('.dp-badan'); if (bd) bd.classList.toggle('lebar', TAB_P === 'galeri' || TAB_P === 'banding'); }
    else if ((x = b('p-warna'))) { const f = $('#formProduk'); f.elements.warna.value = x.dataset.pWarna; f.querySelectorAll('[data-p-warna]').forEach((y) => y.classList.toggle('aktif', y === x)); segarkanPratinjauProduk(); }
    else if (b('fitur-tambah')) tambahFitur();
    else if ((x = b('fitur-hapus'))) { EDIT_P.fitur.splice(Number(x.dataset.fiturHapus), 1); gambarFitur(); }
    else if ((x = b('p-saring'))) { PRODUK_SARING = x.dataset.pSaring; gambarProduk(); }
    else if ((x = b('minat-status'))) { MINAT_SARING.status = x.dataset.minatStatus; gambarProduk(); }
    else if (b('minat-csv')) {
      const kol = ['nama', 'whatsapp', 'profesi', 'kota', 'produk', 'catatan', 'dibuat_pada', 'dihubungi_pada'];
      const sel = (v) => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      const csv = '\ufeff' + [kol.join(','), ...(S.toko.minat || []).map((r) => kol.map((k) => sel(k === 'produk' ? namaProduk(r[k]) : r[k])).join(','))].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'minat-produk-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
    else if ((x = b('p-status'))) {
      const p = daftarProduk().find((y) => y.kode === x.dataset.pStatus), st = x.dataset.nilai; if (!p || p.status === st) return;
      if (st === 'TERSEDIA' && !paketProduk(p.kode).some((y) => y.aktif)) return toast('Tambahkan minimal satu paket aktif sebelum produk dijual.', true);
      if (st === 'SEMBUNYI' && p.status === 'TERSEDIA' && !(await tanya({ judul: 'Sembunyikan ' + p.nama + '?', teks: 'Produk hilang dari website dan tidak bisa dibeli. Klinik yang sudah memakai tidak terpengaruh.', ya: 'Sembunyikan', bahaya: true }))) return;
      await simpanProdukRpc(isiProdukDari(p, { status: st })); gambarProduk(); toast(p.nama + ': ' + STATUS_PRODUK[st][1] + '.');
    }
    else if ((x = b('p-geser'))) {
      const [k, arah] = x.dataset.pGeser.split(':'), pr = [...daftarProduk()], i = pr.findIndex((y) => y.kode === k), j = i + Number(arah);
      if (i < 0 || j < 0 || j >= pr.length) return;
      [pr[i], pr[j]] = [pr[j], pr[i]];
      for (let n = 0; n < pr.length; n++) if (pr[n].urutan !== n + 1) await simpanProdukRpc(isiProdukDari(pr[n], { urutan: n + 1 }));
      gambarProduk();
    }
    else if ((x = b('p-hapus'))) {
      const k = x.dataset.pHapus;
      if (!(await tanya({ judul: 'Hapus produk ini?', teks: 'Produk, semua paketnya dan daftar minatnya dihapus. Produk yang sudah punya klinik atau pesanan tidak bisa dihapus.', ya: 'Hapus produk', bahaya: true }))) return;
      await rpcToko('admin_hapus_produk', { p_kode: k }, () => { const p = daftarProduk().find((y) => y.kode === k); if (p.jumlah_klinik || p.jumlah_pesanan) throw new Error('Produk ini sudah punya klinik atau pesanan. Ubah statusnya ke Disembunyikan saja.'); S.toko.produk = S.toko.produk.filter((y) => y.kode !== k); S.toko.paket = S.toko.paket.filter((y) => y.produk !== k); S.toko.minat = (S.toko.minat || []).filter((y) => y.produk !== k); });
      EDIT_P = null; gambarProduk(); toast('Produk dihapus.');
    }
    else if ((x = b('pk-baru'))) { PAKET_BARU = { produk: x.dataset.pkBaru, aktif: true, urutan: paketProduk(x.dataset.pkBaru).length + 1 }; gambarProduk(); }
    else if ((x = b('pk-ubah'))) { PAKET_BARU = { ...S.toko.paket.find((y) => y.kode === x.dataset.pkUbah) }; PAKET_BARU.produk = PAKET_BARU.produk || 'kgk-basic'; gambarProduk(); }
    else if (b('pk-batal')) { PAKET_BARU = null; gambarProduk(); }
    else if ((x = b('pk-hapus'))) {
      const k = x.dataset.pkHapus, h = S.toko.paket.find((y) => y.kode === k);
      if (!(await tanya({ judul: 'Hapus paket ' + h.nama + '?', teks: 'Paket hilang dari website. Pesanan lama yang memakai paket ini tetap tersimpan. Kalau hanya ingin berhenti menjual sementara, matikan saklar Dijual saja.', ya: 'Hapus paket', bahaya: true }))) return;
      await rpcToko('admin_hapus_paket', { p_kode: k }, () => { const pr = daftarProduk().find((y) => y.kode === h.produk); if (pr && pr.status === 'TERSEDIA' && !S.toko.paket.some((y) => y.produk === h.produk && y.aktif && y.kode !== k)) throw new Error('Ini paket aktif terakhir produk yang sedang dijual. Ubah status produk dulu.'); S.toko.paket = S.toko.paket.filter((y) => y.kode !== k); });
      gambarProduk(); toast('Paket ' + h.nama + ' dihapus.');
    }
    else if ((x = b('m-tandai'))) { const id = Number(x.dataset.mTandai), sudah = x.dataset.sudah === '1'; await rpcToko('admin_minat_dihubungi', { p_id: id, p_sudah: sudah }, () => { const m = S.toko.minat.find((y) => y.id === id); m.dihubungi_pada = sudah ? new Date().toISOString() : null; }); gambarProduk(); }
    else if ((x = b('m-hapus'))) { const id = Number(x.dataset.mHapus); await rpcToko('admin_hapus_minat', { p_id: id }, () => { S.toko.minat = S.toko.minat.filter((y) => y.id !== id); }); gambarProduk(); toast('Data minat dihapus.'); }
  } catch (er) { toast('Gagal: ' + er.message, true); }
});
const URL_TOKO = 'https://kgkproduction.my.id/beli.html'; // V1.7.21: website toko di domain utama, portal di portal.kgkproduction.my.id
const EWALLET = [['dana', 'DANA'], ['ovo', 'OVO'], ['gopay', 'GoPay'], ['shopeepay', 'ShopeePay']];
// V1.7.32: Website & Toko ditata ulang: tab, meter kesiapan, pratinjau website langsung, bar Simpan menempel.
let REK_TAMPIL = false, TAB_TOKO = 'identitas', TOKO_UBAH = false, TOKO_ASLI = null, PRATINJAU_HP = false;
const salinToko = (x) => JSON.parse(JSON.stringify(x));
const TAB_TOKO_DAFTAR = [['identitas', 'Identitas', 'web'], ['profil', 'Profil', 'orang'], ['bayar', 'Pembayaran', 'dompet'], ['paket', 'Paket & harga', 'pesanan'], ['konten', 'Testimoni & FAQ', 'catatan'], ['galeri', 'Galeri', 'gambar'], ['promo', 'Promo & CS', 'kalender'], ['seo', 'SEO', 'grafik'], ['voucher', 'Voucher', 'bintang']];
function kesiapanToko(d) {
  const t = d.toko, ew = t.ewallet || {}, pk = d.paket || [];
  const bayar = (t.bank && t.rekening && t.atas_nama) || t.qris || EWALLET.some(([k]) => ew[k]);
  const dijual = pk.filter((x) => x.aktif && x.harga_rp > 0).length;
  return [
    ['identitas', 'Nama website', !!t.nama_website],
    ['bayar', 'WhatsApp penjualan', !!nomorWa(t.whatsapp)],
    ['bayar', 'Cara bayar (rekening, e-wallet atau QRIS)', !!bayar],
    ['paket', `Paket dijual (${dijual})`, dijual > 0],
    ['profil', 'Profil pengelola & foto', !!(t.profil_pengelola && t.profil_foto)],
    ['profil', 'Media sosial', SOSMED.some(([k]) => t['profil_' + k])],
    ['konten', 'Testimoni pelanggan', !!(SITUS && SITUS.testimoni.some((x) => x.isi && x.tampil !== false))],
    ['seo', 'Judul & gambar link', !!(SITUS && SITUS.seo.judul && SITUS.seo.gambar)],
  ];
}
function pratinjauToko(d) {
  const t = d.toko, ew = t.ewallet || {}, nama = t.nama_website || 'KGK Production';
  const paket = (d.paket || []).filter((x) => x.aktif);
  const bayar = [t.bank && t.rekening ? `<span class="pv-bayar bank">${ik('bank')}${esc(t.bank)}</span>` : '', ...EWALLET.filter(([k]) => ew[k]).map(([k, n]) => `<span class="pv-bayar ew-${k}">${esc(n)}</span>`), t.qris ? `<span class="pv-bayar qris">${ik('qr')}QRIS</span>` : ''].join('');
  const sos = SOSMED.filter(([k]) => t['profil_' + k]).map(([k, n]) => `<i class="sm sm-${k}" title="${esc(n)}">${n.slice(0, 1)}</i>`).join('');
  const kartuPaket = paket.length ? paket.map((x) => {
    const hemat = x.harga_coret && x.harga_coret > x.harga_rp ? Math.round((1 - x.harga_rp / x.harga_coret) * 100) : 0;
    return `<div class="pv-paket">${x.label_promo ? `<span class="pv-promo">${esc(x.label_promo)}</span>` : hemat ? `<span class="pv-promo">Hemat ${hemat}%</span>` : ''}<b>${esc(x.nama || 'Paket')}</b>
      ${t.buka ? `<div class="pv-harga">${hemat ? `<s>${rp(x.harga_coret)}</s>` : ''}<strong>${rp(x.harga_rp)}</strong></div>` : '<div class="pv-harga"><strong class="pv-segera">Segera hadir</strong></div>'}
      ${x.keterangan ? `<small>${esc(x.keterangan)}</small>` : ''}</div>`;
  }).join('') : '<small class="redup">Belum ada paket yang dijual.</small>';
  return `<div class="pv-bingkai"><div class="pv-alamat"><i></i><i></i><i></i><span>kgkproduction.my.id</span></div>
    <div class="pv-isi">
      ${SITUS && SITUS.banner.aktif && SITUS.banner.teks ? `<div class="pv-banner w-${esc(SITUS.banner.warna)}">${esc(SITUS.banner.teks)}</div>` : ''}
      <div class="pv-kepala"><b>${esc(nama)}</b><span class="pv-status ${t.buka ? 'buka' : ''}">${t.buka ? 'Toko buka' : 'Segera hadir'}</span></div>
      ${t.slogan_website ? `<p class="pv-slogan">${esc(t.slogan_website)}</p>` : ''}
      <div class="pv-daftar-paket">${kartuPaket}</div>
      ${SITUS && SITUS.galeri.length ? `<div class="pv-sub">Galeri</div><div class="pv-galeri">${SITUS.galeri.slice(0, 4).map((g) => `<img src="${esc(g.url)}" alt="">`).join('')}</div>` : ''}
      ${SITUS && SITUS.testimoni.filter((x) => x.isi && x.tampil !== false).length ? (() => { const x = SITUS.testimoni.find((y) => y.isi && y.tampil !== false); return `<div class="pv-sub">Testimoni</div><div class="pv-testi"><span class="pv-bintang">${'★'.repeat(x.bintang || 5)}</span><p>"${esc(x.isi)}"</p><small>${esc(x.nama || '')}${x.peran ? ' · ' + esc(x.peran) : ''}</small></div>`; })() : ''}
      ${t.buka && bayar ? `<div class="pv-sub">Cara bayar</div><div class="pv-bayar-baris">${bayar}</div>` : ''}
      ${t.profil_pengelola || t.profil_foto ? `<div class="pv-profil">${t.profil_foto ? `<img src="${esc(t.profil_foto)}" alt="">` : `<span class="pv-foto-kosong">${ik('orang')}</span>`}<div><b>${esc(t.profil_pengelola || 'Pengelola')}</b><small>${esc([t.profil_peran, t.profil_kota].filter(Boolean).join(' · '))}</small></div></div>` : ''}
      <div class="pv-kaki">${sos ? `<span class="pv-sos">${sos}</span>` : '<span></span>'}${nomorWa(t.whatsapp) ? `<span class="pv-wa">${ik('wa')}Chat WhatsApp</span>` : ''}</div>
    </div></div><small class="redup pv-catatan">Pratinjau kira-kira. Tampilan asli bisa dilihat lewat tombol Lihat website.</small>`;
}
function segarkanTokoLangsung() {
  if (!$('#formToko .toko-v2')) return;
  const d = ambilToko(), cek = kesiapanToko(d), n = cek.filter((c) => c[2]).length, p = Math.round((n / cek.length) * 100);
  const pv = $('#pratinjauToko'); if (pv) pv.innerHTML = pratinjauToko(d);
  const m = $('#meterToko'); if (m) m.outerHTML = meterToko(cek, n, p);
  const bar = $('.toko-simpan-bar'); if (bar) bar.classList.toggle('ubah', TOKO_UBAH);
  document.querySelectorAll('[data-paket-harga],[data-paket-coret]').forEach((i) => { const s = i.parentElement.querySelector('.harga-baca'); if (s) { const v = Number(String(i.value).replace(/[^0-9]/g, '') || 0); s.textContent = v ? rp(v) : ''; } });
}
function meterToko(cek, n, p) {
  return `<div class="toko-meter" id="meterToko"><div class="tm-cincin" style="--p:${p}"><b>${p}%</b></div><div class="tm-isi"><b>Kesiapan website</b><small>${n} dari ${cek.length} beres${p === 100 ? '. Siap jualan!' : '. Tekan yang belum untuk mengisinya.'}</small>
    <ul>${cek.map(([tab, l, ok]) => `<li class="${ok ? 'ok' : ''}"><button type="button" data-toko-tab="${tab}">${ik(ok ? 'centang' : 'peringatan')}${esc(l)}</button></li>`).join('')}</ul></div></div>`;
}
function isiToko() {
  const T = S.toko;
  if (!T) return kartu('uang', 'Toko & Pembayaran', '<div class="kosong">Data toko belum bisa dimuat. Muat ulang halaman.</div>');
  if (!SITUS) SITUS = situsAwal(T.situs);
  const t = T.toko || {}, ew = t.ewallet || {};
  const hargaBaca = (v) => `<span class="harga-baca">${Number(v) ? rp(v) : ''}</span>`;
  const grupPaket = (fn) => { const pr = daftarProduk().length ? daftarProduk() : [{ kode: 'kgk-basic', nama: 'KGK Pro Dental' }]; return pr.map((g) => { const isi = (T.paket || []).map((x, n) => ((x.produk || 'kgk-basic') === g.kode ? fn(x, n) : '')).join(''); return isi ? `<div class="grup-paket">${ik('kotak')}<b>${esc(g.nama)}</b>${g.status && g.status !== 'TERSEDIA' ? ` <span class="chip ${(STATUS_PRODUK[g.status] || [])[0]}">${(STATUS_PRODUK[g.status] || [])[1]}</span>` : ''}</div><div class="paket-grid">${isi}</div>` : ''; }).join(''); };
  const paket = grupPaket((x, n) => `<div class="kartu-paket${x.aktif ? '' : ' mati'}">
      <div class="kp-kepala"><span class="urut-s"><button type="button" class="ikon-kecil" data-paket-geser="${n}:-1" aria-label="Geser ke atas" title="Geser ke atas">${ik('atas')}</button><button type="button" class="ikon-kecil turun" data-paket-geser="${n}:1" aria-label="Geser ke bawah" title="Geser ke bawah">${ik('atas')}</button></span><input class="kp-nama" data-paket-nama="${n}" maxlength="80" value="${esc(x.nama)}" aria-label="Nama paket"><label class="saklar" title="Tampilkan di website"><input type="checkbox" data-paket-aktif="${n}"${x.aktif ? ' checked' : ''}><span></span>${x.aktif ? 'Dijual' : 'Disembunyikan'}</label></div>
      <div class="grid-2 rata">
        <label class="isian"><span class="lbl-ik">${ik('uang')}Harga jual</span><span class="isian-rp"><i>Rp</i><input data-paket-harga="${n}" inputmode="numeric" value="${esc(x.harga_rp)}"></span>${hargaBaca(x.harga_rp)}</label>
        <label class="isian"><span class="lbl-ik">${ik('silang')}Harga coret (opsional)</span><span class="isian-rp"><i>Rp</i><input data-paket-coret="${n}" inputmode="numeric" placeholder="mis. 3588000" value="${esc(x.harga_coret || '')}"></span>${hargaBaca(x.harga_coret)}</label>
      </div>
      <label class="isian"><span class="lbl-ik">${ik('bintang')}Label promo (opsional)</span><input data-paket-label="${n}" maxlength="40" placeholder="mis. Promo Founding Member" value="${esc(x.label_promo || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('catatan')}Keterangan singkat</span><textarea data-paket-ket="${n}" maxlength="400" rows="2">${esc(x.keterangan || '')}</textarea></label>
    </div>`);
  const panel = (k, judul, sub, isi) => `<section class="toko-panel" data-panel="${k}"${TAB_TOKO === k ? '' : ' hidden'}><div class="tp-judul"><h3>${judul}</h3><small class="redup">${sub}</small></div>${isi}</section>`;
  const identitas = panel('identitas', 'Identitas website', 'Nama dan slogan tampil di judul, menu atas dan kaki website.', `<div class="grid-2 rata">
      <label class="isian"><span class="lbl-ik">${ik('web')}Nama website</span><input data-toko="nama_website" maxlength="60" placeholder="mis. KGK Production" value="${esc(t.nama_website || '')}"><small>Kosong = KGK Production.</small></label>
      <label class="isian"><span class="lbl-ik">${ik('catatan')}Slogan (opsional)</span><input data-toko="slogan_website" maxlength="160" placeholder="mis. Aplikasi klinik untuk tenaga kesehatan Indonesia" value="${esc(t.slogan_website || '')}"></label>
    </div>`);
  const profil = panel('profil', 'Profil usaha (Tentang kami)', 'Supaya pembeli tahu siapa di balik aplikasinya. Semua opsional, yang kosong tidak ditampilkan.', `
    <div class="profil-atur"><div class="profil-foto">${t.profil_foto ? `<img src="${esc(t.profil_foto)}" alt="Foto profil">` : ik('orang')}</div>
      <div class="atur-kolom"><div class="baris-tombol" style="margin:0"><label class="btn btn-garis">${ik('gambar')}${t.profil_foto ? 'Ganti foto' : 'Unggah foto'}<input type="file" accept="image/png,image/jpeg,image/webp" data-unggah-profil hidden></label>${t.profil_foto ? `<button type="button" class="btn btn-bahaya" data-hapus-profil>${ik('silang')}Hapus</button>` : ''}</div><small class="redup">Foto pengelola atau logo usaha. Dipotong persegi.</small></div></div>
    <div class="grid-2 rata">
      <label class="isian"><span class="lbl-ik">${ik('orang')}Nama pengelola</span><input data-toko="profil_pengelola" maxlength="80" placeholder="mis. drg. Nama Anda" value="${esc(t.profil_pengelola || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('bintang')}Peran / latar belakang</span><input data-toko="profil_peran" maxlength="100" placeholder="mis. Dokter gigi & pengembang aplikasi" value="${esc(t.profil_peran || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('pin')}Kota</span><input data-toko="profil_kota" maxlength="80" placeholder="mis. Pontianak, Kalimantan Barat" value="${esc(t.profil_kota || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('kalender')}Berdiri sejak (tahun)</span><input data-toko="profil_sejak" maxlength="4" inputmode="numeric" placeholder="mis. 2024" value="${esc(t.profil_sejak || '')}"></label>
      <label class="isian"><span class="lbl-ik">${ik('surat')}Email kontak</span><input data-toko="profil_email" maxlength="120" inputmode="email" placeholder="mis. halo@domain.id" value="${esc(t.profil_email || '')}"></label>
    </div>
    <label class="isian" style="margin-top:12px"><span class="lbl-ik">${ik('catatan')}Cerita singkat</span><textarea data-toko="profil_teks" maxlength="700" rows="4" placeholder="mis. Kami membuat aplikasi ini karena mengalami sendiri repotnya mencatat rekam medis di buku…">${esc(t.profil_teks || '')}</textarea></label>
    <h4 class="sub-kecil">${ik('web')}Media sosial <small class="redup">Tempel link atau ketik nama akunnya saja.</small></h4>
    <div class="grid-2 rata">${SOSMED.map(([k, n, c]) => `<label class="isian"><span class="lbl-ik"><i class="sm sm-${k}">${n.slice(0, 1)}</i>${n}</span><input data-toko="profil_${k}" data-sosmed="${k}" maxlength="120" placeholder="${c}" value="${esc(t['profil_' + k] || '')}"></label>`).join('')}</div>`);
  const bayar = panel('bayar', 'Pembayaran & WhatsApp', 'Muncul ke pembeli setelah mengirim pesanan. Cukup satu cara bayar, makin banyak makin mudah.', `
    ${kartuMidtrans()}
    <div class="metode-kartu"><div class="mk-kepala">${ik('wa')}<b>WhatsApp penjualan</b>${nomorWa(t.whatsapp) ? '<span class="chip hijau">Aktif</span>' : '<span class="chip kuning">Wajib</span>'}</div>
      <label class="isian"><span class="lbl-ik">${ik('wa')}Nomor WhatsApp</span><input data-toko="whatsapp" maxlength="20" inputmode="tel" placeholder="08xx atau 628xx" value="${esc(t.whatsapp || '')}"></label></div>
    <div class="metode-kartu"><div class="mk-kepala">${ik('jam')}<b>Perpanjangan sementara</b>${Number(t.perpanjang_sementara_hari) > 0 ? `<span class="chip hijau">${Number(t.perpanjang_sementara_hari)} hari</span>` : '<span class="chip abu">Mati</span>'}</div>
      <label class="isian"><span class="lbl-ik">${ik('jam')}Saat pembeli mengirim bukti transfer perpanjangan</span><select data-toko="perpanjang_sementara_hari">${[[0, 'Mati, tunggu dicek dulu'], [1, 'Tambah 1 hari sementara'], [2, 'Tambah 2 hari sementara'], [3, 'Tambah 3 hari sementara'], [5, 'Tambah 5 hari sementara'], [7, 'Tambah 7 hari sementara']].map(([v, l]) => `<option value="${v}"${Number(t.perpanjang_sementara_hari || 0) === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <small>Hanya untuk perpanjangan yang masa aktifnya tinggal sedikit atau sudah habis. Begitu ditandai lunas, perpanjangan dihitung dari tanggal habis aslinya, jadi tidak dobel. Kalau pesanan dibatalkan, masa aktif kembali seperti semula.</small></label></div>
    <div class="metode-kartu"><div class="mk-kepala">${ik('bank')}<b>Transfer bank</b>${t.bank && t.rekening && t.atas_nama ? '<span class="chip hijau">Lengkap</span>' : ''}</div>
      <div class="grid-2 rata">
        <label class="isian"><span class="lbl-ik">${ik('bank')}Nama bank</span><input data-toko="bank" maxlength="40" placeholder="mis. BCA" value="${esc(t.bank || '')}"></label>
        <label class="isian"><span class="lbl-ik">${ik('kartu')}Nomor rekening</span><span class="isian-mata"><input data-toko="rekening" type="${REK_TAMPIL ? 'text' : 'password'}" autocomplete="off" maxlength="30" inputmode="numeric" value="${esc(t.rekening || '')}"><button type="button" class="ikon-kecil" data-lihat-rek aria-label="${REK_TAMPIL ? 'Sembunyikan' : 'Tampilkan'} nomor">${ik(REK_TAMPIL ? 'gembok' : 'mata')}</button></span>${t.rekening ? `<small>Tersimpan: ••• ${esc(String(t.rekening).replace(/\D/g, '').slice(-4))}</small>` : ''}</label>
        <label class="isian"><span class="lbl-ik">${ik('orang')}Nama pemilik rekening</span><input data-toko="atas_nama" maxlength="60" value="${esc(t.atas_nama || '')}"></label>
        <label class="isian"><span class="lbl-ik">${ik('catatan')}Catatan pembayaran (opsional)</span><input data-toko="catatan" maxlength="300" placeholder="mis. Kode aktivasi dikirim maks. 1×24 jam" value="${esc(t.catatan || '')}"></label>
      </div></div>
    <div class="metode-kartu"><div class="mk-kepala">${ik('dompet')}<b>E-wallet</b>${EWALLET.some(([k]) => ew[k]) ? `<span class="chip hijau">${EWALLET.filter(([k]) => ew[k]).length} aktif</span>` : '<span class="chip abu">Opsional</span>'}</div>
      <div class="grid-2 rata">${EWALLET.map(([k, n]) => `<label class="isian"><span class="lbl-ik"><i class="ew ew-${k}">${n.slice(0, 1)}</i>Nomor ${n}</span><input data-ew="${k}" maxlength="20" inputmode="tel" placeholder="08xx" value="${esc(ew[k] || '')}"></label>`).join('')}
      <label class="isian"><span class="lbl-ik">${ik('orang')}Nama akun e-wallet</span><input data-ew="atas_nama" maxlength="60" placeholder="Nama yang muncul saat transfer" value="${esc(ew.atas_nama || '')}"></label></div></div>
    <div class="metode-kartu"><div class="mk-kepala">${ik('qr')}<b>QRIS</b>${t.qris ? '<span class="chip hijau">Terpasang</span>' : '<span class="chip abu">Opsional</span>'}</div>
      <div class="qris-atur"><div class="qris-pratinjau">${t.qris ? `<img src="${esc(t.qris)}" alt="QRIS">` : `${ik('qr')}<small class="redup">Belum ada QRIS</small>`}</div>
      <div class="atur-kolom"><div class="baris-tombol" style="margin:0"><label class="btn btn-utama">${ik('gambar')}${t.qris ? 'Ganti QRIS' : 'Unggah QRIS'}<input type="file" accept="image/png,image/jpeg,image/webp" data-unggah-qris hidden></label>${t.qris ? `<button type="button" class="btn btn-bahaya" data-hapus-qris>${ik('silang')}Hapus QRIS</button>` : ''}</div>
      <small class="redup">Foto/tangkapan layar QRIS dari bank atau aplikasi kasir. Potong supaya kodenya jelas.</small></div></div></div>`);
  const pkt = panel('paket', 'Paket & harga', 'Isi Harga coret untuk menampilkan diskon. Matikan saklar untuk menyembunyikan paket dari website.', `${paket}<small class="redup">Tambah produk atau paket baru lewat menu <a href="#produk">Produk</a>.</small>`);
  const d = { toko: { ...t, ewallet: ew }, paket: T.paket || [] }, cek = kesiapanToko(d), n = cek.filter((c) => c[2]).length;
  const tab = `<div class="tab-pesan tab-toko" role="tablist">${TAB_TOKO_DAFTAR.map(([k, l, i]) => `<button type="button" role="tab" data-toko-tab="${k}" aria-selected="${k === TAB_TOKO}">${ik(i)}<span>${l}</span></button>`).join('')}</div>`;
  return `<div class="toko-v2${TAB_TOKO === 'voucher' ? ' tab-voucher' : ''}">
    <div class="toko-atas">
      <div class="toko-status ${t.buka ? 'buka' : ''}"><span class="ts-ik">${ik(t.buka ? 'centang' : 'gembok')}</span><div class="ts-teks"><b>${t.buka ? 'Toko dibuka' : 'Toko masih tutup'}</b><small>${t.buka ? 'Website menampilkan harga, form pesanan, rekening, e-wallet dan QRIS.' : 'Website hanya menampilkan "Segera hadir" dan tombol WhatsApp. Harga dan rekening disembunyikan.'}</small></div><label class="saklar besar" title="Buka/tutup toko"><input type="checkbox" data-toko="buka"${t.buka ? ' checked' : ''}><span></span></label></div>
      ${meterToko(cek, n, Math.round((n / cek.length) * 100))}
    </div>
    ${tab}
    <div class="toko-tata"><div class="toko-panel-wrap kartu">${identitas}${profil}${bayar}${pkt}${panelSitus(panel)}</div>
      <aside class="toko-pratinjau${PRATINJAU_HP ? ' buka-hp' : ''}"><button type="button" class="tp-label" data-pratinjau-hp>${ik('mata')}Pratinjau website<span class="tp-hp-teks">${PRATINJAU_HP ? 'Sembunyikan' : 'Tampilkan'}</span></button><div id="pratinjauToko">${pratinjauToko(d)}</div></aside></div>
    <div class="toko-simpan-bar${TOKO_UBAH ? ' ubah' : ''}"><span class="tsb-teks"><i></i><span class="tsb-ubah">Ada perubahan yang belum disimpan</span><span class="tsb-aman">Semua perubahan tersimpan</span></span>
      <span class="baris-tombol" style="margin:0"><button type="button" class="btn btn-garis tsb-batal" data-toko-batal>${ik('silang')}Batalkan</button><a class="btn btn-garis" href="${esc(URL_TOKO)}${DEMO ? '?demo' : ''}" target="_blank" rel="noopener">${ik('web')}<span class="tsb-panjang">Lihat website</span></a><button type="button" class="btn btn-utama" data-toko-simpan>${ik('centang')}Simpan</button></span></div>
  </div>`;
}
// ---------------------------------------------------------------- V1.7.45: bayar otomatis (Midtrans)
let MT = null;
const URL_NOTIF_MT = `${SUPABASE_URL}/functions/v1/midtrans`;
async function muatMidtrans() {
  if (DEMO) { MT = MT || JSON.parse(localStorage.getItem('kgk-portal-mt-demo') || 'null') || { ada_server_key: false, produksi: false, aktif: false, transaksi_30_hari: 0, lunas_30_hari: 0 }; return MT; }
  const r = await sb.rpc('admin_status_midtrans'); if (r.error) throw new Error(r.error.message); return (MT = r.data);
}
function kartuMidtrans() {
  if (!MT) return `<div class="metode-kartu mt-kartu" id="mtKartu"><div class="mk-kepala">${ik('kartu')}<b>Bayar otomatis (Midtrans)</b></div><small class="redup">Memuat…</small></div>`;
  const m = MT, siap = m.ada_server_key;
  const status = m.aktif && siap ? '<span class="chip hijau">Aktif</span>' : siap ? '<span class="chip abu">Mati</span>' : '<span class="chip kuning">Belum diatur</span>';
  return `<div class="metode-kartu mt-kartu" id="mtKartu"><div class="mk-kepala">${ik('kartu')}<b>Bayar otomatis (Midtrans)</b>${status}${siap ? `<span class="chip ${m.produksi ? 'biru' : 'kuning'}">${m.produksi ? 'Produksi' : 'Uji coba'}</span>` : ''}</div>
    <p class="mt-info">Pembeli bayar lewat <b>QRIS, GoPay atau VA bank</b>. Begitu Midtrans mengonfirmasi uang masuk, pesanan lunas sendiri: <b>perpanjangan langsung menambah masa aktif</b>, dan pembelian baru langsung mendapat kode aktivasi lewat email. Transfer manual tetap tersedia.</p>
    <form id="formMt" data-mt>
      <div class="grid-2 rata">
        <label class="isian"><span class="lbl-ik">${ik('kunci')}Server Key</span><input name="server" type="password" autocomplete="new-password" class="mt-rahasia" spellcheck="false" placeholder="${siap ? 'Tersimpan …' + esc(m.server_key_akhir || '') + ' (kosongkan = tetap)' : 'Tempel Server Key dari Midtrans'}"><small>Dari tabel <b>Server Keys</b> (Generate server key). Sandbox diawali SB-Mid-server-. Disimpan di server, tidak pernah tampil lagi.</small></label>
        <label class="isian"><span class="lbl-ik">${ik('perisai')}Signature Secret Key</span><input name="signature" type="password" autocomplete="new-password" class="mt-rahasia" spellcheck="false" placeholder="${m.ada_signature_key ? 'Tersimpan …' + esc(m.signature_key_akhir || '') + ' (kosongkan = tetap)' : 'Tempel Signature Secret Key'}"><small>Baris paling atas di Access Keys (diawali Mid-server-). Untuk memastikan pemberitahuan lunas benar dari Midtrans.</small></label>
        <label class="isian"><span class="lbl-ik">${ik('kunci')}Client Key</span><input name="client" autocomplete="off" spellcheck="false" placeholder="SB-Mid-client-…" value="${esc(m.client_key || '')}"></label>
        <label class="isian"><span class="lbl-ik">${ik('server')}Mode</span><select name="produksi"><option value="0"${m.produksi ? '' : ' selected'}>Uji coba (Sandbox), uang bohongan</option><option value="1"${m.produksi ? ' selected' : ''}>Produksi, uang sungguhan</option></select></label>
        <label class="isian mt-saklar"><span class="lbl-ik">${ik('web')}Di website</span><span class="mt-cek"><input type="checkbox" name="aktif"${m.aktif ? ' checked' : ''}> Tampilkan tombol <b>Bayar otomatis</b></span></label>
      </div>
      <div class="mt-notif"><span class="lbl-ik">${ik('denyut')}Notification URL</span><code>${esc(URL_NOTIF_MT)}</code><button type="button" class="btn btn-garis kecil" data-salin="${esc(URL_NOTIF_MT)}">${ik('salin')}Salin</button>
        <small class="redup">Tempel di Midtrans › Settings › Payment › Notification URL. Sistem juga mengirim alamat ini di tiap transaksi.</small></div>
      ${siap ? `<small class="redup">30 hari terakhir: ${Number(m.transaksi_30_hari || 0)} transaksi dibuat, ${Number(m.lunas_30_hari || 0)} lunas otomatis.</small>` : ''}
      <div class="baris-tombol"><button type="submit" class="btn btn-utama">${ik('centang')}Simpan Midtrans</button><button type="button" class="btn btn-garis" data-mt-tes${siap ? '' : ' disabled'}>${ik('denyut')}Tes koneksi</button></div>
      <p class="mt-hasil" data-mt-hasil aria-live="polite"></p>
    </form></div>`;
}
async function gambarMidtrans() {
  const el = $('#mtKartu'); if (!el) return;
  try { await muatMidtrans(); } catch (er) { el.innerHTML = `<div class="mk-kepala">${ik('kartu')}<b>Bayar otomatis (Midtrans)</b></div><small class="teks-merah">${esc(er.message)}</small>`; return; }
  const baru = $('#mtKartu'); if (baru) baru.outerHTML = kartuMidtrans();
}
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'formMt') return;
  e.preventDefault();
  const f = e.target, hasil = f.querySelector('[data-mt-hasil]'), isi = { p_server_key: f.server.value.trim(), p_client_key: f.client.value.trim(), p_produksi: f.produksi.value === '1', p_aktif: f.aktif.checked, p_signature_key: f.signature.value.trim() };
  if (isi.p_server_key && /\s/.test(isi.p_server_key)) { hasil.textContent = 'Server Key tidak boleh berisi spasi. Salin ulang dari Midtrans.'; return; }
  if (isi.p_server_key && !isi.p_produksi && /^Mid-server-/.test(isi.p_server_key)) { hasil.textContent = 'Itu sepertinya Signature Secret Key. Server Key Sandbox ada di tabel Server Keys (Generate server key) dan diawali SB-Mid-server-. Signature Secret Key tempel di kolom di bawahnya.'; return; }
  if (isi.p_signature_key && /^SB-Mid-server-/.test(isi.p_signature_key)) { hasil.textContent = 'Itu Server Key, bukan Signature Secret Key. Signature Secret Key ada di baris paling atas halaman Access Keys.'; return; }
  if (isi.p_server_key && isi.p_produksi && /^SB-/.test(isi.p_server_key)) { hasil.textContent = 'Server Key ini untuk Sandbox (diawali SB-), padahal mode Produksi.'; return; }
  try {
    if (DEMO) { MT = { ...MT, ada_server_key: MT.ada_server_key || !!isi.p_server_key, server_key_akhir: isi.p_server_key ? isi.p_server_key.slice(-4) : MT.server_key_akhir, client_key: isi.p_client_key, ada_signature_key: MT.ada_signature_key || !!isi.p_signature_key, signature_key_akhir: isi.p_signature_key ? isi.p_signature_key.slice(-4) : MT.signature_key_akhir, produksi: isi.p_produksi, aktif: isi.p_aktif && (MT.ada_server_key || !!isi.p_server_key) }; localStorage.setItem('kgk-portal-mt-demo', JSON.stringify(MT)); }
    else { const r = await sb.rpc('admin_simpan_midtrans', isi); if (r.error) throw new Error(r.error.message); MT = r.data; }
    $('#mtKartu').outerHTML = kartuMidtrans(); toast('Pengaturan Midtrans disimpan.');
  } catch (er) { hasil.textContent = er.message; }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-mt-tes]'); if (!b) return;
  const hasil = $('#formMt [data-mt-hasil]'); b.disabled = true; hasil.textContent = 'Menghubungi Midtrans…'; hasil.className = 'mt-hasil';
  try {
    let d;
    if (DEMO) d = { ok: true, pesan: 'Mode demo: tes koneksi tidak benar-benar menghubungi Midtrans.' };
    else {
      const { data } = await sb.auth.getSession();
      const r = await fetch(URL_NOTIF_MT, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + (data.session && data.session.access_token), 'Content-Type': 'application/json' }, body: JSON.stringify({ aksi: 'tes' }) });
      d = await r.json().catch(() => ({ ok: false, pesan: 'Fungsi server Midtrans belum terpasang.' }));
    }
    hasil.textContent = (d.ok ? '✓ ' : '') + (d.pesan || (d.ok ? 'Terhubung.' : 'Gagal.')); hasil.className = 'mt-hasil ' + (d.ok ? 'teks-hijau' : 'teks-merah');
  } catch (er) { hasil.textContent = 'Gagal: ' + er.message; hasil.className = 'mt-hasil teks-merah'; }
  b.disabled = false;
});

function tokoGambar(ubah) { if (ubah === true && $('#formToko .toko-v2')) { const d = ambilToko(); S.toko = { ...S.toko, toko: { ...S.toko.toko, ...d.toko }, paket: S.toko.paket.map((x, n) => ({ ...x, ...d.paket[n] })) }; } if (ubah != null) TOKO_UBAH = ubah; if (!TOKO_UBAH && S.toko) TOKO_ASLI = salinToko(S.toko); $('#formToko').innerHTML = isiToko(); const v = $('#formVoucher'); if (v) v.hidden = TAB_TOKO !== 'voucher'; }
let tokoTunda = 0;
document.addEventListener('input', (e) => { if (!e.target.closest('#formToko') || e.target.type === 'file' || e.target.closest('[data-mt]')) return; TOKO_UBAH = true; clearTimeout(tokoTunda); tokoTunda = setTimeout(segarkanTokoLangsung, 150); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-toko-tab]'); if (!b || !b.closest('#formToko')) return;
  TAB_TOKO = b.dataset.tokoTab;
  document.querySelectorAll('#formToko [data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== TAB_TOKO; });
  document.querySelectorAll('#formToko .tab-toko [data-toko-tab]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.tokoTab === TAB_TOKO)));
  $('#formToko .toko-v2').classList.toggle('tab-voucher', TAB_TOKO === 'voucher');
  const v = $('#formVoucher'); if (v) v.hidden = TAB_TOKO !== 'voucher';
  if (!b.closest('.tab-toko')) $('#formToko .tab-toko').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-salin-link-toko]')) { try { await navigator.clipboard.writeText(URL_TOKO.replace(/beli\.html$/, '')); toast('Link website disalin.'); } catch (_) { toast('Gagal menyalin link.', true); } return; }
  if (!e.target.closest('#formToko')) return;
  if (e.target.closest('[data-toko-batal]')) { if (TOKO_ASLI) S.toko = salinToko(TOKO_ASLI); SITUS = null; tokoGambar(false); return toast('Perubahan dibatalkan.'); }
  if (e.target.closest('[data-lihat-rek]')) { REK_TAMPIL = !REK_TAMPIL; const i = $('#formToko [data-toko="rekening"]'); i.type = REK_TAMPIL ? 'text' : 'password'; e.target.closest('[data-lihat-rek]').innerHTML = ik(REK_TAMPIL ? 'gembok' : 'mata'); return; }
  const g = e.target.closest('[data-paket-geser]');
  if (g) { const [n, arah] = g.dataset.paketGeser.split(':').map(Number); tokoGambar(true); const P = S.toko.paket, pr = (P[n].produk || 'kgk-basic'); let m = n + arah; while (m >= 0 && m < P.length && (P[m].produk || 'kgk-basic') !== pr) m += arah; if (m < 0 || m >= P.length) return; [P[n], P[m]] = [P[m], P[n]]; TOKO_UBAH = true; tokoGambar(); return; }
  if (e.target.closest('[data-pratinjau-hp]')) { PRATINJAU_HP = !PRATINJAU_HP; const a = $('#formToko .toko-pratinjau'); a.classList.toggle('buka-hp', PRATINJAU_HP); a.querySelector('.tp-hp-teks').textContent = PRATINJAU_HP ? 'Sembunyikan' : 'Tampilkan'; return; }
});
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#toko') && TOKO_UBAH) { if (TOKO_ASLI) S.toko = salinToko(TOKO_ASLI); SITUS = null; TOKO_UBAH = false; toast('Perubahan Website & Toko yang belum disimpan dibuang.', true); } });
window.addEventListener('beforeunload', (e) => { if (TOKO_UBAH && $('#formToko')) { e.preventDefault(); e.returnValue = ''; } });
function ambilToko() {
  const f = $('#formToko'), v = (k) => (f.querySelector(`[data-toko="${k}"]`) || {}).value || '';
  const toko = { buka: f.querySelector('[data-toko="buka"]').checked, bank: v('bank').trim(), rekening: v('rekening').trim(), atas_nama: v('atas_nama').trim(), whatsapp: v('whatsapp').trim(), catatan: v('catatan').trim(), perpanjang_sementara_hari: Number(v('perpanjang_sementara_hari')) || 0, nama_website: v('nama_website').trim(), slogan_website: v('slogan_website').trim(), ...Object.fromEntries(['profil_pengelola', 'profil_peran', 'profil_kota', 'profil_sejak', 'profil_email', 'profil_teks'].map((k) => [k, v(k).trim()])), ...Object.fromEntries(SOSMED.map(([k]) => ['profil_' + k, akunSosmed(k, v('profil_' + k))])), profil_foto: S.toko.toko?.profil_foto || null, qris: S.toko.toko?.qris || null, ewallet: Object.fromEntries([...EWALLET.map(([k]) => k), 'atas_nama'].map((k) => [k, ((f.querySelector(`[data-ew="${k}"]`) || {}).value || '').trim()])) };
  const paket = (S.toko.paket || []).map((x, n) => ({ kode: x.kode, nama: f.querySelector(`[data-paket-nama="${n}"]`).value.trim(), harga_rp: Number(String(f.querySelector(`[data-paket-harga="${n}"]`).value).replace(/[^0-9]/g, '') || 0), aktif: f.querySelector(`[data-paket-aktif="${n}"]`).checked, harga_coret: Number(String(f.querySelector(`[data-paket-coret="${n}"]`).value).replace(/[^0-9]/g, '') || 0) || null, label_promo: f.querySelector(`[data-paket-label="${n}"]`).value.trim(), keterangan: f.querySelector(`[data-paket-ket="${n}"]`).value.trim(), urutan: (S.toko.paket.slice(0, n).filter((y) => (y.produk || 'kgk-basic') === (x.produk || 'kgk-basic')).length + 1) * 10 }));
  return { toko, paket };
}
// V1.7.18: akun media sosial. Link yang ditempel diubah jadi nama akun saja.
const SOSMED = [['instagram', 'Instagram', 'mis. instagram.com/kgkpro atau kgkpro'], ['tiktok', 'TikTok', 'mis. tiktok.com/@kgkpro atau kgkpro'], ['facebook', 'Facebook', 'mis. facebook.com/kgkpro atau kgkpro'], ['youtube', 'YouTube', 'mis. youtube.com/@kgkpro atau kgkpro']];
function akunSosmed(k, x) {
  let a = String(x || '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.|m\.)/i, '');
  a = a.replace(/^(instagram\.com|tiktok\.com|facebook\.com|fb\.com|youtube\.com)\//i, '').replace(/^@/, '');
  a = a.split(/[/?#]/)[0].replace(/^@/, '');
  return a.replace(k === 'instagram' || k === 'tiktok' ? /[^A-Za-z0-9._]/g : /[^A-Za-z0-9._-]/g, '').slice(0, k === 'facebook' ? 60 : k === 'youtube' ? 40 : 30);
}
// V1.7.17: foto profil persegi 400 px untuk bagian Tentang kami di website.
function kecilkanFotoProfil(file) {
  return new Promise((ok, gagal) => {
    if (file.size > 8e6) return gagal(new Error('Foto terlalu besar (maks 8 MB).'));
    const r = new FileReader();
    r.onerror = () => gagal(new Error('Foto tidak bisa dibaca.'));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => gagal(new Error('Format foto tidak didukung.'));
      img.onload = () => {
        const N = 400, c = document.createElement('canvas'), sisi = Math.min(img.width, img.height); c.width = N; c.height = N;
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N);
        g.drawImage(img, (img.width - sisi) / 2, (img.height - sisi) / 2, sisi, sisi, 0, 0, N, N);
        let d = c.toDataURL('image/jpeg', 0.88);
        if (d.length > 300000) d = c.toDataURL('image/jpeg', 0.7);
        if (d.length > 300000) return gagal(new Error('Foto masih terlalu besar.'));
        ok(d);
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
function kecilkanQris(file) {
  return new Promise((ok, gagal) => {
    if (file.size > 8e6) return gagal(new Error('Gambar terlalu besar (maks 8 MB).'));
    const r = new FileReader();
    r.onerror = () => gagal(new Error('Gambar tidak bisa dibaca.'));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => gagal(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const M = 900, s = Math.min(1, M / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        let d = c.toDataURL('image/png');
        for (const q of [0.92, 0.85, 0.75]) { if (d.length <= 400000) break; d = c.toDataURL('image/jpeg', q); }
        if (d.length > 400000) return gagal(new Error('QRIS masih terlalu besar. Potong gambarnya lebih kecil.'));
        ok(d);
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
document.addEventListener('change', async (e) => {
  const t = e.target;
  if (!t.closest('#formToko')) return;
  if (t.dataset.unggahProfil != null && t.files[0]) {
    try { const d = ambilToko(), q = await kecilkanFotoProfil(t.files[0]); S.toko = { ...S.toko, toko: { ...S.toko.toko, ...d.toko, profil_foto: q }, paket: S.toko.paket.map((x, n) => ({ ...x, ...d.paket[n] })) }; tokoGambar(true); toast('Foto siap. Tekan Simpan supaya tampil di website.'); } catch (er) { toast(er.message, true); }
    return;
  }
  if (t.dataset.unggahQris != null && t.files[0]) {
    try { const d = ambilToko(), q = await kecilkanQris(t.files[0]); S.toko = { ...S.toko, toko: { ...S.toko.toko, ...d.toko, qris: q }, paket: S.toko.paket.map((x, n) => ({ ...x, ...d.paket[n] })) }; tokoGambar(true); toast('QRIS siap. Tekan Simpan supaya berlaku.'); } catch (er) { toast(er.message, true); }
    return;
  }
  if (t.dataset.toko === 'buka' || t.dataset.toko === 'perpanjang_sementara_hari' || t.dataset.paketAktif != null) { const d = ambilToko(); S.toko = { ...S.toko, toko: { ...S.toko.toko, ...d.toko }, paket: S.toko.paket.map((x, n) => ({ ...x, ...d.paket[n] })) }; tokoGambar(true); }
});
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-hapus-profil]')) { const d = ambilToko(); S.toko = { ...S.toko, toko: { ...S.toko.toko, ...d.toko, profil_foto: null }, paket: S.toko.paket.map((x, n) => ({ ...x, ...d.paket[n] })) }; tokoGambar(true); return toast('Foto dihapus dari pratinjau. Tekan Simpan.'); }
  if (e.target.closest('[data-hapus-qris]')) { const d = ambilToko(); S.toko = { ...S.toko, toko: { ...S.toko.toko, ...d.toko, qris: null }, paket: S.toko.paket.map((x, n) => ({ ...x, ...d.paket[n] })) }; tokoGambar(true); return toast('QRIS dihapus dari pratinjau. Tekan Simpan.'); }
  const x = e.target.closest('[data-toko-simpan]');
  if (!x) return;
  const d = ambilToko();
  if (d.toko.buka && (!d.toko.whatsapp || ((!d.toko.bank || !d.toko.rekening || !d.toko.atas_nama) && !d.toko.qris && !EWALLET.some(([k]) => d.toko.ewallet[k])))) return toast('Isi WhatsApp, lalu rekening lengkap, e-wallet atau QRIS sebelum membuka toko.', true);
  x.disabled = true;
  try {
    if (DEMO) { let wa = d.toko.whatsapp.replace(/[^0-9]/g, ''); if (wa.startsWith('0')) wa = '62' + wa.slice(1); d.toko.whatsapp = wa; for (const [k] of EWALLET) d.toko.ewallet[k] = d.toko.ewallet[k].replace(/[^0-9]/g, ''); S.toko = { ...S.toko, toko: d.toko, paket: S.toko.paket.map((p, n) => ({ ...p, ...d.paket[n] })) }; localStorage.setItem('kgk-portal-toko-demo', JSON.stringify(S.toko)); }
    else { const r = await sb.rpc('admin_simpan_toko', { p: d }); if (r.error) throw new Error(r.error.message); S.toko = r.data; }
    await simpanSitus(); tokoGambar(false); $('#formVoucher').innerHTML = isiVoucher(); toast(DEMO ? 'Tersimpan di browser ini (mode demo).' : 'Toko & pembayaran disimpan.');
  } catch (er) { toast('Gagal simpan: ' + er.message, true); x.disabled = false; }
});
function isiPengaturan() {
  const d = DRAF, tm = d.tema || { nama: 'biru' };
  const identitas = `<div class="isi-kartu atur-identitas">
    <div class="logo-pratinjau">${d.logo ? `<img src="${esc(d.logo)}" alt="Logo">` : ik('klinik')}</div>
    <div class="atur-kolom">
      <div class="baris-tombol" style="margin:0"><label class="btn btn-utama">${ik('gambar')}Unggah logo<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" data-unggah-logo hidden></label>${d.logo ? `<button type="button" class="btn btn-bahaya" data-hapus-logo>${ik('silang')}Hapus logo</button>` : ''}</div>
      <small class="redup">PNG/JPG/WebP/SVG. Otomatis diperkecil jadi 160×160 piksel. Tampil di sebelah judul portal.</small>
      <label class="isian">Nama portal<input data-atur="nama_portal" maxlength="40" value="${esc(d.nama_portal)}"></label>
      <label class="isian">Keterangan di bawah nama<input data-atur="sub_judul" maxlength="60" value="${esc(d.sub_judul)}"></label>
    </div></div>`;
  const tema = `<div class="isi-kartu"><div class="tema-grid">${Object.entries(TEMA).map(([k, t]) => `<button type="button" class="tema-pilih" data-tema="${k}" aria-pressed="${tm.nama === k}"><span class="contoh" style="background:linear-gradient(135deg,${t.brand} 0 60%,${t.accent} 60%)"></span>${esc(t.label)}</button>`).join('')}
    <button type="button" class="tema-pilih" data-tema="kustom" aria-pressed="${tm.nama === 'kustom'}"><span class="contoh" style="background:conic-gradient(#e0566f,#d08a3c,#22a37a,#3284e8,#8b5cf6,#e0566f)"></span>Warna sendiri</button></div>
    ${tm.nama === 'kustom' ? `<div class="grid-2 rata" style="margin-top:12px"><label class="isian">Warna utama (header, menu)<input type="color" data-warna="brand" value="${esc(tm.brand || '#17345c')}"></label><label class="isian">Warna aksen (tombol, sorotan)<input type="color" data-warna="accent" value="${esc(tm.accent || '#3284e8')}"></label></div>` : ''}</div>`;
  const opsiIkon = (pilih) => Object.entries(PILIHAN_IKON).map(([k, l]) => `<option value="${k}"${k === pilih ? ' selected' : ''}>${l}</option>`).join('');
  const menu = `<div class="isi-kartu daftar-menu">${d.menu.map((m, n) => {
    const dasar = MENU_DASAR.find((x) => x.kunci === m.kunci), wajib = WAJIB_TAMPIL.includes(m.kunci);
    return `<div class="baris-menu${m.tampil || wajib ? '' : ' mati'}">
      <span class="ik">${ik(m.ikon)}</span>
      <label class="isian kecil">Ikon<select data-menu-ikon="${n}">${opsiIkon(m.ikon)}</select></label>
      <label class="isian kecil lebar"><span>Nama menu <small>· asli: ${esc(dasar.label)}</small></span><input data-menu-label="${n}" maxlength="24" value="${esc(m.label)}"></label>
      <label class="saklar" title="${wajib ? 'Menu ini selalu tampil' : 'Tampilkan menu'}"><input type="checkbox" data-menu-tampil="${n}"${m.tampil || wajib ? ' checked' : ''}${wajib ? ' disabled' : ''}><span></span>Tampil</label>
      <span class="urut"><button type="button" class="ikon-kecil" data-menu-naik="${n}" aria-label="Naikkan"${n === 0 ? ' disabled' : ''}>${ik('atas')}</button><button type="button" class="ikon-kecil" data-menu-turun="${n}" aria-label="Turunkan"${n === d.menu.length - 1 ? ' disabled' : ''}>${ik('bawahPanah')}</button></span>
    </div>`;
  }).join('')}<small class="redup">Di HP, 4 menu teratas tampil di bawah layar. Menu lainnya ada di tombol Menu.</small></div>`;
  const simpan = `<div class="atur-simpan"><button type="button" class="btn btn-garis" data-atur-reset>${ik('silang')}Kembalikan bawaan</button><button type="button" class="btn btn-garis" data-atur-batal>Batal</button><button type="button" class="btn btn-utama" data-atur-simpan>${ik('centang')}Simpan pengaturan</button></div>`;
  return `<div class="grid-2 rata">${kartu('gambar', 'Logo & nama portal', identitas)}${kartu('palet', 'Tema warna', tema)}</div>` + kartu('menu', 'Menu', menu, '', 'tegas') + simpan;
}
function gambarUlangAtur() { const f = $('#formAtur'); if (f) f.innerHTML = isiPengaturan(); terapkanCfg(DRAF); gambarMenuPratinjau(); }
function gambarMenuPratinjau() { const asli = CFG; CFG = DRAF; gambarMenu('pengaturan'); CFG = asli; }
function kecilkanGambar(file) {
  return new Promise((ok, gagal) => {
    if (file.size > 5e6) return gagal(new Error('Gambar terlalu besar (maks 5 MB).'));
    const r = new FileReader();
    r.onerror = () => gagal(new Error('Gambar tidak bisa dibaca.'));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => gagal(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const N = 160, c = document.createElement('canvas'); c.width = N; c.height = N;
        const s = Math.min(N / img.width, N / img.height), w = img.width * s, h = img.height * s;
        c.getContext('2d').drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
        ok(c.toDataURL('image/png'));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
document.addEventListener('input', (e) => {
  if (!DRAF || !e.target.closest('#formAtur')) return;
  const t = e.target;
  if (t.dataset.atur) { DRAF[t.dataset.atur] = t.value; terapkanCfg(DRAF); gambarMenuPratinjau(); }
  if (t.dataset.warna) { DRAF.tema = { ...DRAF.tema, nama: 'kustom', [t.dataset.warna]: t.value }; terapkanCfg(DRAF); }
  if (t.dataset.menuLabel != null) { DRAF.menu[+t.dataset.menuLabel].label = t.value; gambarMenuPratinjau(); }
});
document.addEventListener('change', async (e) => {
  if (!DRAF || !e.target.closest('#formAtur')) return;
  const t = e.target;
  if (t.dataset.menuIkon != null) { DRAF.menu[+t.dataset.menuIkon].ikon = t.value; gambarUlangAtur(); }
  if (t.dataset.menuTampil != null) { DRAF.menu[+t.dataset.menuTampil].tampil = t.checked; gambarUlangAtur(); }
  if (t.dataset.unggahLogo != null && t.files[0]) {
    try { DRAF.logo = await kecilkanGambar(t.files[0]); gambarUlangAtur(); } catch (er) { toast(er.message, true); }
  }
});
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-buka-laci]') || e.target.closest('#tombolMenu')) {
    if (matchMedia('(max-width:1100px)').matches || e.target.closest('[data-buka-laci]')) return bukaLaci(!document.body.classList.contains('laci-buka'));
    document.body.classList.toggle('lipat'); localStorage.setItem('kgk-portal-lipat', document.body.classList.contains('lipat') ? '1' : '');
    return;
  }
  if (e.target.closest('[data-tutup-laci]') || e.target.id === 'laci') return bukaLaci(false);
  if (e.target.closest('[data-keluar]')) return $('#tombolKeluar').click();
  if (!DRAF || !e.target.closest('#formAtur')) return;
  const b = (n) => e.target.closest(`[data-${n}]`);
  let x;
  if ((x = b('tema'))) { const k = x.dataset.tema; DRAF.tema = k === 'kustom' ? { nama: 'kustom', brand: DRAF.tema.brand || warnaTema(DRAF.tema).brand, accent: DRAF.tema.accent || warnaTema(DRAF.tema).accent } : { nama: k }; gambarUlangAtur(); }
  else if (b('hapus-logo')) { DRAF.logo = null; gambarUlangAtur(); }
  else if ((x = b('menu-naik'))) { const n = +x.dataset.menuNaik; [DRAF.menu[n - 1], DRAF.menu[n]] = [DRAF.menu[n], DRAF.menu[n - 1]]; gambarUlangAtur(); }
  else if ((x = b('menu-turun'))) { const n = +x.dataset.menuTurun; [DRAF.menu[n + 1], DRAF.menu[n]] = [DRAF.menu[n], DRAF.menu[n + 1]]; gambarUlangAtur(); }
  else if (b('atur-reset')) { DRAF = JSON.parse(JSON.stringify({ ...CFG_DASAR, menu: susunMenu(CFG_DASAR).map(({ kunci, label, ikon, tampil }) => ({ kunci, label, ikon, tampil })) })); gambarUlangAtur(); toast('Bawaan dipulihkan di pratinjau. Tekan Simpan untuk menerapkan.'); }
  else if (b('atur-batal')) { DRAF = null; terapkanCfg(); router(); }
  else if ((x = b('atur-simpan'))) {
    x.disabled = true;
    const isi = { nama_portal: (DRAF.nama_portal || '').trim() || 'Portal Bisnis', sub_judul: (DRAF.sub_judul || '').trim(), logo: DRAF.logo || null, tema: DRAF.tema, menu: DRAF.menu };
    try {
      if (!DEMO) { const r = await sb.rpc('admin_simpan_pengaturan', { p: isi }); if (r.error) throw new Error(r.error.message); }
      CFG = { ...CFG, ...isi }; simpanCfgLokal(CFG); terapkanCfg(); DRAF = null; await router(); toast(DEMO ? 'Tersimpan di browser ini (mode demo).' : 'Pengaturan disimpan untuk semua tim.');
    } catch (er) { toast('Gagal simpan: ' + er.message, true); x.disabled = false; }
  }
});

// ---------------------------------------------------------------- panel header (cari, notifikasi, akun)
function gambarNotif() {
  const w = S ? peringatan() : [];
  const L = $('#lencanaNotif'); L.hidden = !w.length; L.textContent = w.length > 9 ? '9+' : w.length;
  $('#daftarNotif').innerHTML = w.length ? w.map((x) => `<a class="notif-item ${x.jenis}" href="${x.ke}"><span class="ik">${ik(x.ik)}</span><span><b>${esc(x.judul)}</b><small>${esc(x.teks)}</small></span></a>`).join('') : '<div class="kosong" style="padding:18px">Tidak ada notifikasi.</div>';
}
function cari(q) {
  q = q.trim().toLowerCase();
  const menu = menuTampil().filter((m) => !q || m.label.toLowerCase().includes(q)).map((m) => `<a href="#${m.kunci}"><span class="ik">${ik(m.ikon)}</span><span><b>${esc(m.label)}</b><small>Menu</small></span></a>`);
  const kl = q && S ? S.klinik.filter((k) => (k.nama + ' ' + (k.kota || '') + ' ' + (k.pemilik || '')).toLowerCase().includes(q)).slice(0, 8).map((k) => `<a href="#klinik/${esc(k.id)}"><span class="ik">${ik('klinik')}</span><span><b>${esc(k.nama)}</b><small>${esc(k.kota || '')}</small></span></a>`) : [];
  $('#hasilCari').innerHTML = [...kl, ...menu].join('') || '<div class="kosong" style="padding:14px">Tidak ditemukan.</div>';
}
function tutupPanel(kecuali) {
  [['panelCari', 'tombolCari'], ['panelNotif', 'tombolNotif'], ['menuAkun', 'tombolAkun']].forEach(([p, t]) => { if (p !== kecuali) { $('#' + p).hidden = true; $('#' + t).setAttribute('aria-expanded', 'false'); } });
}
function bukaPanel(p, t) {
  const buka = $('#' + p).hidden; tutupPanel(p);
  $('#' + p).hidden = !buka; $('#' + t).setAttribute('aria-expanded', String(buka));
  return buka;
}
document.addEventListener('click', (e) => {
  if (e.target.closest('#tombolCari')) { if (bukaPanel('panelCari', 'tombolCari')) { cari($('#isianCari').value); $('#isianCari').focus(); } return; }
  if (e.target.closest('#tombolNotif')) { gambarNotif(); bukaPanel('panelNotif', 'tombolNotif'); return; }
  if (e.target.closest('#tombolAkun')) { bukaPanel('menuAkun', 'tombolAkun'); return; }
  if (e.target.closest('.panel-atas a')) { tutupPanel(); return; }
  if (!e.target.closest('.panel-atas')) tutupPanel();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { tutupPanel(); bukaLaci(false); } });
document.addEventListener('input', (e) => { if (e.target.id === 'isianCari') cari(e.target.value); });

// tombol intip sandi untuk semua kolom sandi
function pasangIntip(akar = document) {
  akar.querySelectorAll('input[type=password]:not([data-intip])').forEach((inp) => {
    inp.dataset.intip = '1';
    const w = document.createElement('span'); w.className = 'sandi-bungkus';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'intip'; b.setAttribute('aria-label', 'Lihat sandi'); b.innerHTML = ik('mata');
    b.onclick = () => { const lihat = inp.type === 'password'; inp.type = lihat ? 'text' : 'password'; b.innerHTML = ik(lihat ? 'mataTutup' : 'mata'); b.setAttribute('aria-label', lihat ? 'Sembunyikan sandi' : 'Lihat sandi'); };
    w.appendChild(b);
  });
}
new MutationObserver(() => pasangIntip()).observe(document.getElementById('isi'), { childList: true, subtree: true });

// ---------------------------------------------------------------- aksi
// V1.7.5: jendela konfirmasi bertema (pengganti confirm() bawaan browser).
function tanya({ judul, teks, ya = 'Ya, lanjutkan', ikon = 'centang', bahaya = false }) {
  return new Promise((selesai) => {
    const d = document.createElement('dialog'); d.className = 'tanya';
    d.innerHTML = `<form method="dialog"><div class="tanya-kepala">${ik(bahaya ? 'silang' : ikon)}<h2>${esc(judul)}</h2></div><p>${esc(teks)}</p>
      <div class="baris-tombol"><button class="btn btn-garis" value="batal">Batal</button><button class="btn ${bahaya ? 'btn-merah' : 'btn-utama'}" value="ya">${ik(ikon)}${esc(ya)}</button></div></form>`;
    document.body.appendChild(d);
    d.addEventListener('close', () => { selesai(d.returnValue === 'ya'); d.remove(); });
    d.addEventListener('click', (e) => { if (e.target === d) d.close('batal'); });
    d.showModal(); d.querySelector('button[value=ya]').focus();
  });
}
function toast(teks, galat = false) {
  const t = $('#toast'); t.textContent = teks; t.className = 'toast' + (galat ? ' galat' : ''); t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 4000);
}
// V1.7.4: pesan siap kirim ke pembeli berisi link Halaman Pemasangan + kode (alamat dari rilis_info).
let PEMASANG_URL = '';
async function muatPemasangUrl() {
  if (DEMO || PEMASANG_URL) return;
  try { const r = await sb.rpc('rilis_info', { p_produk: 'kgk-basic' }); if (r.data && /^https:\/\/script\.google\.com\//.test(r.data.pemasang_url || '')) PEMASANG_URL = r.data.pemasang_url; } catch { /* abaikan */ }
}
function pesanPemasangan(k) {
  const url = DEMO ? 'https://script.google.com/macros/s/CONTOH-PEMASANG/exec' : PEMASANG_URL;
  if (!url) return '';
  const link = (DEMO ? url : 'https://kgkproduction.my.id/pasang/') + '?kode=' + encodeURIComponent(k.kode); // V1.7.15: link domain sendiri, diteruskan ke Apps Script
  const teks = `Halo ${k.klinik}, terima kasih sudah membeli KGK Pro Dental.\n\nCara memasang (± 3 menit):\n1. Buka link ini di laptop/HP, masuk dengan Gmail klinik: ${link}\n2. Ikuti langkah di layar sampai muncul "Buka aplikasi saya".\n3. Di aplikasi, tekan Siapkan Klinik dan masukkan kode ini: ${k.kode}\n\nKode berlaku sampai ${tglJam(k.berlaku_sampai)}. Butuh bantuan? Balas pesan ini.`;
  return `<button class="btn btn-kaca" data-salin="${esc(teks)}">${ik('wa')}Salin pesan untuk pembeli</button>`;
}
async function rpc(nama, arg) {
  if (DEMO) throw new Error('Mode demo: aksi tidak disimpan.');
  const r = await sb.rpc(nama, arg);
  if (r.error) throw new Error(r.error.message);
  return r.data;
}
document.addEventListener('click', async (e) => {
  const tr = e.target.closest('tr[data-ke], .kl-kartu[data-ke]');
  if (tr && !e.target.closest('a,button')) { location.hash = tr.dataset.ke; return; }
  const sp = e.target.closest('[data-saring-pesan]');
  if (sp) { PESAN_SARING = sp.dataset.saringPesan; await router(); pilihTabPesanan('semua'); return; }
  if (e.target.closest('[data-reset-saring]')) { PESAN_WAKTU = 'SEMUA'; PESAN_PAKET = ''; await router(); pilihTabPesanan('semua'); return; }
  if (e.target.closest('[data-kode-manual]')) { await dialogKodeManual(); return; }
  const sk = e.target.closest('[data-saring-kode]');
  if (sk) { KODE_SARING = sk.dataset.saringKode; await router(); pilihTabPesanan('kode'); return; }
  const cp = e.target.closest('[data-cek-pilih]');
  if (cp) { CEK_ID = cp.dataset.cekPilih; await router(); pilihTabPesanan('cek'); return; }
  if (e.target.closest('[data-csv-pesanan]')) {
    const kol = ['nomor', 'dibuat_pada', 'status', 'nama_klinik', 'nama_pemilik', 'kota', 'whatsapp', 'email', 'produk', 'paket', 'periode', 'harga_rp', 'voucher', 'diskon_rp', 'lunas_pada', 'catatan'];
    const sel = (v) => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const csv = '\ufeff' + [kol.join(','), ...PESAN_TAMPIL.map((r) => kol.map((k) => sel(r[k])).join(','))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'pesanan-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return;
  }
  const bp = e.target.closest('[data-batal-pesanan]');
  if (bp) {
    const ps = S.pesanan.find((x) => x.id === bp.dataset.batalPesanan);
    const jw = await dialogTolak(ps); if (!jw) return;
    if (jw.kabari && ps && ps.jenis === 'COBA') bukaWa(nomorWa(ps.whatsapp), `Halo ${ps.nama_pemilik || ''}, terima kasih sudah tertarik mencoba ${namaProduk(ps.produk)}. Mohon maaf, permintaan masa coba ${ps.nomor} belum bisa kami setujui karena: ${jw.alasan}. Balas pesan ini bila ada pertanyaan. Tim KGK`);
    else if (jw.kabari && ps) bukaWa(nomorWa(ps.whatsapp), `Halo ${ps.nama_pemilik || ''}, mohon maaf pesanan ${ps.nomor} (${namaProduk(ps.produk)}) kami batalkan karena: ${jw.alasan}. Bila sudah transfer, balas pesan ini dengan bukti bayar supaya kami cek ulang. Terima kasih. Tim KGK`);
    bp.disabled = true;
    try { if (!DEMO) await rpc('admin_batal_pesanan', { p_pesanan: bp.dataset.batalPesanan, p_alasan: jw.alasan }); else if (ps) { ps.status = 'BATAL'; ps.catatan = jw.alasan; } toast('Pesanan ditolak: ' + jw.alasan); if (!DEMO) await muat(); await router(); pilihTabPesanan('cek'); } catch (er) { toast(er.message, true); bp.disabled = false; }
    return;
  }
  // V1.7.38: setujui masa coba, hubungkan pesanan ke klinik lama, buat tagihan.
  const bc = e.target.closest('[data-beri-coba]');
  if (bc) {
    const ps = S.pesanan.find((x) => x.id === bc.dataset.beriCoba); if (!ps) return;
    const hari = hariCobaProduk(ps.produk);
    if (!(await tanya({ judul: 'Beri masa coba?', teks: `${ps.nama_klinik} (${ps.nama_pemilik}) didaftarkan sebagai klinik Masa coba ${hari} hari, sampai ${tgl(new Date(Date.now() + hari * 864e5))}. Kode aktivasi dibuat dan dikirim ke ${ps.email}.`, ya: 'Ya, beri masa coba', ikon: 'kunci' }))) return;
    bc.disabled = true;
    try {
      let kodeHtml = '';
      if (DEMO) {
        const id = 'k' + (S.klinik.length + 1), sampai = new Date(Date.now() + hari * 864e5).toISOString().slice(0, 10);
        S.klinik.push({ id, nama: ps.nama_klinik, kota: ps.kota, nama_pemilik: ps.nama_pemilik, whatsapp: ps.whatsapp, email: ps.email, paket: 'DEMO', produk: ps.produk, aktif_sampai: sampai, status_lisensi: 'AKTIF', instalasi_id: null, dibuat_pada: new Date().toISOString() });
        Object.assign(ps, { status: 'LUNAS', lunas_pada: new Date().toISOString(), klinik_id: id, catatan: 'Masa coba ' + hari + ' hari' });
        const k = { id: 'c' + (S.kode.length + 1), klinik_id: id, akhiran: 'CB14', dibuat_pada: new Date().toISOString(), berlaku_sampai: new Date(Date.now() + 14 * 864e5).toISOString(), dipakai_pada: null, dicabut_pada: null };
        S.kode.unshift(k); kodeHtml = kartuKodeBaru({ ...k, kode: 'KGK-DEMO12-CONTOH-ABCDEF-12CB', klinik: ps.nama_klinik }, { ok: true, ke: ps.email });
      } else {
        const h = await rpc('admin_beri_coba', { p_pesanan: ps.id });
        await muatPemasangUrl();
        const k = await rpc('admin_buat_kode', { p_klinik: h.klinik_id, p_bulan: null, p_hari_berlaku: 14 });
        kodeHtml = kartuKodeBaru(k, await kirimEmailKode(k.id));
        await muat();
      }
      await router(); pilihTabPesanan('kode'); $('#kodeBaru').innerHTML = kodeHtml;
      toast('Masa coba diberikan. Kode aktivasi dibuat.');
    } catch (er) { toast(er.message, true); bc.disabled = false; }
    return;
  }
  const hb = e.target.closest('[data-hubungkan]');
  if (hb) {
    const [pid, kid] = hb.dataset.hubungkan.split('|'), ps = S.pesanan.find((x) => x.id === pid), kl = S.klinik.find((x) => x.id === kid);
    if (!ps || !kl || !(await tanya({ judul: 'Hubungkan ke klinik lama?', teks: `Pesanan ${ps.nomor} akan memperbarui ${kl.nama} (${jenisLisensi(kl.paket)}) setelah lunas. Tidak ada klinik atau kode aktivasi baru.`, ya: 'Hubungkan', ikon: 'klinik' }))) return;
    hb.disabled = true;
    try {
      if (DEMO) Object.assign(ps, { klinik_id: kl.id, jenis: kl.paket === 'LITE' ? 'UPGRADE' : kl.paket === 'DEMO' ? 'BELI' : 'PERPANJANG' });
      else { await rpc('admin_hubungkan_pesanan', { p_pesanan: pid, p_klinik: kid }); await muat(); }
      CEK_ID = pid; await router(); pilihTabPesanan('cek'); toast('Pesanan dihubungkan ke ' + kl.nama + '.');
    } catch (er) { toast(er.message, true); hb.disabled = false; }
    return;
  }
  const tg = e.target.closest('[data-tagihan]');
  if (tg) { const kl = S.klinik.find((x) => x.id === tg.dataset.tagihan); if (kl) dialogTagihan(kl); return; }
  const ap = e.target.closest('[data-aktif-pesanan]');
  if (ap) {
    ap.disabled = true;
    try { if (!DEMO) await rpc('admin_aktifkan_pesanan', { p_pesanan: ap.dataset.aktifPesanan }); else { const ps = S.pesanan.find((x) => x.id === ap.dataset.aktifPesanan); if (ps) { ps.status = 'BARU'; ps.catatan = null; } } toast('Pesanan aktif lagi dan masuk antrean Cek Pembayaran.'); if (!DEMO) await muat(); await router(); pilihTabPesanan('cek'); } catch (er) { toast(er.message, true); ap.disabled = false; }
    return;
  }
  const cabut = e.target.closest('[data-cabut]');
  if (cabut) {
    if (!(await tanya({ judul: 'Cabut kode ini?', teks: 'Kode yang dicabut tidak bisa dipakai lagi.', ya: 'Cabut kode', bahaya: true }))) return;
    try { await rpc('admin_cabut_kode', { p_kode: cabut.dataset.cabut }); toast('Kode dicabut.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  const tok = e.target.closest('[data-token]');
  if (tok) {
    tok.disabled = true;
    try {
      const h = await rpc('admin_buat_token_bantuan', { p_akses: tok.dataset.token });
      document.querySelector(`[data-hasil="${tok.dataset.token}"]`).innerHTML = `<div class="hero" style="margin-top:12px;padding:18px"><span class="pil">${ik('kunci')}Token sekali pakai · hangus ${jamMenit(h.berlaku_sampai)}</span><div class="kode-besar" style="font-size:34px;letter-spacing:.12em">${esc(h.token)}</div></div>`;
    } catch (er) { toast(er.message, true); }
    tok.disabled = false;
  }
  const ta = e.target.closest('[data-tim-aktif]');
  if (ta) {
    try { await rpc('admin_simpan_tim', { p_email: ta.dataset.timAktif, p_nama: ta.dataset.nama, p_peran: ta.dataset.peran, p_aktif: ta.dataset.aktif !== '1' }); toast('Status anggota diperbarui.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  const th = e.target.closest('[data-tim-hapus]');
  if (th) {
    if (!(await tanya({ judul: 'Hapus dari tim portal?', teks: th.dataset.timHapus + ' tidak bisa masuk portal lagi.', ya: 'Hapus', bahaya: true }))) return;
    try { await rpc('admin_hapus_tim', { p_email: th.dataset.timHapus }); toast('Anggota dihapus dari tim.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  const salin = e.target.closest('[data-salin]');
  if (salin) {
    await navigator.clipboard.writeText(salin.dataset.salin);
    if (salin.closest('dialog')) { // toast tertutup jendela: tampilkan tanda di tombolnya
      if (!salin.dataset.asli) salin.dataset.asli = salin.innerHTML;
      salin.innerHTML = `${ik('centang')}Tersalin`; salin.classList.add('tersalin');
      clearTimeout(salin._t); salin._t = setTimeout(() => { salin.innerHTML = salin.dataset.asli; salin.classList.remove('tersalin'); }, 2000);
    } else toast(/^KGK-/.test(salin.dataset.salin) ? 'Kode disalin.' : 'Disalin.');
  }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'formTim') {
    e.preventDefault();
    const f = e.target;
    try { await rpc('admin_simpan_tim', { p_email: f.email.value.trim(), p_nama: f.nama.value.trim(), p_peran: f.peran.value, p_aktif: true }); toast(f.nama.value.trim() + ' ditambahkan ke tim.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  if (e.target.id === 'formSandi') {
    e.preventDefault();
    const f = e.target;
    if (f.sandi.value !== f.ulang.value) { toast('Sandi dan ulangannya tidak sama.', true); return; }
    if (DEMO) { toast('Mode demo: sandi tidak disimpan.', true); return; }
    const r = await sb.auth.updateUser({ password: f.sandi.value });
    if (r.error) toast('Gagal simpan sandi: ' + r.error.message, true); else { f.reset(); toast('Sandi tersimpan. Lain kali masuk pakai email dan sandi ini.'); }
    return;
  }
  if (e.target.id !== 'formLunas') return;
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button[type=submit]');
  const jumlah = Number(String(f.jumlah.value).replace(/[^0-9]/g, ''));
  if (!jumlah) { toast('Isi jumlah yang diterima.', true); return; }
  const ps = S.pesanan.find((x) => x.id === f.dataset.id), beda = ps && jumlah !== Number(ps.harga_rp);
  if (!(await tanya({ judul: 'Uangnya sudah masuk?', teks: `${ps ? ps.nama_klinik + ' · ' + ps.nomor + '. ' : ''}Diterima ${rp(jumlah)} lewat ${f.metode.selectedOptions[0].textContent}.${beda ? ` PERHATIAN: jumlah ini berbeda dari harga pesanan ${rp(ps.harga_rp)}.` : ''} Setelah ditandai lunas, kode aktivasi dibuat dan dikirim ke email pembeli. Langkah ini tidak bisa dibatalkan.`, ya: 'Ya, tandai lunas', ikon: 'centang' }))) return;
  btn.disabled = true;
  try {
    const hasil = await rpc('admin_tandai_lunas', { p_pesanan: f.dataset.id, p_jumlah: jumlah, p_metode: f.metode.value, p_diterima: fmt(Date.now(), { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-'), p_referensi: f.ref.value || null });
    let kodeHtml = '';
    if (!hasil.perpanjangan) {
      await muatPemasangUrl();
      const k = await rpc('admin_buat_kode', { p_klinik: hasil.klinik_id, p_bulan: hasil.bulan || 12, p_hari_berlaku: 14 });
      const em = await kirimEmailKode(k.id);
      kodeHtml = kartuKodeBaru(k, em);
      void `<section class="hero"><span class="pil">${ik('kunci')}Kode siap · ${esc(k.klinik)}</span><div class="kode-besar">${esc(k.kode)}</div><p>Kode ini bisa dilihat lagi di tab Kode Aktivasi. Berlaku sampai ${tglJam(k.berlaku_sampai)} dan hanya untuk satu instalasi.</p><p class="email-hero">${teksEmail(em)}</p><div class="baris-tombol"><button class="btn btn-putih" data-salin="${esc(k.kode)}">${ik('salin')}Salin kode</button>${pesanPemasangan(k)}</div></section>`;
    }
    await muat(); await router();
    if (kodeHtml) { pilihTabPesanan('kode'); $('#kodeBaru').innerHTML = kodeHtml; }
    toast(hasil.perpanjangan ? 'Lunas. Masa aktif klinik diperpanjang.' : 'Lunas. Kode aktivasi dibuat.');
  } catch (er) { toast(er.message, true); btn.disabled = false; }
});

// ---------------------------------------------------------------- login
let formTerbuka = false;
function sapaanJam() { const j = Number(fmt(Date.now(), { hour: '2-digit', hour12: false })); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; }
function halMasuk(pesan = '', mode = 'sandi') {
  document.body.classList.add('di-masuk');
  $('#menu').innerHTML = ''; $('#menuBawah').innerHTML = '';
  const err = pesan ? `<p style="margin:0;color:var(--merah)">${esc(pesan)}</p>` : '';
  const emailIn = `<label class="isian">Email<input type="email" name="email" required autocomplete="email" placeholder="nama@email.com"></label>`;
  const isi = {
    sandi: ['Masuk Portal Bisnis', `${emailIn}<label class="isian">Kata sandi<input type="password" name="sandi" required autocomplete="current-password" placeholder="Masukkan kata sandi"></label><button class="btn btn-utama" type="submit">${ik('masuk')}Masuk</button>${err}<div class="tautan-masuk"><a href="#" data-mode="tautan">Lupa kata sandi?</a><a href="#" data-mode="daftar">Karyawan baru? Buat sandi</a></div>`],
    tautan: ['Masuk lewat tautan email', `<p style="margin:0;color:var(--redup)">Kami kirim tautan masuk ke email kamu. Setelah masuk, buat sandi di menu Tim supaya lain kali bisa langsung masuk.</p>${emailIn}<button class="btn btn-utama" type="submit">${ik('surat')}Kirim tautan masuk</button>${err}<div class="tautan-masuk"><a href="#" data-mode="sandi">Kembali ke masuk dengan sandi</a></div>`],
    daftar: ['Buat sandi karyawan', `<p style="margin:0;color:var(--redup)">Untuk email yang sudah ditambahkan Pemilik ke Tim. Kami kirim satu email konfirmasi, klik sekali, lalu kamu bisa masuk dengan sandi ini.</p>${emailIn}<label class="isian">Sandi baru (minimal 8 karakter)<input type="password" name="sandi" minlength="8" required autocomplete="new-password"></label><button class="btn btn-utama" type="submit">${ik('gembok')}Buat sandi</button>${err}<div class="tautan-masuk"><a href="#" data-mode="sandi">Sudah punya sandi? Masuk</a></div>`],
  }[mode];
  const logoM = CFG.logo ? `<img src="${esc(CFG.logo)}" alt="">` : ik('klinik');
  const salam = sapaanJam();
  const tanggal = fmt(Date.now(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const sambut = `<section class="mv2-sambut" aria-label="Selamat datang">
      <span class="mv2-tgl">${ik('kalender')}${tanggal}</span>
      <span class="mv2-logo-besar${CFG.logo ? ' ada-gambar' : ''}">${logoM}</span>
      <small class="mv2-klinik">${esc(CFG.sub_judul || 'KGK Production')}</small>
      <h1>${salam}</h1>
      <p>Selamat datang di ${esc(CFG.nama_portal)}.<br>Masuk untuk memantau klinik, pesanan, dan kode aktivasi hari ini.</p>
      <button type="button" class="mv2-masuk" data-buka-form>${ik('masuk')}<span>Masuk</span></button>
      <ul class="mv2-fitur">
        <li>${ik('klinik')}<span><b>Klinik Pelanggan</b><small>Status lisensi, lokasi, kuota</small></span></li>
        <li>${ik('kunci')}<span><b>Pesanan &amp; Kode</b><small>Cek pembayaran, buat kode aktivasi</small></span></li>
        <li>${ik('perisai')}<span><b>Akses Bantuan</b><small>Bantu klinik dengan izin Pemilik</small></span></li>
      </ul>
      <p class="mv2-catat">${ik('perisai')}<span>Data tersimpan aman. Menu yang tampil mengikuti peran akun Anda.</span></p>
    </section>`;
  const cerita = `<aside class="mv2-cerita" aria-hidden="true">
      <div class="mv2-salin"><span class="mv2-alis">RUANG KERJA BISNIS ANDA</span><h1>Klinik lebih terpantau.<br><em>Bisnis lebih tenang.</em></h1><p>Pantau semua klinik pelanggan, pesanan, dan kode aktivasi dalam satu tempat.</p></div>
      <div class="mv2-seni"><div class="mv2-orbit o1"></div><div class="mv2-orbit o2"></div>
        <div class="mv2-mini kiri"><span>${ik('klinik')}</span><i></i><i></i><small>Klinik aktif</small></div>
        <div class="mv2-kartu-gigi"><svg class="mv2-gigi" viewBox="0 0 240 260" fill="none"><defs><linearGradient id="mv2Isi" x1="40" y1="20" x2="200" y2="240" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="1" stop-color="#d9e8f5"/></linearGradient></defs><path d="M120 46C98 14 34 22 31 69c-3 47 25 155 55 155 20 0 13-79 34-79s14 79 34 79c30 0 58-108 55-155-3-47-67-55-89-23Z" fill="url(#mv2Isi)" stroke="currentColor" stroke-width="4"/><path d="M120 46c8 10 21 16 35 16M54 73c-1-17 10-27 24-28" stroke="currentColor" stroke-opacity=".3" stroke-width="8" stroke-linecap="round"/><path d="m189 31 4-13 4 13 13 4-13 4-4 13-4-13-13-4 13-4ZM43 167l3-10 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="currentColor"/></svg><div class="mv2-senyum"></div></div>
        <div class="mv2-mini kanan"><span>${ik('kunci')}</span><small>Kode aktivasi</small><i></i><i></i></div>
        <div class="mv2-label"><span></span>Terhubung dengan semua klinik pelanggan</div></div>
      <div class="mv2-kaki"><span>Klinik</span><i></i><span>Pesanan</span><i></i><span>Lisensi</span></div>
    </aside>`;
  const formSisi = `<div class="mv2-form-sisi"><form class="mv2-panel" id="formMasuk" autocomplete="on">
      <button type="button" class="mv2-tutup" data-tutup-form aria-label="Kembali">&times;</button>
      <header class="mv2-kepala"><span class="mv2-logo${CFG.logo ? ' ada-gambar' : ''}">${logoM}</span><div><h2>${esc(isi[0] === 'Masuk Portal Bisnis' ? 'Masuk ke ' + CFG.nama_portal : isi[0])}</h2><p>${esc(CFG.sub_judul || '')}</p></div></header>
      ${isi[1]}
      <div class="mv2-catatan"><b>Akses untuk tim portal</b><br>Gunakan akun yang ditambahkan Pemilik di menu Tim.<br><a href="?demo">Lihat mode demo dengan data contoh</a></div>
    </form></div>`;
  $('#isi').innerHTML = `<div class="mv2${formTerbuka || mode !== 'sandi' || pesan ? ' form-terbuka' : ''}">${sambut}<div class="mv2-cangkang">${cerita}${formSisi}</div></div>`;
  $('#isi').querySelector('[data-buka-form]').onclick = () => { formTerbuka = true; $('.mv2').classList.add('form-terbuka'); setTimeout(() => $('#formMasuk input[name=email]').focus(), 50); };
  $('#isi').querySelector('[data-tutup-form]').onclick = () => { formTerbuka = false; if (mode !== 'sandi') return halMasuk('', 'sandi'); $('.mv2').classList.remove('form-terbuka'); };
  $('#isi').querySelectorAll('[data-mode]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); halMasuk('', a.dataset.mode); }));
  $('#formMasuk').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, em = f.email.value.trim().toLowerCase(), btn = f.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      if (mode === 'sandi') {
        const r = await sb.auth.signInWithPassword({ email: em, password: f.sandi.value });
        if (r.error) throw new Error(/Invalid login/i.test(r.error.message) ? 'Email atau sandi salah. Belum punya sandi? Masuk lewat tautan email dulu.' : /not confirmed/i.test(r.error.message) ? 'Email belum dikonfirmasi. Cek email konfirmasi dari Supabase (juga Spam).' : r.error.message);
        return mulaiSesi();
      }
      if (mode === 'tautan') {
        const r = await sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
        if (r.error) throw new Error('Gagal kirim tautan: ' + r.error.message);
        toast('Tautan masuk dikirim ke ' + em + '. Cek email kamu (juga folder Spam).');
      } else {
        const r = await sb.auth.signUp({ email: em, password: f.sandi.value, options: { emailRedirectTo: location.origin + location.pathname } });
        if (r.error) throw new Error(/already/i.test(r.error.message) ? 'Email ini sudah punya akun. Masuk dengan sandi, atau pakai Lupa sandi.' : 'Gagal buat sandi: ' + r.error.message);
        if (r.data.session) return mulaiSesi();
        toast('Cek email ' + em + ' dan klik tautan konfirmasi (juga folder Spam). Setelah itu masuk dengan sandimu.');
      }
    } catch (er) { toast(er.message, true); }
    btn.disabled = false;
  });
}

async function mulai() {
  setInterval(jam, 1000); jam();
  if (localStorage.getItem('kgk-portal-lipat')) document.body.classList.add('lipat');
  if (!DEMO) sb.rpc('pengaturan_publik').then((r) => { if (!r.error && r.data) { CFG = { ...CFG, ...r.data }; simpanCfgLokal(CFG); terapkanCfg(); } });
  $('#tombolMuat').onclick = async () => { try { await muat(); router(); toast('Data diperbarui.'); } catch (e) { toast(e.message, true); } };
  if (DEMO) { email = 'guntur@demo'; tampilAkun(); await muat(); return router(); }
  const { data } = await sb.auth.getSession();
  if (!data.session) return halMasuk();
  return mulaiSesi();
}
// V1.7.29: data Portal segar sendiri tiap 45 detik (dan saat tab dibuka lagi) tanpa menekan Muat ulang.
// Hanya membaca; halaman digambar ulang bila ada yang berubah dan Anda tidak sedang mengetik.
let SEGAR = { jalan: false, t: 0 };
const sidikJari = (x) => JSON.stringify(x || null);
async function segarDiam() {
  if (DEMO || !S || SEGAR.jalan || document.hidden) return;
  SEGAR.jalan = true;
  try {
    const [pd, tt, p, k, b] = await Promise.all([
      sb.rpc('admin_pengunjung_demo'), sb.rpc('admin_tiket'),
      sb.from('pesanan').select('*').order('dibuat_pada', { ascending: false }).limit(100),
      sb.from('v_klinik').select('*').order('dibuat_pada', { ascending: false }),
      sb.from('akses_bantuan').select('*').is('dicabut_pada', null).gt('berlaku_sampai', new Date().toISOString()).order('diminta_pada', { ascending: false }),
    ]);
    const baru = {};
    if (!pd.error) baru.demo = pd.data || [];
    if (!tt.error) baru.tiket = tt.data || [];
    if (!p.error) baru.pesanan = p.data || [];
    if (!k.error) baru.klinik = k.data || [];
    if (!b.error) baru.bantuan = b.data || [];
    const berubah = Object.keys(baru).filter((x) => sidikJari(baru[x]) !== sidikJari(S[x]));
    if (!berubah.length) return;
    const idLama = (arr) => new Set((arr || []).map((x) => String(x.id)));
    const kabar = [];
    if (baru.demo) { const lama = idLama(S.demo), n = baru.demo.filter((x) => !lama.has(String(x.id))); if (n.length) kabar.push(n.length === 1 ? `Pengunjung demo baru: ${n[0].nama}` : `${n.length} pengunjung demo baru`); }
    if (baru.pesanan) { const lama = idLama(S.pesanan), n = baru.pesanan.filter((x) => !lama.has(String(x.id))); if (n.length) kabar.push(n.length === 1 ? `Pesanan baru dari ${n[0].nama || n[0].klinik || 'pembeli'}` : `${n.length} pesanan baru`); }
    if (baru.tiket) { const lama = idLama(S.tiket), n = baru.tiket.filter((x) => !lama.has(String(x.id))); if (n.length) kabar.push(n.length === 1 ? `Tiket bantuan baru: ${n[0].judul || ''}` : `${n.length} tiket bantuan baru`); }
    Object.assign(S, baru);
    if (baru.tiket) S.tiketSiap = true;
    const sibuk = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.querySelector('dialog[open], .modal:not([hidden])');
    if (!sibuk) { const y = window.scrollY; await router(); window.scrollTo(0, y); } else gambarMenu((location.hash.slice(1).split('/')[0]) || 'ringkasan');
    if (kabar.length) toast(kabar.join(' · '));
  } catch (_e) { /* diam: dicoba lagi nanti */ } finally { SEGAR.jalan = false; SEGAR.t = Date.now(); }
}
setInterval(segarDiam, 45000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - SEGAR.t > 15000) segarDiam(); });
window.addEventListener('hashchange', () => { if (Date.now() - SEGAR.t > 10000) setTimeout(segarDiam, 400); });
async function mulaiSesi() {
  const { data } = await sb.auth.getSession();
  email = (data.session && data.session.user.email || '').toLowerCase();
  const saya = await sb.rpc('admin_saya');
  if (saya.error) { await sb.auth.signOut(); return halMasuk(/Hanya admin/.test(saya.error.message) ? 'Email ini belum terdaftar di Tim Portal atau belum dikonfirmasi. Hubungi Pemilik.' : saya.error.message); }
  namaAdmin = saya.data.nama || ''; peran = saya.data.peran || 'STAF';
  tampilAkun();
  $('#tombolKeluar').onclick = async () => { await sb.auth.signOut(); S = null; location.hash = ''; location.reload(); };
  try { await muat(); } catch (e) { return halMasuk(/Hanya admin/.test(e.message) ? 'Email ini bukan admin portal.' : e.message); }
  router();
}
function tampilAkun() {
  $('#tombolAtas').hidden = false;
  const nama = DEMO ? 'Guntur (demo)' : namaAdmin || email.split('@')[0];
  $('#akunInisial').textContent = (nama[0] || 'A').toUpperCase();
  $('#akunNama').textContent = nama;
  $('#akunPeran').textContent = pemilik() ? 'Pemilik' : 'Staf';
  $('#menuAkunNama').textContent = nama + ' — ' + (pemilik() ? 'Pemilik' : 'Staf');
  $('#menuAkunInfo').textContent = (DEMO ? 'Mode demo. ' : 'Sesi akun aktif. ') + 'Menu mengikuti peran akun.';
  $('#menuAkunAtur').hidden = !pemilik();
}
function jam() {
  $('#jamAngka').textContent = fmt(Date.now(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).replace(/:/g, '.');
  $('#jamTanggal').textContent = fmt(Date.now(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
window.addEventListener('hashchange', router);
mulai().catch((e) => { console.error(e); $('#isi').innerHTML = `<div class="kosong">Portal gagal dibuka: ${esc(e.message || e)}</div>`; });

// Tombol WhatsApp: pilih WhatsApp, WhatsApp Business, atau WhatsApp Web (sama seperti Booking di KGK Pro Dental).
const WA_ANDROID = /Android/i.test(navigator.userAgent);
function tautanWa(jenis, phone, text) {
  const t = encodeURIComponent(text), q = `phone=${phone}&text=${t}`, waMe = `https://wa.me/${phone}${text ? `?text=${t}` : ''}`;
  if (jenis === 'web') return `https://web.whatsapp.com/send?${q}`;
  if (WA_ANDROID) return `intent://send?${q}#Intent;scheme=whatsapp;package=${jenis === 'bisnis' ? 'com.whatsapp.w4b' : 'com.whatsapp'};S.browser_fallback_url=${encodeURIComponent(waMe)};end`;
  if (jenis === 'bisnis') return `whatsapp://send?${q}`;
  return waMe;
}
function pilihWa(phone, text) {
  let akhir = ''; try { akhir = localStorage.getItem('kgkPilihWa') || ''; } catch (_) {}
  const opsi = [['biasa', 'WhatsApp', 'Aplikasi WhatsApp biasa'], ['bisnis', 'WhatsApp Business', WA_ANDROID ? 'Aplikasi WA Business' : 'Aplikasi WA (Business/desktop)'], ['web', 'WhatsApp Web', 'Buka di browser']];
  const d = document.createElement('dialog'); d.className = 'pilih-wa'; d.setAttribute('aria-label', 'Kirim lewat WhatsApp');
  d.innerHTML = `<header><span class="pw-ik">${ik('wa')}</span><div><b>Kirim lewat</b><small>Ke +${esc(phone)}</small></div><button type="button" class="pw-x" data-pw-x aria-label="Tutup">×</button></header>
    <div class="pw-op">${opsi.map(([k, j, s]) => `<button type="button" data-pw="${k}"${k === akhir ? ' data-akhir' : ''}><span class="pw-ik">${ikWa(k === 'bisnis')}</span><span><b>${j}</b><small>${s}</small></span></button>`).join('')}</div>`;
  document.body.append(d);
  const tutup = () => { d.close(); d.remove(); };
  d.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-pw]');
    if (b) { const k = b.dataset.pw; try { localStorage.setItem('kgkPilihWa', k); } catch (_) {} tutup(); const url = tautanWa(k, phone, text); if (/^https:/.test(url)) window.open(url, '_blank', 'noopener'); else location.href = url; }
    else if (ev.target.closest('[data-pw-x]') || ev.target === d) tutup();
  });
  d.addEventListener('cancel', (ev) => { ev.preventDefault(); tutup(); });
  d.showModal(); (d.querySelector('[data-akhir]') || d.querySelector('[data-pw]')).focus();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="https://wa.me/"]'); if (!a || a.closest('dialog.pilih-wa')) return;
  let u; try { u = new URL(a.href); } catch (_) { return; }
  let phone = u.pathname.replace(/\D/g, ''); if (phone.startsWith('0')) phone = '62' + phone.slice(1);
  if (!/^\d{8,15}$/.test(phone)) return;
  e.preventDefault(); pilihWa(phone, u.searchParams.get('text') || '');
}, true);
// V1.7.33: konten website: testimoni, FAQ, galeri, banner promo + hitung mundur, jam CS, SEO & tampilan link, pemantau pengunjung.
let SITUS = null;
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const WARNA_BANNER = [['merah', '#dc2626'], ['oranye', '#ea580c'], ['hijau', '#16a34a'], ['biru', '#2563eb'], ['ungu', '#7c3aed'], ['gelap', '#0f172a']];
function situsAwal(s) {
  s = salinToko(s || {});
  const hari = Array.from({ length: 7 }, (_, i) => ({ buka: i >= 1 && i <= 6, dari: '08:00', sampai: i === 6 ? '14:00' : '17:00', ...((s.jam_cs || {}).hari || [])[i] }));
  return { testimoni: s.testimoni || [], faq: s.faq || [], galeri: s.galeri || [],
    banner: { aktif: false, teks: '', link: '', tombol: '', warna: 'merah', mulai: '', sampai: '', hitung: true, ...(s.banner || {}) },
    jam_cs: { aktif: false, catatan: '', ...(s.jam_cs || {}), hari },
    seo: { judul: '', deskripsi: '', gambar: null, ...(s.seo || {}) }, analitik: { ga: '', pixel: '', ...(s.analitik || {}) } };
}
const keLokal = (v) => { if (!v) return ''; const d = new Date(v); if (isNaN(d)) return ''; const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 16); };
const dariLokal = (v) => (v ? new Date(v).toISOString() : '');
function tombolUrut(jenis, i, n) {
  return `<span class="urut-s"><button type="button" class="ikon-kecil" data-s-naik="${jenis}:${i}" aria-label="Naikkan"${i === 0 ? ' disabled' : ''}>${ik('atas')}</button><button type="button" class="ikon-kecil turun" data-s-turun="${jenis}:${i}" aria-label="Turunkan"${i === n - 1 ? ' disabled' : ''}>${ik('atas')}</button><button type="button" class="ikon-kecil bahaya" data-s-hapus="${jenis}:${i}" aria-label="Hapus">${ik('silang')}</button></span>`;
}
const bintangPilih = (i, n) => `<span class="pilih-bintang">${[1, 2, 3, 4, 5].map((b) => `<button type="button" data-s-bintang="${i}:${b}" class="${b <= n ? 'on' : ''}" aria-label="${b} bintang">★</button>`).join('')}</span>`;
function panelSitus(panel) {
  const S2 = SITUS, b = S2.banner, j = S2.jam_cs, seo = S2.seo, an = S2.analitik;
  const tes = S2.testimoni.map((t, i) => `<div class="item-s${t.tampil === false ? ' mati' : ''}"><div class="is-kepala"><div class="is-foto">${t.foto ? `<img src="${esc(t.foto)}" alt="">` : ik('orang')}<label class="is-ganti" title="Unggah foto">${ik('gambar')}<input type="file" accept="image/png,image/jpeg,image/webp" data-s-unggah="testimoni:${i}" hidden></label></div>
      <div class="is-isi"><div class="grid-2 rata"><label class="isian">Nama<input data-sl="testimoni" data-i="${i}" data-k="nama" maxlength="60" placeholder="mis. drg. Rina" value="${esc(t.nama || '')}"></label><label class="isian">Klinik / peran<input data-sl="testimoni" data-i="${i}" data-k="peran" maxlength="80" placeholder="mis. Klinik Gigi Senyum, Pontianak" value="${esc(t.peran || '')}"></label></div>
      <div class="is-baris">${bintangPilih(i, t.bintang || 5)}<label class="saklar"><input type="checkbox" data-sl="testimoni" data-i="${i}" data-k="tampil"${t.tampil === false ? '' : ' checked'}><span></span>Tampil</label>${tombolUrut('testimoni', i, S2.testimoni.length)}</div></div></div>
      <label class="isian"><span>Isi testimoni</span><textarea data-sl="testimoni" data-i="${i}" data-k="isi" maxlength="400" rows="2" placeholder="mis. Rekam medis jadi rapi dan bisa dibuka dari HP.">${esc(t.isi || '')}</textarea></label></div>`).join('');
  const faq = S2.faq.map((f, i) => `<div class="item-s${f.tampil === false ? ' mati' : ''}"><div class="is-baris"><b class="is-no">${i + 1}</b><input class="is-tanya" data-sl="faq" data-i="${i}" data-k="tanya" maxlength="160" placeholder="Pertanyaan" value="${esc(f.tanya || '')}"><label class="saklar"><input type="checkbox" data-sl="faq" data-i="${i}" data-k="tampil"${f.tampil === false ? '' : ' checked'}><span></span></label>${tombolUrut('faq', i, S2.faq.length)}</div>
      <textarea data-sl="faq" data-i="${i}" data-k="jawab" maxlength="800" rows="2" placeholder="Jawaban">${esc(f.jawab || '')}</textarea></div>`).join('');
  const gal = S2.galeri.map((g, i) => `<div class="kartu-galeri"><img src="${esc(g.url)}" alt=""><input data-sl="galeri" data-i="${i}" data-k="teks" maxlength="80" placeholder="Keterangan (opsional)" value="${esc(g.teks || '')}">${tombolUrut('galeri', i, S2.galeri.length)}</div>`).join('');
  const sisa = b.sampai ? new Date(b.sampai) - Date.now() : 0;
  const konten = panel('konten', 'Testimoni & tanya jawab', 'Testimoni membuat calon pembeli lebih yakin. Tanya jawab yang diisi di sini menggantikan tanya jawab bawaan di website.', `
    <h4 class="sub-kecil">${ik('bintang')}Testimoni pelanggan <small class="redup">${S2.testimoni.length}/20 · isi hanya testimoni asli dengan izin orangnya.</small></h4>
    ${tes || '<div class="kosong-kecil">Belum ada testimoni.</div>'}<button type="button" class="btn btn-garis" data-s-tambah="testimoni"${S2.testimoni.length >= 20 ? ' disabled' : ''}>${ik('plus')}Tambah testimoni</button>
    <h4 class="sub-kecil">${ik('catatan')}Tanya jawab (FAQ) <small class="redup">${S2.faq.length}/30 · kosong = tanya jawab bawaan.</small></h4>
    ${faq || '<div class="kosong-kecil">Belum ada. Website memakai 5 tanya jawab bawaan.</div>'}<span class="baris-tombol"><button type="button" class="btn btn-garis" data-s-tambah="faq"${S2.faq.length >= 30 ? ' disabled' : ''}>${ik('plus')}Tambah pertanyaan</button>${S2.faq.length ? '' : `<button type="button" class="btn btn-garis" data-s-faq-bawaan>${ik('salin')}Mulai dari tanya jawab bawaan</button>`}</span>`);
  const galeri = panel('galeri', 'Galeri gambar aplikasi', 'Tangkapan layar aplikasi tampil sebagai slide di halaman depan website. Maks 12 gambar, otomatis diperkecil.', `
    <div class="galeri-grid">${gal}<label class="kartu-galeri tambah${S2.galeri.length >= 12 ? ' mati' : ''}">${ik('plus')}<b>Unggah gambar</b><small>PNG, JPG atau WebP</small><input type="file" accept="image/png,image/jpeg,image/webp" multiple data-s-unggah="galeri" hidden${S2.galeri.length >= 12 ? ' disabled' : ''}></label></div>`);
  const promo = panel('promo', 'Banner promo & jam CS', 'Banner tampil di paling atas semua halaman website, lalu hilang sendiri setelah tanggal berakhir.', `
    <div class="metode-kartu"><div class="mk-kepala">${ik('bintang')}<b>Banner promo</b><label class="saklar"><input type="checkbox" data-s="banner.aktif"${b.aktif ? ' checked' : ''}><span></span>${b.aktif ? 'Nyala' : 'Mati'}</label></div>
      <div class="banner-contoh w-${esc(b.warna)}"><span>${esc(b.teks || 'Tulis teks promo di bawah')}</span>${b.sampai && b.hitung && sisa > 0 ? `<b class="bc-hitung">${Math.floor(sisa / 864e5)}h ${Math.floor((sisa % 864e5) / 36e5)}j</b>` : ''}${b.tombol ? `<i>${esc(b.tombol)}</i>` : ''}</div>
      <label class="isian"><span class="lbl-ik">${ik('catatan')}Teks promo</span><input data-s="banner.teks" maxlength="140" placeholder="mis. Promo akhir tahun: hemat 30% paket tahunan!" value="${esc(b.teks)}"></label>
      <div class="grid-2 rata"><label class="isian">Tulisan tombol (opsional)<input data-s="banner.tombol" maxlength="30" placeholder="mis. Lihat paket" value="${esc(b.tombol)}"></label><label class="isian">Link tombol (opsional)<input data-s="banner.link" maxlength="200" placeholder="mis. beli.html atau https://…" value="${esc(b.link)}"></label>
      <label class="isian"><span class="lbl-ik">${ik('kalender')}Mulai tampil</span><input type="datetime-local" data-s="banner.mulai" value="${esc(keLokal(b.mulai))}"><small>Kosong = langsung.</small></label><label class="isian"><span class="lbl-ik">${ik('kalender')}Berakhir</span><input type="datetime-local" data-s="banner.sampai" value="${esc(keLokal(b.sampai))}"><small>Kosong = tanpa batas.</small></label></div>
      <div class="is-baris"><span class="pilih-warna">${WARNA_BANNER.map(([k, w]) => `<button type="button" data-s-warna="${k}" style="background:${w}" class="${b.warna === k ? 'on' : ''}" aria-label="${k}"></button>`).join('')}</span><label class="saklar"><input type="checkbox" data-s="banner.hitung"${b.hitung ? ' checked' : ''}><span></span>Hitung mundur</label></div></div>
    <div class="metode-kartu"><div class="mk-kepala">${ik('jam')}<b>Jam operasional CS</b><label class="saklar"><input type="checkbox" data-s="jam_cs.aktif"${j.aktif ? ' checked' : ''}><span></span>${j.aktif ? 'Tampil' : 'Mati'}</label></div>
      <small class="redup">Tampil di dekat tombol WhatsApp. Di luar jam, pengunjung melihat keterangan "di luar jam kerja, dibalas besok".</small>
      <div class="jam-grid">${j.hari.map((h, i) => `<div class="jam-cs-baris${h.buka ? '' : ' tutup'}"><label class="saklar"><input type="checkbox" data-sj="${i}" data-k="buka"${h.buka ? ' checked' : ''}><span></span>${HARI[i]}</label>${h.buka ? `<input type="time" data-sj="${i}" data-k="dari" value="${esc(h.dari)}"><span>–</span><input type="time" data-sj="${i}" data-k="sampai" value="${esc(h.sampai)}">` : '<small class="redup">Libur</small>'}</div>`).join('')}</div>
      <label class="isian"><span class="lbl-ik">${ik('catatan')}Catatan (opsional)</span><input data-s="jam_cs.catatan" maxlength="120" placeholder="mis. Libur nasional tutup" value="${esc(j.catatan)}"></label></div>`);
  const dom = 'kgkproduction.my.id', jd = seo.judul || (S.toko.toko || {}).nama_website || 'KGK Production', ds = seo.deskripsi || 'Aplikasi klinik dan praktik kesehatan: rekam medis, antrean, kasir dan laporan di Google Drive milik praktik sendiri.';
  const seoP = panel('seo', 'SEO, tampilan link & pemantau', 'Atur judul dan gambar saat link website dibagikan, dan pasang pemantau pengunjung bila perlu.', `
    <div class="grid-2 rata seo-tata"><div>
      <label class="isian"><span class="lbl-ik">${ik('web')}Judul halaman</span><input data-s="seo.judul" maxlength="70" placeholder="mis. KGK Production · Aplikasi klinik gigi" value="${esc(seo.judul)}"><small class="hitung-huruf">${(seo.judul || '').length}/70</small></label>
      <label class="isian"><span class="lbl-ik">${ik('catatan')}Deskripsi singkat</span><textarea data-s="seo.deskripsi" maxlength="160" rows="3" placeholder="Muncul di bawah judul di Google dan di WhatsApp.">${esc(seo.deskripsi)}</textarea><small class="hitung-huruf">${(seo.deskripsi || '').length}/160</small></label>
      <div class="baris-tombol" style="margin:0"><label class="btn btn-garis">${ik('gambar')}${seo.gambar ? 'Ganti gambar link' : 'Unggah gambar link'}<input type="file" accept="image/png,image/jpeg,image/webp" data-s-unggah="seo" hidden></label>${seo.gambar ? `<button type="button" class="btn btn-bahaya" data-s-hapus-seo>${ik('silang')}Hapus</button>` : ''}</div><small class="redup">Otomatis dipotong 1200×630 px.</small></div>
      <div><div class="tp-label">${ik('wa')}Saat dibagikan di WhatsApp</div><div class="og-wa"><div class="og-gbr">${seo.gambar ? `<img src="${esc(seo.gambar)}" alt="">` : ik('gambar')}</div><div class="og-teks"><b>${esc(jd)}</b><small>${esc(ds)}</small><i>${dom}</i></div></div>
      <div class="tp-label" style="margin-top:12px">${ik('web')}Di Google</div><div class="og-google"><small>${dom}</small><b>${esc(jd)}</b><p>${esc(ds)}</p></div></div></div>
    <div class="info-s">${ik('peringatan')}<span>Gambar di atas langsung dipakai saat link dibagikan di WhatsApp, Facebook dan Telegram. Google memakai judul dan deskripsi ini. Di WhatsApp, judulnya tetap nama website. WhatsApp menyimpan pratinjau lama, jadi perubahan bisa baru terlihat beberapa hari kemudian atau saat link dibagikan di chat baru.</span></div>
    <h4 class="sub-kecil">${ik('grafik')}Pemantau pengunjung <small class="redup">Opsional. Kosong = tidak dipasang.</small></h4>
    <div class="grid-2 rata"><label class="isian"><span class="lbl-ik">${ik('grafik')}Google Analytics (ID pengukuran)</span><input data-s="analitik.ga" maxlength="20" placeholder="G-XXXXXXXXXX" value="${esc(an.ga)}" style="text-transform:uppercase"><small>analytics.google.com › Admin › Aliran data.</small></label>
      <label class="isian"><span class="lbl-ik">${ik('grafik')}Meta Pixel (ID)</span><input data-s="analitik.pixel" maxlength="20" inputmode="numeric" placeholder="mis. 123456789012345" value="${esc(an.pixel)}"><small>business.facebook.com › Pengelola Peristiwa.</small></label></div>
    <small class="redup">Kalau salah satu diisi, halaman Kebijakan Privasi otomatis menyebutkan bahwa website memakai alat pemantau pengunjung.</small>`);
  return konten + galeri + promo + seoP;
}
function situsNilai(el) { return el.type === 'checkbox' ? el.checked : el.value; }
function situsSetel(path, v) { const [a, k] = path.split('.'); if (k === 'mulai' || k === 'sampai') v = dariLokal(v); SITUS[a][k] = v; }
function situsLangsung(el) {
  if (el.dataset.s) {
    situsSetel(el.dataset.s, situsNilai(el));
    if (el.type === 'checkbox' || /^banner\./.test(el.dataset.s) || /^seo\./.test(el.dataset.s)) return true;
  } else if (el.dataset.sl) { const it = SITUS[el.dataset.sl][Number(el.dataset.i)]; it[el.dataset.k] = situsNilai(el); if (el.type === 'checkbox') return true; }
  else if (el.dataset.sj != null) { SITUS.jam_cs.hari[Number(el.dataset.sj)][el.dataset.k] = situsNilai(el); if (el.type === 'checkbox') return true; }
  return false;
}
let situsTunda = 0;
document.addEventListener('input', (e) => {
  const el = e.target; if (!el.closest || !el.closest('#formToko') || !SITUS || !(el.dataset.s || el.dataset.sl || el.dataset.sj != null)) return;
  if (situsLangsung(el)) { clearTimeout(situsTunda); situsTunda = setTimeout(() => { const f = document.activeElement, sel = f && f.dataset && (f.dataset.s || f.dataset.sl) ? [f.dataset.s, f.dataset.sl, f.dataset.i, f.dataset.k, f.selectionStart] : null; tokoGambar(true); if (sel) { const q = sel[0] ? `[data-s="${sel[0]}"]` : `[data-sl="${sel[1]}"][data-i="${sel[2]}"][data-k="${sel[3]}"]`; const n = $('#formToko ' + q); if (n) { n.focus(); try { n.setSelectionRange(sel[4], sel[4]); } catch (_) {} } } }, el.type === 'checkbox' ? 0 : 500); }
});
function kecilkanGambarSitus(file, { lebar = 1400, tinggi = 1400, potong = null, q = 0.85 } = {}) {
  return new Promise((ok, gagal) => {
    if (file.size > 10e6) return gagal(new Error('Gambar terlalu besar (maks 10 MB).'));
    const img = new Image(), u = URL.createObjectURL(file);
    img.onerror = () => { URL.revokeObjectURL(u); gagal(new Error('Format gambar tidak didukung.')); };
    img.onload = () => {
      URL.revokeObjectURL(u); const c = document.createElement('canvas'), g = c.getContext('2d');
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (potong) { const r = potong[0] / potong[1]; if (sw / sh > r) { sw = sh * r; sx = (img.width - sw) / 2; } else { sh = sw / r; sy = (img.height - sh) / 2; } c.width = potong[0]; c.height = potong[1]; }
      else { const s = Math.min(1, lebar / sw, tinggi / sh); c.width = Math.round(sw * s); c.height = Math.round(sh * s); }
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      c.toBlob((b) => (b ? ok(b) : gagal(new Error('Gambar gagal diproses.'))), 'image/jpeg', q);
    };
    img.src = u;
  });
}
async function unggahSitus(blob, folder, tetap) {
  if (DEMO) return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
  // Gambar link (SEO) selalu di seo/og.jpg: alamat itu tertulis tetap di HTML website supaya WhatsApp bisa membacanya.
  const path = tetap || `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const r = await sb.storage.from('situs').upload(path, blob, { contentType: 'image/jpeg', cacheControl: tetap ? '300' : '31536000', upsert: !!tetap });
  if (r.error) throw new Error(r.error.message);
  return sb.storage.from('situs').getPublicUrl(path).data.publicUrl + (tetap ? '?v=' + Date.now() : '');
}
document.addEventListener('change', async (e) => {
  const t = e.target; if (!t.dataset || t.dataset.sUnggah == null || !t.files.length || !SITUS) return;
  const [jenis, i] = t.dataset.sUnggah.split(':');
  try {
    toast('Mengunggah gambar…');
    if (jenis === 'galeri') {
      for (const f of [...t.files].slice(0, 12 - SITUS.galeri.length)) SITUS.galeri.push({ url: await unggahSitus(await kecilkanGambarSitus(f, { lebar: 1600, tinggi: 1200 }), 'galeri'), teks: '' });
    } else if (jenis === 'testimoni') SITUS.testimoni[Number(i)].foto = await unggahSitus(await kecilkanGambarSitus(t.files[0], { potong: [300, 300] }), 'testimoni');
    else if (jenis === 'seo') SITUS.seo.gambar = await unggahSitus(await kecilkanGambarSitus(t.files[0], { potong: [1200, 630] }), 'seo', 'seo/og.jpg');
    tokoGambar(true); toast('Gambar siap. Tekan Simpan supaya tampil di website.');
  } catch (er) { toast('Gagal unggah: ' + er.message, true); }
});
const FAQ_BAWAAN = [
  ['Di mana data pasien disimpan?', 'Di Google Sheets dan Google Drive milik akun Google praktik Anda. Kami tidak menyimpan data pasien di server kami.'],
  ['Apakah perlu internet?', 'Ya. Aplikasi berjalan di Google, jadi perangkat perlu tersambung ke internet saat dipakai.'],
  ['Bisa dipakai di HP?', 'Bisa. Aplikasi dibuka lewat browser dan tampilannya menyesuaikan HP, tablet maupun PC.'],
  ['Bagaimana cara bayar?', 'Lewat transfer bank, QRIS atau e-wallet sesuai yang tersedia di halaman bayar. Setelah pembayaran dicek, kode aktivasi dikirim ke email Anda.'],
  ['Kalau kesulitan memasang?', 'Hubungi kami lewat WhatsApp. Kami pandu langkah demi langkah sampai aplikasi bisa dipakai.']];
document.addEventListener('click', (e) => {
  if (!e.target.closest || !e.target.closest('#formToko') || !SITUS) return;
  const b = (n) => e.target.closest(`[data-${n}]`); let x;
  if ((x = b('s-tambah'))) { const j = x.dataset.sTambah; SITUS[j].push(j === 'faq' ? { tanya: '', jawab: '', tampil: true } : { nama: '', peran: '', isi: '', bintang: 5, tampil: true, foto: null }); tokoGambar(true); const n = document.querySelectorAll(`#formToko [data-sl="${j}"][data-k="${j === 'faq' ? 'tanya' : 'nama'}"]`); n[n.length - 1]?.focus(); }
  else if (b('s-faq-bawaan')) { SITUS.faq = FAQ_BAWAAN.map(([tanya, jawab]) => ({ tanya, jawab, tampil: true })); tokoGambar(true); }
  else if ((x = b('s-naik') || b('s-turun'))) { const [j, i] = (x.dataset.sNaik || x.dataset.sTurun).split(':'), a = Number(i), c = x.dataset.sNaik ? a - 1 : a + 1, L = SITUS[j]; if (c < 0 || c >= L.length) return; [L[a], L[c]] = [L[c], L[a]]; tokoGambar(true); }
  else if ((x = b('s-hapus'))) { const [j, i] = x.dataset.sHapus.split(':'); SITUS[j].splice(Number(i), 1); tokoGambar(true); }
  else if ((x = b('s-bintang'))) { const [i, n] = x.dataset.sBintang.split(':').map(Number); SITUS.testimoni[i].bintang = n; tokoGambar(true); }
  else if ((x = b('s-warna'))) { SITUS.banner.warna = x.dataset.sWarna; tokoGambar(true); }
  else if (b('s-hapus-seo')) { SITUS.seo.gambar = null; if (!DEMO) sb.storage.from('situs').remove(['seo/og.jpg']).catch(() => {}); tokoGambar(true); }
});
async function simpanSitus() {
  if (!SITUS) return;
  if (DEMO) { S.toko.situs = salinToko(SITUS); localStorage.setItem('kgk-portal-toko-demo', JSON.stringify(S.toko)); }
  else { const r = await sb.rpc('admin_simpan_situs', { p: SITUS }); if (r.error) throw new Error(r.error.message); S.toko = r.data; }
  SITUS = null;
}

// V1.7.34: cari di Semua Pesanan dan Kode Aktivasi (tanpa memuat ulang halaman).
document.addEventListener('input', (e) => {
  const t = e.target; if (!t.matches || !t.matches('[data-cari-pesan],[data-cari-kode]')) return;
  const q = t.value.trim().toLowerCase(), wadah = t.closest('.panel-pesan') || document;
  wadah.querySelectorAll('[data-cari]').forEach((el) => { el.hidden = !!q && !el.dataset.cari.includes(q); });
});

// V1.7.35: saring periode/paket di Semua Pesanan.
document.addEventListener('change', async (e) => {
  const t = e.target; if (!t.matches) return;
  if (t.matches('[data-waktu-pesan]')) PESAN_WAKTU = t.value; else if (t.matches('[data-paket-pesan]')) PESAN_PAKET = t.value; else return;
  await router(); pilihTabPesanan('semua');
});
// V1.7.38: tagihan untuk klinik yang sudah terdaftar (upgrade Lite, perpanjangan, lanjut dari masa coba).
function teksTagihan(kl, r) {
  const link = `${URL_TOKO}?bayar=${encodeURIComponent(r.nomor)}&wa=${encodeURIComponent(r.whatsapp)}${kl.produk && kl.produk !== 'kgk-basic' ? '&p=' + encodeURIComponent(kl.produk) : ''}`;
  return `Halo ${kl.nama_pemilik || ''}, berikut tagihan ${namaProduk(kl.produk)} untuk ${kl.nama}.\n\nNo. tagihan: ${r.nomor}\nPaket: ${r.paket} (${labelJenis({ jenis: r.jenis }, kl)})\n${r.diskon_rp ? `Harga normal: ${rp(r.harga_normal_rp)}\nPotongan${r.jenis === 'UPGRADE' ? ' upgrade' : ''}: -${rp(r.diskon_rp)}\n` : ''}Total bayar: ${rp(r.harga_rp)}\n\nCara bayar dan kirim bukti: ${link}\n\nSetelah pembayaran kami cek, paket di aplikasi klinik diperbarui otomatis. Tidak perlu pasang ulang. Terima kasih. Tim KGK`;
}
function dialogTagihan(kl) {
  const pk = paketProduk(kl.produk || 'kgk-basic').filter((x) => x.aktif && !(kl.paket === 'LITE' && x.bulan == null));
  if (!pk.length) return toast('Belum ada paket aktif untuk produk ini. Tambahkan di menu Produk.', true);
  if (!nomorWa(kl.whatsapp) || !kl.email) return toast('Lengkapi nomor WhatsApp dan email klinik dulu.', true);
  if (S.pesanan.some((x) => x.klinik_id === kl.id && x.status === 'BARU')) return toast('Klinik ini masih punya tagihan yang belum dibayar. Cek di Pesanan & Kode.', true);
  const jenis = kl.paket === 'LITE' ? 'Upgrade dari Lite' : kl.paket === 'DEMO' ? 'Lanjut dari masa coba' : 'Perpanjangan';
  const awal = pk.find((x) => x.bulan === 12) || pk.find((x) => x.bulan != null) || pk[0];
  const d = document.createElement('dialog'); d.className = 'tanya dlg-tagihan';
  d.innerHTML = `<form method="dialog" id="formTagihan"><div class="tanya-kepala">${ik('uang')}<h2>Buat tagihan · ${esc(kl.nama)}</h2><button type="button" class="tutup-x" data-tutup-dialog aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="tg-isi"><p class="redup" style="margin:0">${esc(jenis)} · sekarang ${esc(jenisLisensi(kl.paket))}${kl.aktif_sampai ? ' s.d. ' + tgl(kl.aktif_sampai) : ''}. Tagihan masuk ke Cek Pembayaran dan dikirim lewat WA.</p>
    <div class="tg-paket">${pk.map((x) => `<label><input type="radio" name="paket" value="${esc(x.kode)}"${x === awal ? ' checked' : ''}><span><b>${esc(x.nama)}</b><small>${x.bulan == null ? 'Sekali bayar' : x.bulan + ' bulan'}</small><i>${rp(x.harga_rp)}</i>${potonganUpgrade(kl, x) ? `<em>hemat ${rp(potonganUpgrade(kl, x))}</em>` : ''}</span></label>`).join('')}</div>
    <label class="isian">Potongan (Rp)<input name="potongan" inputmode="numeric" value="${potonganUpgrade(kl, awal)}"><small>${kl.paket === 'LITE' ? 'Terisi otomatis dari pengaturan upgrade di menu Produk. Bisa diubah.' : 'Opsional, mis. potongan untuk pelanggan setia.'}</small></label>
    <div class="tg-total"><span>Total bayar</span><b data-tg-total></b></div></div>
    <div class="baris-tombol"><button type="button" class="btn btn-garis" data-tutup-dialog>Batal</button><button type="submit" class="btn btn-utama">${ik('centang')}Buat tagihan</button></div></form>`;
  document.body.appendChild(d);
  const f = d.querySelector('form'), pilih = () => pk.find((x) => x.kode === f.paket.value) || awal, angka = () => Math.min(pilih().harga_rp, Number(String(f.potongan.value).replace(/[^0-9]/g, '')) || 0);
  const hitung = () => { d.querySelector('[data-tg-total]').textContent = rp(pilih().harga_rp - angka()); };
  f.addEventListener('change', (e) => { if (e.target.name === 'paket') f.potongan.value = potonganUpgrade(kl, pilih()); hitung(); });
  f.potongan.addEventListener('input', hitung); hitung();
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-tutup-dialog]')) d.close(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = f.querySelector('[type=submit]'); b.disabled = true;
    try {
      const x = pilih(), pot = angka();
      let r;
      if (DEMO) {
        r = { id: 'p' + (S.pesanan.length + 1), nomor: 'PSN-DEMO-' + Math.random().toString(36).slice(2, 6).toUpperCase(), jenis: kl.paket === 'LITE' ? 'UPGRADE' : kl.paket === 'DEMO' ? 'BELI' : 'PERPANJANG', paket: x.nama, harga_rp: x.harga_rp - pot, harga_normal_rp: x.harga_rp, diskon_rp: pot, whatsapp: nomorWa(kl.whatsapp), klinik: kl.nama };
        S.pesanan.unshift({ id: r.id, nomor: r.nomor, dibuat_pada: new Date().toISOString(), nama_klinik: kl.nama, nama_pemilik: kl.nama_pemilik, kota: kl.kota, whatsapp: r.whatsapp, email: kl.email, produk: kl.produk, paket: x.bulan == null ? 'LITE' : 'PREMIUM', periode: x.bulan == null ? null : x.bulan === 1 ? 'BULANAN' : x.bulan === 12 ? 'TAHUNAN' : x.bulan + '_BULAN', bulan: x.bulan, harga_rp: r.harga_rp, harga_normal_rp: x.harga_rp, diskon_rp: pot, status: 'BARU', jenis: r.jenis, klinik_id: kl.id });
      } else { r = await rpc('admin_buat_tagihan', { p_klinik: kl.id, p_paket_harga: x.kode, p_potongan_rp: pot }); await muat(); }
      const teks = teksTagihan(kl, r);
      f.querySelector('.tg-isi').innerHTML = `<div class="tg-sukses">${ik('centang')}<div><b>Tagihan ${esc(r.nomor)} dibuat</b><small>${esc(r.paket)} · total ${rp(r.harga_rp)}${r.diskon_rp ? ' (hemat ' + rp(r.diskon_rp) + ')' : ''}. Kirim ke Pemilik lewat WA. Setelah dibayar, tandai lunas di Cek Pembayaran.</small></div></div><pre class="tg-pesan">${esc(teks)}</pre>`;
      f.querySelector('.baris-tombol').innerHTML = `<button type="button" class="btn btn-garis" data-salin="${esc(teks)}">${ik('salin')}Salin pesan</button><button type="button" class="btn btn-utama" data-tg-wa>${ik('wa')}Kirim lewat WA</button>`;
      f.querySelector('[data-tg-wa]').addEventListener('click', () => bukaWa(nomorWa(kl.whatsapp), teks));
      toast('Tagihan dibuat.');
    } catch (er) { toast(er.message, true); b.disabled = false; }
  });
  d.showModal();
}
// Buka wa.me lewat pemilih WA (WhatsApp / WA Business / WA Web).
function bukaWa(no, teks) {
  if (!no) return;
  const a = document.createElement('a'); a.href = `https://wa.me/${no}?text=${encodeURIComponent(teks)}`; a.target = '_blank'; a.rel = 'noopener'; a.hidden = true;
  document.body.appendChild(a); a.click(); a.remove();
}
function kartuKodeBaru(k, em) {
  return `<section class="hero"><span class="pil">${ik('kunci')}Kode siap · ${esc(k.klinik)}</span><div class="kode-besar">${esc(k.kode)}</div><p>Kode ini bisa dilihat lagi di tab Kode Aktivasi. Berlaku sampai ${tglJam(k.berlaku_sampai)} dan hanya untuk satu instalasi.</p><p class="email-hero">${teksEmail(em)}</p><div class="baris-tombol"><button class="btn btn-putih" data-salin="${esc(k.kode)}">${ik('salin')}Salin kode</button>${pesanPemasangan(k)}</div></section>`;
}
const ALASAN_TOLAK = ['Transfer tidak ditemukan di mutasi', 'Nominal transfer tidak sesuai', 'Pesanan ganda', 'Pesanan iseng / uji coba', 'Pembeli minta dibatalkan'];
function dialogTolak(ps) {
  return new Promise((ok) => {
    const d = document.createElement('dialog'); d.className = 'tanya dlg-tolak';
    d.innerHTML = `<form method="dialog"><div class="tanya-kepala">${ik('silang')}<h2>Tolak pesanan ini?</h2></div><p>${esc(ps ? ps.nama_klinik + ' (' + ps.nomor + ')' : 'Pesanan')} dipindah ke daftar Batal. Data tidak dihapus dan bisa diaktifkan lagi bila ternyata pembeli sudah bayar.</p>
      <div class="alasan-pil">${ALASAN_TOLAK.map((a, i) => `<label><input type="radio" name="alasan" value="${esc(a)}"${i ? '' : ' checked'}><span>${esc(a)}</span></label>`).join('')}<label><input type="radio" name="alasan" value=""><span>Alasan lain</span></label></div>
      <label class="isian">Catatan (opsional)<input name="lain" maxlength="200" placeholder="Contoh: transfer atas nama lain, minta bukti ulang"></label>
      ${ps && nomorWa(ps.whatsapp) ? `<label class="cek-baris"><input type="checkbox" name="kabari" checked><span>${ik('wa')}Kabari pembeli lewat WhatsApp beserta alasannya</span></label>` : ''}
      <div class="baris-tombol"><button class="btn btn-garis" value="batal">Batal</button><button class="btn btn-merah" value="ya">${ik('silang')}Tolak pesanan</button></div></form>`;
    document.body.appendChild(d);
    d.addEventListener('close', () => {
      const f = d.querySelector('form');
      if (d.returnValue !== 'ya') ok(null);
      else ok({ alasan: [f.elements.alasan.value, f.elements.lain.value.trim()].filter(Boolean).join('. ') || 'Dibatalkan admin', kabari: !!(f.elements.kabari && f.elements.kabari.checked) });
      d.remove();
    });
    d.addEventListener('click', (e) => { if (e.target === d) d.close('batal'); });
    d.showModal();
  });
}
async function dialogKodeManual() {
  const kl = [...S.klinik].sort((a, b) => (a.instalasi_id ? 1 : 0) - (b.instalasi_id ? 1 : 0) || String(a.nama).localeCompare(b.nama));
  const d = document.createElement('dialog'); d.className = 'tanya dlg-kode';
  d.innerHTML = `<form method="dialog"><div class="tanya-kepala">${ik('kunci')}<h2>Buat kode aktivasi</h2></div>
    <p>Untuk klinik yang belum terpasang, misalnya pembayaran di luar website atau kode yang hilang. Kode lama klinik itu yang belum dipakai otomatis dicabut.</p>
    <label class="isian">Klinik<select name="klinik" required><option value="">Pilih klinik…</option>${kl.map((k) => `<option value="${esc(k.id)}"${k.instalasi_id ? ' disabled' : ''}>${esc(k.nama)}${k.kota ? ' · ' + esc(k.kota) : ''}${k.instalasi_id ? ' (sudah terpasang)' : ''}</option>`).join('')}</select></label>
    <div class="form"><label class="isian">Masa aktif lisensi<select name="bulan"><option value="">Ikuti pesanan terakhir</option>${[1, 3, 6, 12, 24].map((b) => `<option value="${b}">${b} bulan</option>`).join('')}</select></label>
    <label class="isian">Kode berlaku<select name="hari">${[7, 14, 30].map((h) => `<option value="${h}"${h === 14 ? ' selected' : ''}>${h} hari</option>`).join('')}</select></label></div>
    <small class="redup">Masa aktif hanya dipakai bila klinik Premium belum punya tanggal aktif. Klinik yang sudah terpasang tidak bisa diberi kode baru sebelum instalasinya dinonaktifkan.</small>
    <div class="baris-tombol"><button class="btn btn-garis" value="batal">Batal</button><button class="btn btn-utama" value="ya">${ik('kunci')}Buat kode</button></div></form>`;
  document.body.appendChild(d);
  d.addEventListener('click', (e) => { if (e.target === d) d.close('batal'); });
  const f = d.querySelector('form');
  f.addEventListener('submit', (e) => { if (e.submitter && e.submitter.value === 'ya' && !f.elements.klinik.value) { e.preventDefault(); toast('Pilih kliniknya dulu.', true); } });
  d.showModal();
  await new Promise((r) => d.addEventListener('close', r, { once: true }));
  const pilih = { klinik: f.elements.klinik.value, bulan: f.elements.bulan.value ? Number(f.elements.bulan.value) : null, hari: Number(f.elements.hari.value) };
  const ya = d.returnValue === 'ya'; d.remove();
  if (!ya || !pilih.klinik) return;
  try {
    let k, em;
    if (DEMO) {
      const id = 'demo-' + Date.now(), berlaku = new Date(Date.now() + pilih.hari * 864e5).toISOString();
      S.kode.unshift({ id, klinik_id: pilih.klinik, akhiran: 'D3M0', dibuat_pada: new Date().toISOString(), berlaku_sampai: berlaku });
      k = { id, kode: 'KGK-DEMO12-CONTOH-ABCDEF-D3M0', berlaku_sampai: berlaku, klinik: namaKlinik(pilih.klinik) }; em = await kirimEmailKode(id);
    } else {
      await muatPemasangUrl();
      k = await rpc('admin_buat_kode', { p_klinik: pilih.klinik, p_bulan: pilih.bulan, p_hari_berlaku: pilih.hari });
      em = await kirimEmailKode(k.id); await muat();
    }
    KODE_SARING = 'SEMUA'; await router(); pilihTabPesanan('kode'); $('#kodeBaru').innerHTML = kartuKodeBaru(k, em);
    $('#kodeBaru').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('Kode aktivasi dibuat untuk ' + k.klinik + '.');
  } catch (er) { toast(er.message, true); }
}
