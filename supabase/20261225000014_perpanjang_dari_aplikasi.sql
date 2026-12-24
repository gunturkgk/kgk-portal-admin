-- Aplikasi V1.6.711.160 + Portal V1.7.48
-- 1) Aplikasi klinik bisa membuat tagihan perpanjangan sendiri (tombol "Perpanjang sekarang"), bertanda tangan instalasi.
-- 2) kabar_klinik juga mengirim masa aktif, nama produk (nama aplikasi), tagihan terbuka dan pilihan paket.
-- 3) Perpanjangan sementara N hari saat pembeli mengunggah bukti transfer (pengaturan toko, 0 = mati, bawaan mati).
--    Saat lunas atau dibatalkan, masa aktif dikembalikan dulu ke tanggal aslinya, jadi perpanjangan tidak terhitung dobel.
-- Fungsi lama ditambal dengan replace() pada definisinya; tiap tambalan memeriksa jangkarnya supaya tidak diam-diam gagal.

alter table public.pesanan add column if not exists aktif_asli date, add column if not exists sementara_sampai date;

create or replace function public.tagihan_terbuka_(p_klinik uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('nomor', p.nomor, 'harga_rp', p.harga_rp, 'jenis', p.jenis, 'paket', p.paket, 'periode', p.periode,
    'dibuat_pada', p.dibuat_pada, 'sementara_sampai', p.sementara_sampai,
    'link', 'https://kgkproduction.my.id/beli.html?bayar=' || p.nomor || '&wa=' || p.whatsapp
            || case when coalesce(p.produk, 'kgk-basic') <> 'kgk-basic' then '&p=' || p.produk else '' end)
  from public.pesanan p
  where p.klinik_id = p_klinik and p.status = 'BARU' and p.jenis <> 'COBA'
  order by p.dibuat_pada desc limit 1
$$;

create or replace function public.pilihan_perpanjang_(p_produk text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('kode', h.kode, 'nama', h.nama, 'harga_rp', h.harga_rp, 'bulan', h.bulan) order by h.urutan, h.kode), '[]'::jsonb)
  from public.harga_paket h
  where h.aktif and h.bulan is not null and coalesce(h.produk, 'kgk-basic') = coalesce(p_produk, 'kgk-basic')
$$;

revoke all on function public.tagihan_terbuka_(uuid) from public, anon, authenticated;
revoke all on function public.pilihan_perpanjang_(text) from public, anon, authenticated;

