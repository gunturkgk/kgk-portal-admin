-- V1.7.38: masa coba gratis per produk + tagihan upgrade/perpanjangan untuk klinik yang sudah ada. Hanya menambah.
alter table public.pesanan add column if not exists jenis text not null default 'BELI';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'pesanan_jenis_pesanan_check') then
    alter table public.pesanan add constraint pesanan_jenis_pesanan_check check (jenis in ('BELI', 'COBA', 'UPGRADE', 'PERPANJANG'));
  end if;
  alter table public.pesanan drop constraint if exists pesanan_periode_check;
  alter table public.pesanan add constraint pesanan_periode_check check (periode is null or periode ~ '^(BULANAN|TAHUNAN|COBA|[0-9]{1,2}_BULAN)$');
end $$;

-- ekstra produk: + coba_hari (0–60) dan upgrade {jenis RP|PERSEN, nilai} untuk klinik Lite yang pindah ke paket langganan.
create or replace function public.produk_ekstra_bersih_(e jsonb) returns jsonb
language plpgsql immutable set search_path to 'public' as $$
declare g jsonb := '[]'::jsonb; b jsonb := '[]'::jsonb; x jsonb; nilai jsonb; k text; v text; ch int := 0; up jsonb := null; uj text; un int;
begin
  if e is null or jsonb_typeof(e) <> 'object' then return '{}'::jsonb; end if;
  if jsonb_typeof(e->'galeri') = 'array' then
    for x in select * from jsonb_array_elements(e->'galeri') loop
      if jsonb_typeof(x) = 'object' and jsonb_array_length(g) < 8 and coalesce(x->>'url', '') <> '' and public.situs_url_ok_(x->>'url') then
        g := g || jsonb_build_object('url', x->>'url', 'judul', left(trim(coalesce(x->>'judul', '')), 80));
      end if;
    end loop;
  end if;
  if jsonb_typeof(e->'banding') = 'array' then
    for x in select * from jsonb_array_elements(e->'banding') loop
      if jsonb_typeof(x) = 'object' and jsonb_array_length(b) < 20 and length(trim(coalesce(x->>'fitur', ''))) > 0 then
        nilai := '{}'::jsonb;
        if jsonb_typeof(x->'nilai') = 'object' then
          for k, v in select key, left(trim(value), 40) from jsonb_each_text(x->'nilai') loop
            if k ~ '^[A-Za-z0-9_-]{1,60}$' and v <> '' then nilai := nilai || jsonb_build_object(k, v); end if;
          end loop;
        end if;
        b := b || jsonb_build_object('fitur', left(trim(x->>'fitur'), 80), 'nilai', nilai);
      end if;
    end loop;
  end if;
  if coalesce(e->>'coba_hari', '') ~ '^[0-9]{1,3}$' then ch := least(60, (e->>'coba_hari')::int); end if;
  if jsonb_typeof(e->'upgrade') = 'object' then
    uj := upper(coalesce(e->'upgrade'->>'jenis', ''));
    un := case when coalesce(e->'upgrade'->>'nilai', '') ~ '^[0-9]{1,9}$' then (e->'upgrade'->>'nilai')::int else 0 end;
    if uj = 'PERSEN' then un := least(un, 90); end if;
    if uj in ('RP', 'PERSEN') and un > 0 then up := jsonb_build_object('jenis', uj, 'nilai', un); end if;
  end if;
  return jsonb_build_object('galeri', g, 'banding', b, 'coba_hari', ch) || case when up is null then '{}'::jsonb else jsonb_build_object('upgrade', up) end;
end $$;


-- Tagihan buatan admin tetap boleh dibuat walau pemesanan online ditutup.
create or replace function public.buat_pesanan_toko_buka_() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if coalesce(current_setting('kgk.dari_admin', true), '') = '1' then return new; end if;
  if not coalesce((select (toko->>'buka')::boolean from public.pengaturan_portal where id = 1), false) then
    raise exception 'Pemesanan online belum dibuka. Hubungi kami lewat WhatsApp.';
  end if;
  return new;
end $$;

