-- Riwayat perpanjangan: admin_tandai_lunas mencatat masa aktif & paket sebelum dan sesudah di audit.rincian.
CREATE OR REPLACE FUNCTION public.admin_tandai_lunas(p_pesanan uuid, p_jumlah integer, p_metode text, p_diterima date, p_referensi text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  admin text := public.admin_wajib_();
  ps public.pesanan;
  kl uuid;
  bln integer;
  lama_sampai date; lama_paket text; baru_sampai date; baru_paket text;
begin
  select * into ps from public.pesanan where id = p_pesanan for update;
  if not found then raise exception 'Pesanan tidak ditemukan.'; end if;
  if ps.status <> 'BARU' then raise exception 'Pesanan sudah %.', lower(ps.status); end if;
  if ps.jenis = 'COBA' then raise exception 'Ini permintaan masa coba. Gunakan tombol Beri masa coba (admin_beri_coba).'; end if;
  if p_jumlah < ps.harga_rp then raise exception 'Jumlah kurang dari tagihan (Rp%).', ps.harga_rp; end if;
  bln := coalesce(ps.bulan, case ps.periode when 'TAHUNAN' then 12 when 'BULANAN' then 1 end);
  insert into public.pembayaran (pesanan_id, jumlah_rp, metode, diterima_pada, referensi, dicatat_oleh)
  values (ps.id, p_jumlah, p_metode, p_diterima, p_referensi, admin);
  kl := ps.klinik_id;
  if kl is not null then select aktif_sampai, paket into lama_sampai, lama_paket from public.klinik where id = kl; end if;
  if kl is null then
    insert into public.klinik (nama, kota, nama_pemilik, whatsapp, email, paket, produk)
    values (ps.nama_klinik, ps.kota, ps.nama_pemilik, ps.whatsapp, ps.email, ps.paket, ps.produk)
    returning id into kl;
  elsif ps.paket = 'LITE' then
    if (select produk from public.klinik where id = kl) <> ps.produk then raise exception 'Produk pesanan berbeda dengan produk klinik.'; end if;
    update public.klinik set paket = 'LITE', aktif_sampai = null where id = kl and paket in ('DEMO', 'LITE');
  elsif ps.paket = 'PREMIUM' then
    if (select produk from public.klinik where id = kl) <> ps.produk then raise exception 'Produk pesanan berbeda dengan produk klinik.'; end if;
    update public.klinik set paket = 'PREMIUM',
      aktif_sampai = (case when paket = 'DEMO' then current_date else greatest(coalesce(aktif_sampai, current_date), current_date) end) + make_interval(months => coalesce(bln, 1))
    where id = kl;
  end if;
  select aktif_sampai, paket into baru_sampai, baru_paket from public.klinik where id = kl;
  update public.pesanan set status = 'LUNAS', lunas_pada = now(), lunas_oleh = admin, klinik_id = kl where id = ps.id;
  perform public.catat_(admin, 'PESANAN_LUNAS', kl, ps.nomor, jsonb_build_object('jumlah_rp', p_jumlah, 'metode', p_metode, 'produk', ps.produk,
    'paket_sebelum', lama_paket, 'aktif_sebelum', lama_sampai, 'paket_sesudah', baru_paket, 'aktif_sesudah', baru_sampai, 'bulan', bln));
  return jsonb_build_object('klinik_id', kl, 'perpanjangan', ps.klinik_id is not null, 'bulan', bln, 'aktif_sebelum', lama_sampai, 'aktif_sesudah', baru_sampai);
end $function$;