-- Tagihan dari aplikasi. isi: {paket_harga, whatsapp?, email?, ganti?}
create or replace function public.tagihan_dari_aplikasi(p_instalasi text, p_waktu bigint, p_isi text, p_tanda text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  ins public.instalasi := public.verifikasi_klinik_(p_instalasi, p_waktu, p_isi, p_tanda);
  kl public.klinik; hp public.harga_paket; isi jsonb; v_kode text; wa text; em text; v_nomor text; jn text; ada jsonb; ps public.pesanan;
begin
  begin isi := coalesce(nullif(p_isi, '')::jsonb, '{}'::jsonb); exception when others then isi := '{}'::jsonb; end;
  select * into kl from public.klinik where id = ins.klinik_id for update;
  if not found then return jsonb_build_object('ok', false, 'pesan', 'Klinik tidak ditemukan di Portal.'); end if;
  if kl.dicabut_pada is not null then return jsonb_build_object('ok', false, 'pesan', 'Lisensi klinik ini dicabut. Hubungi Tim KGK.'); end if;
  if kl.paket = 'LITE' then return jsonb_build_object('ok', false, 'pesan', 'Paket Lite sekali bayar dan tidak perlu diperpanjang. Untuk pindah ke Premium, hubungi Tim KGK.'); end if;

  ada := public.tagihan_terbuka_(kl.id);
  if ada is not null and coalesce((isi->>'ganti')::boolean, false) then
    select * into ps from public.pesanan where nomor = ada->>'nomor' for update;
    if exists (select 1 from public.pesanan_bukti b where b.pesanan_id = ps.id)
       or exists (select 1 from public.midtrans_transaksi t where t.pesanan_id = ps.id and t.status in ('MENUNGGU', 'LUNAS')) then
      return jsonb_build_object('ok', false, 'pesan', 'Tagihan ini sudah ada pembayaran yang sedang diproses, jadi paketnya tidak bisa diganti.') || ada;
    end if;
    if ps.sementara_sampai is not null then
      update public.klinik set aktif_sampai = ps.aktif_asli where id = kl.id and aktif_sampai = ps.sementara_sampai;
    end if;
    update public.pesanan set status = 'BATAL', catatan = 'Diganti paket dari aplikasi' where id = ps.id;
    perform public.catat_('aplikasi', 'PESANAN_BATAL', kl.id, ps.nomor, jsonb_build_object('alasan', 'ganti paket dari aplikasi'));
    ada := null;
  end if;
  if ada is not null then return jsonb_build_object('ok', true, 'baru', false) || ada; end if;

  v_kode := isi->>'paket_harga';
  select * into hp from public.harga_paket h where h.kode = v_kode and h.aktif and h.bulan is not null;
  if not found or coalesce(hp.produk, 'kgk-basic') <> coalesce(kl.produk, 'kgk-basic') then
    return jsonb_build_object('ok', false, 'pesan', 'Pilih paket perpanjangan dulu.', 'pilihan', public.pilihan_perpanjang_(kl.produk));
  end if;

  wa := regexp_replace(coalesce(nullif(kl.whatsapp, ''), isi->>'whatsapp', ''), '[^0-9]', '', 'g');
  if wa like '0%' then wa := '62' || substr(wa, 2); end if;
  if wa !~ '^62[0-9]{8,13}$' then
    return jsonb_build_object('ok', false, 'perlu', 'whatsapp', 'pesan', 'Nomor WhatsApp klinik belum tercatat di Portal. Isi nomor WhatsApp Pemilik, lalu coba lagi.');
  end if;
  em := lower(btrim(coalesce(nullif(kl.email, ''), isi->>'email', '')));
  if em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    return jsonb_build_object('ok', false, 'perlu', 'email', 'pesan', 'Email klinik belum tercatat di Portal. Isi email Pemilik, lalu coba lagi.');
  end if;
  update public.klinik set whatsapp = coalesce(nullif(whatsapp, ''), wa), email = coalesce(nullif(email, ''), em) where id = kl.id;

  jn := case when kl.paket = 'DEMO' then 'BELI' else 'PERPANJANG' end;
  perform set_config('kgk.dari_admin', '1', true);
  v_nomor := 'PSN-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || public.kode_acak_(4);
  insert into public.pesanan (nomor, nama_klinik, nama_pemilik, whatsapp, email, kota, produk, paket, periode, bulan, harga_rp, harga_normal_rp, diskon_rp, sumber, jenis, klinik_id, catatan)
  values (v_nomor, kl.nama, coalesce(nullif(kl.nama_pemilik, ''), kl.nama), wa, em, kl.kota, coalesce(hp.produk, 'kgk-basic'), 'PREMIUM',
          case when hp.bulan = 1 then 'BULANAN' when hp.bulan = 12 then 'TAHUNAN' else hp.bulan || '_BULAN' end,
          hp.bulan, hp.harga_rp, hp.harga_rp, 0, 'aplikasi · ' || lower(jn), jn, kl.id,
          case jn when 'PERPANJANG' then 'Perpanjangan dari aplikasi' else 'Lanjut dari masa coba (aplikasi)' end);
  perform public.catat_('aplikasi', 'TAGIHAN_DIBUAT', kl.id, v_nomor, jsonb_build_object('paket', hp.kode, 'jenis', jn, 'dari', 'aplikasi'));
  return jsonb_build_object('ok', true, 'baru', true) || public.tagihan_terbuka_(kl.id);
end $$;
revoke all on function public.tagihan_dari_aplikasi(text, bigint, text, text) from public;
grant execute on function public.tagihan_dari_aplikasi(text, bigint, text, text) to anon, authenticated;

do $patch$
declare d text; asal text;
begin
  -- kabar_klinik: + masa_aktif, tagihan, pilihan
  asal := pg_get_functiondef('public.kabar_klinik(text,bigint,text,text)'::regprocedure);
  d := replace(asal, $a$    'minta_bantuan',$a$, $b$    'masa_aktif', jsonb_build_object('paket', kl.paket, 'aktif_sampai', kl.aktif_sampai, 'produk', coalesce(kl.produk, 'kgk-basic'),
      'nama_produk', (select x.nama from public.produk x where x.kode = coalesce(kl.produk, 'kgk-basic')), 'dicabut', kl.dicabut_pada is not null),
    'tagihan', public.tagihan_terbuka_(kl.id),
    'pilihan', case when kl.paket in ('PREMIUM', 'DEMO') then public.pilihan_perpanjang_(kl.produk) else '[]'::jsonb end,
    'minta_bantuan',$b$);
  if d = asal then raise exception 'Tambalan kabar_klinik gagal: jangkar tidak ditemukan.'; end if;
  execute d;

  -- toko_bersih_: + perpanjang_sementara_hari (0..7)
  asal := pg_get_functiondef('public.toko_bersih_(jsonb)'::regprocedure);
  d := replace(asal, $a$    'profil_foto', foto);$a$, $b$    'profil_foto', foto,
    'perpanjang_sementara_hari', least(7, greatest(0, coalesce(nullif(regexp_replace(coalesce(t->>'perpanjang_sementara_hari', ''), '[^0-9]', '', 'g'), '')::int, 0))));$b$);
  if d = asal then raise exception 'Tambalan toko_bersih_ gagal: jangkar tidak ditemukan.'; end if;
  execute d;

  -- kirim_bukti: perpanjangan sementara
  asal := pg_get_functiondef('public.kirim_bukti(text,text,text,text)'::regprocedure);
  d := replace(asal, $a$n integer := 0;$a$, $b$n integer := 0; hari integer; lama date; smt date;$b$);
  d := replace(d, $a$  update public.pesanan set metode_dipilih = coalesce(met, metode_dipilih) where id = p.id;$a$, $b$  update public.pesanan set metode_dipilih = coalesce(met, metode_dipilih) where id = p.id;
  -- Perpanjangan sementara selama bukti diperiksa (Portal › Website & Toko › Pembayaran; 0 = mati).
  hari := coalesce(nullif(regexp_replace(coalesce((select toko->>'perpanjang_sementara_hari' from public.pengaturan_portal where id = 1), ''), '[^0-9]', '', 'g'), '')::int, 0);
  if hari > 0 and p.jenis = 'PERPANJANG' and p.klinik_id is not null and p.sementara_sampai is null then
    select aktif_sampai into lama from public.klinik where id = p.klinik_id and paket = 'PREMIUM' and dicabut_pada is null;
    if found and coalesce(lama, current_date - 1) < current_date + hari then
      smt := current_date + hari;
      update public.klinik set aktif_sampai = smt where id = p.klinik_id;
      update public.pesanan set aktif_asli = lama, sementara_sampai = smt where id = p.id;
      perform public.catat_('website', 'PERPANJANG_SEMENTARA', p.klinik_id, p.nomor, jsonb_build_object('hari', hari, 'aktif_sebelum', lama, 'aktif_sementara', smt));
    end if;
  end if;$b$);
  d := replace(d, $a$  return jsonb_build_object('ok', true);
end$a$, $b$  return jsonb_build_object('ok', true, 'sementara_sampai', smt);
end$b$);
  if position('sementara_sampai = smt' in d) = 0 or position($a$'sementara_sampai', smt$a$ in d) = 0 or position('hari integer' in d) = 0 then
    raise exception 'Tambalan kirim_bukti gagal: jangkar tidak ditemukan.';
  end if;
  execute d;

  -- admin_tandai_lunas: kembalikan masa aktif asli sebelum menghitung perpanjangan
  asal := pg_get_functiondef('public.admin_tandai_lunas(uuid,integer,text,date,text)'::regprocedure);
  d := replace(asal, $a$  kl := ps.klinik_id;
$a$, $b$  kl := ps.klinik_id;
  if kl is not null and ps.sementara_sampai is not null then
    update public.klinik set aktif_sampai = ps.aktif_asli where id = kl and aktif_sampai = ps.sementara_sampai;
  end if;
$b$);
  if d = asal then raise exception 'Tambalan admin_tandai_lunas gagal: jangkar tidak ditemukan.'; end if;
  execute d;

  -- admin_batal_pesanan: batalkan perpanjangan sementara
  asal := pg_get_functiondef('public.admin_batal_pesanan(uuid,text)'::regprocedure);
  d := replace(asal, $a$  update public.pesanan set status = 'BATAL',$a$, $b$  if ps.klinik_id is not null and ps.sementara_sampai is not null then
    update public.klinik set aktif_sampai = ps.aktif_asli where id = ps.klinik_id and aktif_sampai = ps.sementara_sampai;
  end if;
  update public.pesanan set status = 'BATAL',$b$);
  if d = asal then raise exception 'Tambalan admin_batal_pesanan gagal: jangkar tidak ditemukan.'; end if;
  execute d;
