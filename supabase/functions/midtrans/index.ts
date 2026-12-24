// Fungsi server Midtrans untuk KGK Production.
// - aksi "buat"  (dari website): membuat transaksi Snap untuk tagihan → mengembalikan redirect_url.
// - aksi "tes"   (dari Portal, admin): mengecek Server Key ke Midtrans.
// - notifikasi   (dari Midtrans): cek tanda tangan, cek ulang status ke Midtrans, lalu tandai lunas.
// Deploy dengan verify_jwt = false (Midtrans tidak mengirim JWT). Kunci Midtrans dibaca dari tabel rahasia_portal.

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SITUS = 'https://kgkproduction.my.id';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function rpc(nama: string, body: Record<string, unknown>, token = SB_SERVICE) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${nama}`, {
    method: 'POST',
    headers: { apikey: SB_SERVICE, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const t = await r.text();
  const d = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error((d && (d.message || d.hint)) || 'Gagal ' + nama);
  return d;
}

type Konfig = { server_key: string | null; signature_key: string | null; produksi: boolean; aktif: boolean };
const snapUrl = (k: Konfig) => (k.produksi ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com') + '/snap/v1/transactions';
const apiUrl = (k: Konfig) => (k.produksi ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com');
const basic = (k: Konfig) => 'Basic ' + btoa(k.server_key + ':');

async function sha512(s: string) {
  const b = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// Perbandingan waktu-tetap supaya tanda tangan tidak bisa ditebak per huruf.
function sama(a: string, b: string) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

const NAMA_PAKET: Record<string, string> = { BULANAN: 'bulanan', TAHUNAN: 'tahunan' };

async function buat(body: Record<string, string>) {
  const k: Konfig = await rpc('midtrans_konfig_', {});
  if (!k.aktif || !k.server_key) return json({ ok: false, pesan: 'Bayar otomatis sedang tidak aktif. Silakan bayar manual.' }, 400);
  const p = await rpc('midtrans_siapkan_', { p_nomor: body.nomor, p_whatsapp: body.wa });
  if (p.redirect_lama) return json({ ok: true, redirect_url: p.redirect_lama, order_id: p.order_lama });
  const order = `${p.nomor}-${Date.now().toString(36).toUpperCase()}`.slice(0, 50);
  const kembali = `${SITUS}/beli.html?bayar=${encodeURIComponent(p.nomor)}&wa=${encodeURIComponent(p.whatsapp)}${p.produk && p.produk !== 'kgk-basic' ? '&p=' + encodeURIComponent(p.produk) : ''}`;
  const nama = `${p.jenis === 'PERPANJANG' ? 'Perpanjangan' : p.jenis === 'UPGRADE' ? 'Upgrade' : 'Pembelian'} ${p.paket === 'LITE' ? 'Lite' : 'Premium ' + (NAMA_PAKET[p.periode] || '')}`.trim().slice(0, 50);
  const r = await fetch(snapUrl(k), {
    method: 'POST',
    headers: {
      Authorization: basic(k), 'Content-Type': 'application/json', Accept: 'application/json',
      'X-Override-Notification': `${SB_URL}/functions/v1/midtrans`,
    },
    body: JSON.stringify({
      transaction_details: { order_id: order, gross_amount: p.jumlah_rp },
      item_details: [{ id: p.nomor.slice(0, 50), price: p.jumlah_rp, quantity: 1, name: nama }],
      customer_details: { first_name: String(p.nama_pemilik || p.nama_klinik).slice(0, 50), email: p.email, phone: p.whatsapp },
      enabled_payments: ['other_qris', 'gopay', 'bca_va', 'bni_va', 'bri_va', 'cimb_va', 'permata_va', 'echannel', 'other_va'],
      callbacks: { finish: kembali },
      expiry: { unit: 'hours', duration: 24 },
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.redirect_url) {
    console.error('snap gagal', r.status, JSON.stringify(d));
    return json({ ok: false, pesan: 'Midtrans belum bisa dihubungi. Silakan bayar manual atau coba lagi.' }, 502);
  }
  await rpc('midtrans_simpan_', { p_order: order, p_pesanan: p.pesanan_id, p_jumlah: p.jumlah_rp, p_redirect: d.redirect_url });
  return json({ ok: true, redirect_url: d.redirect_url, order_id: order });
}

async function tes(token: string) {
  // Pastikan pemanggil admin Portal (fungsi ini menolak selain admin).
  await rpc('admin_status_midtrans', {}, token);
  const k: Konfig = await rpc('midtrans_konfig_', {});
  if (!k.server_key) return json({ ok: false, pesan: 'Server Key belum diisi.' });
  if (!k.produksi && /^Mid-server-/.test(k.server_key)) return json({ ok: false, pesan: 'Yang tersimpan di kolom Server Key sepertinya Signature Secret Key. Server Key Sandbox ada di tabel Server Keys dan diawali SB-Mid-server-.' });
  if (/Mid-server-/.test(k.server_key) && k.produksi === k.server_key.startsWith('SB-')) {
    return json({ ok: false, pesan: k.produksi ? 'Mode Produksi tapi kunci yang tersimpan kunci Sandbox (diawali SB-).' : 'Mode Uji coba (Sandbox) tapi kunci yang tersimpan kunci Produksi.' });
  }
  // Order yang pasti tidak ada: 404 berarti kunci diterima, 401 berarti kunci salah.
  const r = await fetch(`${apiUrl(k)}/v2/kgk-tes-koneksi-${Date.now()}/status`, { headers: { Authorization: basic(k), Accept: 'application/json' } });
  const d = await r.json().catch(() => ({}));
  const kode = String(d.status_code || r.status);
  if (kode === '401') return json({ ok: false, pesan: 'Server Key ditolak Midtrans. Salin ulang dari Midtrans › Settings › Access Keys.' });
  if (kode === '404' || kode === '200') return json({ ok: true, pesan: `Server Key diterima Midtrans (${k.produksi ? 'Produksi' : 'Uji coba / Sandbox'}).${k.signature_key ? '' : ' Signature Secret Key belum diisi, jadi pemberitahuan lunas belum bisa dicek.'}` });
  return json({ ok: false, pesan: 'Jawaban Midtrans tidak biasa: ' + (d.status_message || kode) });
}

async function notifikasi(n: Record<string, string>) {
  const k: Konfig = await rpc('midtrans_konfig_', {});
  if (!k.server_key) return json({ ok: false }, 503);
  // Sejak 28 Okt 2026 Midtrans menandatangani dengan Signature Secret Key; kunci lama (Server Key) tetap dicoba.
  const tt = String(n.signature_key || '');
  const calon = [k.signature_key, k.server_key].filter(Boolean) as string[];
  let cocok = false;
  for (const c of calon) if (sama(await sha512(`${n.order_id}${n.status_code}${n.gross_amount}${c}`), tt)) cocok = true;
  if (!cocok) { console.warn('tanda tangan salah', n.order_id); return json({ ok: false }, 403); }
  // Jangan percaya isi notifikasi begitu saja: tanya langsung ke Midtrans.
  const r = await fetch(`${apiUrl(k)}/v2/${encodeURIComponent(n.order_id)}/status`, { headers: { Authorization: basic(k), Accept: 'application/json' } });
  const s = await r.json().catch(() => ({}));
  // Pesanan contoh dari tombol "Test notification URL" tidak ada di Midtrans: jawab OK tanpa memproses apa pun.
  if (r.status === 404 || String(s.status_code || '') === '404') { console.log('pesanan tidak dikenal (tes?)', n.order_id); return json({ ok: true, diproses: false }); }
  if (!r.ok || s.order_id !== n.order_id) { console.error('cek status gagal', r.status, JSON.stringify(s)); return json({ ok: false }, 502); }
  let status = String(s.transaction_status || '');
  if (status === 'capture' && s.fraud_status && s.fraud_status !== 'accept') status = 'pending';
  const hasil = await rpc('midtrans_proses_', {
    p_order: s.order_id, p_status: status, p_tipe: s.payment_type || null, p_jumlah: Number(s.gross_amount || 0),
    p_mentah: { transaction_id: s.transaction_id, payment_type: s.payment_type, transaction_status: s.transaction_status, fraud_status: s.fraud_status, settlement_time: s.settlement_time, va_numbers: s.va_numbers, issuer: s.issuer, acquirer: s.acquirer },
  });
  console.log('notifikasi', s.order_id, status, JSON.stringify(hasil));
  return json({ ok: true });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false }, 405);
  let body: Record<string, string>;
  try { body = await req.json(); } catch { return json({ ok: false, pesan: 'Permintaan tidak terbaca.' }, 400); }
  try {
    if (body.signature_key && body.order_id) return await notifikasi(body);
    if (body.aksi === 'buat') return await buat(body);
    if (body.aksi === 'tes') return await tes((req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
    return json({ ok: false, pesan: 'Aksi tidak dikenal.' }, 400);
  } catch (e) {
    console.error(e);
    return json({ ok: false, pesan: (e as Error).message }, 400);
  }
});