-- Potongan upgrade (Lite -> paket langganan) dari pengaturan produk.
create or replace function public.potongan_upgrade_(p_produk text, p_harga int) returns int
language sql stable set search_path to 'public' as $$
  select case when u is null then 0
              when u->>'jenis' = 'PERSEN' then floor(p_harga * least((u->>'nilai')::int, 90) / 100.0)::int
              else least(p_harga, (u->>'nilai')::int) end
  from (select ekstra->'upgrade' u from public.produk where kode = p_produk) s;
$$;

-- Pengunjung website minta masa coba (tanpa bayar). Satu kali per nomor WA / email per produk.
create or replace function public.minta_coba(p_produk text, p_nama_klinik text, p_nama_pemilik text, p_whatsapp text, p_email text, p_kota text default null, p_sumber text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare wa text := regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'); pr public.produk; hari int; nomor text; em text := lower(trim(coalesce(p_email, '')));
begin
  if wa like '0%' then wa := '62' || substr(wa, 2); end if;
  select * into pr from public.produk where kode = p_produk;
  if not found or pr.status <> 'TERSEDIA' then raise exception 'Produk ini belum bisa dicoba.'; end if;
  hari := coalesce((pr.ekstra->>'coba_hari')::int, 0);
  if hari < 1 then raise exception '% belum menyediakan masa coba gratis.', pr.nama; end if;
  if exists (select 1 from public.pesanan where produk = pr.kode and jenis = 'COBA' and status <> 'BATAL' and (whatsapp = wa or email = em))
     or exists (select 1 from public.klinik where produk = pr.kode and (regexp_replace(coalesce(whatsapp, ''), '[^0-9]', '', 'g') = wa or lower(coalesce(email, '')) = em)) then
    raise exception 'Nomor WhatsApp atau email ini sudah pernah terdaftar. Hubungi kami lewat WhatsApp bila butuh bantuan.';
  end if;
  if (select count(*) from public.pesanan where whatsapp = wa and dibuat_pada > now() - interval '1 day') >= 3 then raise exception 'Terlalu banyak permintaan dari nomor ini.'; end if;
  if (select count(*) from public.pesanan where dibuat_pada > now() - interval '1 hour') >= 30 then raise exception 'Sedang ramai. Coba lagi sebentar lagi.'; end if;
  nomor := 'CBA-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || public.kode_acak_(4);
  insert into public.pesanan (nomor, nama_klinik, nama_pemilik, whatsapp, email, kota, produk, paket, periode, bulan, harga_rp, harga_normal_rp, diskon_rp, sumber, jenis, catatan)
  values (nomor, trim(p_nama_klinik), trim(p_nama_pemilik), wa, em, nullif(trim(coalesce(p_kota, '')), ''), pr.kode, 'PREMIUM', 'COBA', null, 0, 0, 0,
          left(coalesce(p_sumber, 'website · coba gratis'), 120), 'COBA', 'Minta masa coba ' || hari || ' hari');
  perform public.catat_('website', 'COBA_DIMINTA', null, nomor, jsonb_build_object('produk', pr.kode, 'hari', hari));
  return jsonb_build_object('nomor', nomor, 'produk', pr.nama, 'hari', hari);
end $$;
revoke all on function public.minta_coba(text, text, text, text, text, text, text) from public;
grant execute on function public.minta_coba(text, text, text, text, text, text, text) to anon, authenticated;

-- Admin menyetujui masa coba: klinik baru berstatus DEMO dengan aktif_sampai = hari ini + N hari.
create or replace function public.admin_beri_coba(p_pesanan uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_(); ps public.pesanan; hari int; kl uuid; sampai date;
begin
  select * into ps from public.pesanan where id = p_pesanan for update;
  if not found then raise exception 'Pesanan tidak ditemukan.'; end if;
  if ps.jenis <> 'COBA' then raise exception 'Ini bukan permintaan masa coba.'; end if;
  if ps.status <> 'BARU' then raise exception 'Permintaan sudah %.', lower(ps.status); end if;
  hari := greatest(1, coalesce((select (ekstra->>'coba_hari')::int from public.produk where kode = ps.produk), 0));
  sampai := (now() at time zone 'Asia/Jakarta')::date + hari;
  insert into public.klinik (nama, kota, nama_pemilik, whatsapp, email, paket, produk, aktif_sampai)
  values (ps.nama_klinik, ps.kota, ps.nama_pemilik, ps.whatsapp, ps.email, 'DEMO', ps.produk, sampai) returning id into kl;
  update public.pesanan set status = 'LUNAS', lunas_pada = now(), lunas_oleh = admin, klinik_id = kl, catatan = 'Masa coba ' || hari || ' hari, sampai ' || to_char(sampai, 'DD-MM-YYYY') where id = ps.id;
  perform public.catat_(admin, 'COBA_DIBERI', kl, ps.nomor, jsonb_build_object('hari', hari, 'sampai', sampai));
  return jsonb_build_object('klinik_id', kl, 'hari', hari, 'aktif_sampai', sampai);
end $$;
revoke all on function public.admin_beri_coba(uuid) from public;
grant execute on function public.admin_beri_coba(uuid) to authenticated;

-- Admin membuat tagihan untuk klinik yang sudah ada (upgrade Lite -> langganan, perpanjangan, coba -> beli).
create or replace function public.admin_buat_tagihan(p_klinik uuid, p_paket_harga text, p_potongan_rp int default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_(); kl public.klinik; hp public.harga_paket; pot int; jn text; nomor text; wa text; baru public.pesanan;
begin
  select * into kl from public.klinik where id = p_klinik;
  if not found then raise exception 'Klinik tidak ditemukan.'; end if;
  if kl.dicabut_pada is not null then raise exception 'Lisensi klinik ini dicabut.'; end if;
  select * into hp from public.harga_paket where kode = p_paket_harga and aktif;
  if not found then raise exception 'Paket tidak tersedia.'; end if;
  if coalesce(hp.produk, 'kgk-basic') <> coalesce(kl.produk, 'kgk-basic') then raise exception 'Paket ini untuk produk lain.'; end if;
  if kl.paket = 'LITE' and hp.bulan is null then raise exception 'Klinik ini sudah memiliki Lite.'; end if;
  jn := case when kl.paket = 'LITE' and hp.bulan is not null then 'UPGRADE' when kl.paket = 'DEMO' then 'BELI' else 'PERPANJANG' end;
  pot := case when p_potongan_rp is not null then greatest(0, least(p_potongan_rp, hp.harga_rp))
              when jn = 'UPGRADE' then public.potongan_upgrade_(hp.produk, hp.harga_rp) else 0 end;
  wa := regexp_replace(coalesce(kl.whatsapp, ''), '[^0-9]', '', 'g'); if wa like '0%' then wa := '62' || substr(wa, 2); end if;
  if wa !~ '^62[0-9]{8,13}$' then raise exception 'Nomor WhatsApp klinik belum benar. Lengkapi dulu di detail klinik.'; end if;
  if coalesce(kl.email, '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Email klinik belum diisi. Lengkapi dulu di detail klinik.'; end if;
  if exists (select 1 from public.pesanan where klinik_id = kl.id and status = 'BARU') then raise exception 'Klinik ini masih punya tagihan yang belum dibayar.'; end if;
  perform set_config('kgk.dari_admin', '1', true);
  nomor := 'PSN-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || public.kode_acak_(4);
  insert into public.pesanan (nomor, nama_klinik, nama_pemilik, whatsapp, email, kota, produk, paket, periode, bulan, harga_rp, harga_normal_rp, diskon_rp, voucher, sumber, jenis, klinik_id, catatan)
  values (nomor, kl.nama, coalesce(nullif(kl.nama_pemilik, ''), kl.nama), wa, lower(kl.email), kl.kota, coalesce(hp.produk, 'kgk-basic'),
          case when hp.bulan is null then 'LITE' else 'PREMIUM' end,
          case when hp.bulan is null then null when hp.bulan = 1 then 'BULANAN' when hp.bulan = 12 then 'TAHUNAN' else hp.bulan || '_BULAN' end,
          hp.bulan, hp.harga_rp - pot, hp.harga_rp, pot, case when pot > 0 then case when jn = 'UPGRADE' then 'UPGRADE' else 'POTONGAN' end end,
          'portal · ' || lower(jn), jn, kl.id, case jn when 'UPGRADE' then 'Upgrade dari Lite' when 'PERPANJANG' then 'Perpanjangan' else 'Lanjut dari masa coba' end)
  returning * into baru;
  perform public.catat_(admin, 'TAGIHAN_DIBUAT', kl.id, nomor, jsonb_build_object('paket', hp.kode, 'jenis', jn, 'potongan', pot));
  return jsonb_build_object('id', baru.id, 'nomor', nomor, 'jenis', jn, 'paket', hp.nama, 'harga_rp', baru.harga_rp, 'harga_normal_rp', hp.harga_rp, 'diskon_rp', pot, 'whatsapp', wa, 'klinik', kl.nama);
end $$;
revoke all on function public.admin_buat_tagihan(uuid, text, int) from public;
grant execute on function public.admin_buat_tagihan(uuid, text, int) to authenticated;

-- Pesanan dari website milik klinik yang sudah ada (mis. selesai masa coba): hubungkan supaya tidak jadi klinik baru.
create or replace function public.admin_hubungkan_pesanan(p_pesanan uuid, p_klinik uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_(); ps public.pesanan; kl public.klinik;
begin
  select * into ps from public.pesanan where id = p_pesanan for update;
  if not found or ps.status <> 'BARU' then raise exception 'Pesanan tidak ditemukan atau sudah diproses.'; end if;
  if ps.jenis = 'COBA' then raise exception 'Permintaan masa coba tidak bisa dihubungkan.'; end if;
  select * into kl from public.klinik where id = p_klinik;
  if not found then raise exception 'Klinik tidak ditemukan.'; end if;
  if coalesce(kl.produk, 'kgk-basic') <> ps.produk then raise exception 'Produk pesanan berbeda dengan produk klinik.'; end if;
  if kl.paket = 'LITE' and ps.paket = 'LITE' then raise exception 'Klinik ini sudah memiliki Lite.'; end if;
  update public.pesanan set klinik_id = kl.id, jenis = case when kl.paket = 'LITE' then 'UPGRADE' when kl.paket = 'DEMO' then 'BELI' else 'PERPANJANG' end where id = ps.id;
  perform public.catat_(admin, 'PESANAN_DIHUBUNGKAN', kl.id, ps.nomor, '{}'::jsonb);
end $$;
revoke all on function public.admin_hubungkan_pesanan(uuid, uuid) from public;
grant execute on function public.admin_hubungkan_pesanan(uuid, uuid) to authenticated;

-- admin_tandai_lunas: tolak permintaan coba (pakai admin_beri_coba) dan perbarui klinik saat beli Lite setelah masa coba.
do $$
declare d text; a text := 'if ps.status <> ''BARU'' then raise exception ''Pesanan sudah %.'', lower(ps.status); end if;';
  b text := '  elsif ps.paket = ''PREMIUM'' then';
begin
  d := pg_get_functiondef('public.admin_tandai_lunas(uuid, integer, text, date, text)'::regprocedure);
  if position('admin_beri_coba' in d) = 0 then  -- belum ditambal
    if position(a in d) = 0 or position(b in d) = 0 then raise exception 'admin_tandai_lunas: pola tidak cocok'; end if;
    d := replace(d, a, a || E'\n  if ps.jenis = ''COBA'' then raise exception ''Ini permintaan masa coba. Gunakan tombol Beri masa coba (admin_beri_coba).''; end if;');
    d := replace(d, b, '  elsif ps.paket = ''LITE'' then' || E'\n    if (select produk from public.klinik where id = kl) <> ps.produk then raise exception ''Produk pesanan berbeda dengan produk klinik.''; end if;' ||
                       E'\n    update public.klinik set paket = ''LITE'', aktif_sampai = null where id = kl and paket in (''DEMO'', ''LITE'');' || E'\n' || b);
    d := replace(d, 'aktif_sampai = greatest(coalesce(aktif_sampai, current_date), current_date) + make_interval',
                    'aktif_sampai = (case when paket = ''DEMO'' then current_date else greatest(coalesce(aktif_sampai, current_date), current_date) end) + make_interval');
    if position('when paket = ''DEMO'' then current_date' in d) = 0 then raise exception 'admin_tandai_lunas: pola masa aktif tidak cocok'; end if;
    execute d;
  end if;
end $$;