end $patch$;

-- 4) Portal › Klinik: catatan internal & label per klinik (hanya admin; tidak terlihat oleh klinik).
alter table public.klinik add column if not exists catatan_internal text, add column if not exists label text[] not null default '{}';
create or replace function public.admin_simpan_catatan_klinik(p_klinik uuid, p_catatan text, p_label text[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare admin text := public.admin_wajib_(); lb text[];
begin
  select coalesce(array_agg(distinct x order by x), '{}') into lb
  from (select left(btrim(regexp_replace(v, '\s+', ' ', 'g')), 24) x from unnest(coalesce(p_label, '{}')) v) t where x <> '';
  if array_length(lb, 1) > 8 then raise exception 'Maksimal 8 label per klinik.'; end if;
  update public.klinik set catatan_internal = nullif(left(btrim(coalesce(p_catatan, '')), 2000), ''), label = lb where id = p_klinik;
  if not found then raise exception 'Klinik tidak ditemukan.'; end if;
  perform public.catat_(admin, 'CATATAN_KLINIK', p_klinik, null, jsonb_build_object('label', lb));
  return jsonb_build_object('ok', true, 'label', lb);
end $$;
revoke all on function public.admin_simpan_catatan_klinik(uuid, text, text[]) from public, anon;
grant execute on function public.admin_simpan_catatan_klinik(uuid, text, text[]) to authenticated;
