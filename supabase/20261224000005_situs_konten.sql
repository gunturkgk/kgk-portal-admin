-- V1.7.33: konten website (testimoni, FAQ, banner promo, jam CS, SEO, pemantau pengunjung, galeri) + urutan paket.
-- Teks disimpan di pengaturan_portal.situs; gambar di Storage bucket publik "situs" (hanya Pemilik yang boleh unggah).
alter table public.pengaturan_portal add column if not exists situs jsonb not null default '{}'::jsonb;

create or replace function public.situs_url_ok_(u text) returns boolean language sql immutable as $$
  select u is null or u = '' or (u ~ '^https://kpduxeprdxwjognwoetm\.supabase\.co/storage/v1/object/public/situs/[A-Za-z0-9/_.-]+(\?v=[0-9]+)?$' and length(u) < 300);
$$;

create or replace function public.situs_bersih_(s jsonb) returns jsonb language plpgsql immutable set search_path = public as $$
declare x jsonb; tes jsonb := '[]'; faq jsonb := '[]'; gal jsonb := '[]'; hari jsonb := '[]'; b jsonb := coalesce(s->'banner', '{}'); j jsonb := coalesce(s->'jam_cs', '{}');
  seo jsonb := coalesce(s->'seo', '{}'); an jsonb := coalesce(s->'analitik', '{}'); i int; ga text; px text; lk text;
begin
  for x in select * from jsonb_array_elements(case when jsonb_typeof(s->'testimoni') = 'array' then s->'testimoni' else '[]' end) limit 20 loop
    if not public.situs_url_ok_(x->>'foto') then raise exception 'Foto testimoni tidak valid.'; end if;
    if trim(coalesce(x->>'isi', '')) = '' then continue; end if;
    tes := tes || jsonb_build_array(jsonb_build_object('nama', left(trim(coalesce(x->>'nama', '')), 60), 'peran', left(trim(coalesce(x->>'peran', '')), 80),
      'foto', nullif(x->>'foto', ''), 'bintang', greatest(1, least(5, coalesce(nullif(x->>'bintang', '')::int, 5))),
      'isi', left(trim(x->>'isi'), 400), 'tampil', coalesce((x->>'tampil')::boolean, true)));
  end loop;
  for x in select * from jsonb_array_elements(case when jsonb_typeof(s->'faq') = 'array' then s->'faq' else '[]' end) limit 30 loop
    if trim(coalesce(x->>'tanya', '')) = '' or trim(coalesce(x->>'jawab', '')) = '' then continue; end if;
    faq := faq || jsonb_build_array(jsonb_build_object('tanya', left(trim(x->>'tanya'), 160), 'jawab', left(trim(x->>'jawab'), 800), 'tampil', coalesce((x->>'tampil')::boolean, true)));
  end loop;
  for x in select * from jsonb_array_elements(case when jsonb_typeof(s->'galeri') = 'array' then s->'galeri' else '[]' end) limit 12 loop
    if coalesce(x->>'url', '') = '' then continue; end if;
    if not public.situs_url_ok_(x->>'url') then raise exception 'Gambar galeri tidak valid.'; end if;
    gal := gal || jsonb_build_array(jsonb_build_object('url', x->>'url', 'teks', left(trim(coalesce(x->>'teks', '')), 80)));
  end loop;
  for i in 0..6 loop
    x := coalesce(j->'hari'->i, '{}');
    hari := hari || jsonb_build_array(jsonb_build_object('buka', coalesce((x->>'buka')::boolean, i between 1 and 6),
      'dari', case when coalesce(x->>'dari', '') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then x->>'dari' else '08:00' end,
      'sampai', case when coalesce(x->>'sampai', '') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then x->>'sampai' else '17:00' end));
  end loop;
  lk := trim(coalesce(b->>'link', ''));
  if lk <> '' and lk !~ '^(https://[^\s"<>]+|[A-Za-z0-9_./?=&#-]+)$' then raise exception 'Link banner tidak valid.'; end if;
  ga := upper(trim(coalesce(an->>'ga', ''))); px := regexp_replace(coalesce(an->>'pixel', ''), '[^0-9]', '', 'g');
  if ga <> '' and ga !~ '^G-[A-Z0-9]{4,15}$' then raise exception 'ID Google Analytics harus berbentuk G-XXXXXXX.'; end if;
  if px <> '' and length(px) not between 8 and 20 then raise exception 'ID Meta Pixel tidak valid.'; end if;
  if not public.situs_url_ok_(seo->>'gambar') then raise exception 'Gambar tampilan link tidak valid.'; end if;
  return jsonb_build_object('testimoni', tes, 'faq', faq, 'galeri', gal,
    'banner', jsonb_build_object('aktif', coalesce((b->>'aktif')::boolean, false), 'teks', left(trim(coalesce(b->>'teks', '')), 140), 'link', left(lk, 200),
      'tombol', left(trim(coalesce(b->>'tombol', '')), 30),
      'warna', case when b->>'warna' in ('merah', 'oranye', 'hijau', 'biru', 'ungu', 'gelap') then b->>'warna' else 'merah' end,
      'mulai', case when coalesce(b->>'mulai', '') ~ '^\d{4}-\d{2}-\d{2}' then left(b->>'mulai', 25) else '' end,
      'sampai', case when coalesce(b->>'sampai', '') ~ '^\d{4}-\d{2}-\d{2}' then left(b->>'sampai', 25) else '' end,
      'hitung', coalesce((b->>'hitung')::boolean, true)),
    'jam_cs', jsonb_build_object('aktif', coalesce((j->>'aktif')::boolean, false), 'hari', hari, 'catatan', left(trim(coalesce(j->>'catatan', '')), 120)),
    'seo', jsonb_build_object('judul', left(trim(coalesce(seo->>'judul', '')), 70), 'deskripsi', left(trim(coalesce(seo->>'deskripsi', '')), 160), 'gambar', nullif(seo->>'gambar', '')),
    'analitik', jsonb_build_object('ga', ga, 'pixel', px));
end $$;

-- Hanya bagian yang boleh dilihat publik: yang disembunyikan dan banner di luar jadwal tidak dikirim.
create or replace function public.situs_publik_(s jsonb) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'testimoni', coalesce((select jsonb_agg(x - 'tampil') from jsonb_array_elements(coalesce(s->'testimoni', '[]')) x where coalesce((x->>'tampil')::boolean, true)), '[]'),
    'faq', coalesce((select jsonb_agg(x - 'tampil') from jsonb_array_elements(coalesce(s->'faq', '[]')) x where coalesce((x->>'tampil')::boolean, true)), '[]'),
    'galeri', coalesce(s->'galeri', '[]'),
    'banner', case when coalesce((s->'banner'->>'aktif')::boolean, false) and coalesce(s->'banner'->>'teks', '') <> ''
        and (coalesce(s->'banner'->>'mulai', '') = '' or (s->'banner'->>'mulai')::timestamptz <= now())
        and (coalesce(s->'banner'->>'sampai', '') = '' or (s->'banner'->>'sampai')::timestamptz > now()) then s->'banner' end,
    'jam_cs', case when coalesce((s->'jam_cs'->>'aktif')::boolean, false) then s->'jam_cs' end,
    'seo', s->'seo', 'analitik', s->'analitik');
$$;

create or replace function public.admin_simpan_situs(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare saya text := public.pemilik_wajib_(); s jsonb := public.situs_bersih_(coalesce(p, '{}'));
begin
  update public.pengaturan_portal set situs = s, diubah_oleh = saya, diubah_pada = now() where id = 1;
  perform public.catat_(saya, 'SITUS_DIUBAH', null, 'situs', jsonb_build_object('testimoni', jsonb_array_length(s->'testimoni'), 'faq', jsonb_array_length(s->'faq'), 'galeri', jsonb_array_length(s->'galeri'), 'banner', s->'banner'->'aktif'));
  return public.admin_toko();
end $$;
revoke all on function public.admin_simpan_situs(jsonb) from public, anon;
grant execute on function public.admin_simpan_situs(jsonb) to authenticated;

create or replace function public.admin_toko() returns jsonb language plpgsql stable security definer set search_path = public as $function$
begin
  perform public.admin_wajib_();
  return jsonb_build_object(
    'toko', (select toko from public.pengaturan_portal where id = 1),
    'situs', (select situs from public.pengaturan_portal where id = 1),
    'produk', coalesce((select jsonb_agg(to_jsonb(r) || jsonb_build_object(
                 'jumlah_klinik', (select count(*) from public.klinik k where k.produk = r.kode),
                 'jumlah_pesanan', (select count(*) from public.pesanan s where s.produk = r.kode),
                 'jumlah_minat', (select count(*) from public.minat m where m.produk = r.kode))
               order by r.urutan, r.nama) from public.produk r), '[]'::jsonb),
    'paket', coalesce((select jsonb_agg(to_jsonb(h) order by h.produk, h.urutan, h.kode) from public.harga_paket h), '[]'::jsonb),
    'voucher', coalesce((select jsonb_agg(to_jsonb(v) order by v.aktif desc, v.dibuat_pada desc) from public.voucher v), '[]'::jsonb),
    'minat', coalesce((select jsonb_agg(to_jsonb(m) order by m.dibuat_pada desc)
               from (select * from public.minat order by dibuat_pada desc limit 500) m), '[]'::jsonb));
end $function$;

-- Urutan paket ikut disimpan (tombol naik/turun di Portal).
create or replace function public.admin_simpan_toko(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $function$
declare saya text := public.pemilik_wajib_(); t jsonb := public.toko_bersih_(coalesce(p->'toko', '{}'::jsonb)); x jsonb;
begin
  if t->>'buka' = 'true' and (t->>'whatsapp' = '' or ((t->>'bank' = '' or t->>'rekening' = '' or t->>'atas_nama' = '') and t->>'qris' is null and t->'ewallet' = '{}'::jsonb)) then
    raise exception 'Isi WhatsApp, lalu rekening lengkap (bank, nomor, nama), e-wallet atau QRIS sebelum membuka toko.';
  end if;
  if jsonb_typeof(coalesce(p->'paket', '[]')) <> 'array' then raise exception 'Daftar paket tidak valid.'; end if;
  for x in select * from jsonb_array_elements(coalesce(p->'paket', '[]'::jsonb)) loop
    if (x->>'harga_rp')::bigint < 0 or (x->>'harga_rp')::bigint > 100000000 then raise exception 'Harga paket tidak valid.'; end if;
    if nullif(x->>'harga_coret', '') is not null and ((x->>'harga_coret')::bigint < 0 or (x->>'harga_coret')::bigint > 100000000) then raise exception 'Harga coret tidak valid.'; end if;
    update public.harga_paket set
      nama = coalesce(nullif(left(trim(x->>'nama'), 80), ''), nama),
      harga_rp = (x->>'harga_rp')::integer,
      harga_coret = nullif(nullif(x->>'harga_coret', '')::integer, 0),
      label_promo = left(trim(coalesce(x->>'label_promo', '')), 40),
      keterangan = left(coalesce(x->>'keterangan', ''), 400),
      aktif = coalesce((x->>'aktif')::boolean, aktif),
      urutan = case when coalesce(x->>'urutan', '') ~ '^[0-9]{1,4}$' then (x->>'urutan')::smallint else urutan end
    where kode = x->>'kode';
  end loop;
  update public.pengaturan_portal set toko = t, diubah_oleh = saya, diubah_pada = now() where id = 1;
  perform public.catat_(saya, 'TOKO_DIUBAH', null, 'toko', jsonb_build_object('buka', t->'buka', 'bank', t->>'bank', 'qris', t->>'qris' is not null, 'ewallet', t->'ewallet' <> '{}'::jsonb));
  return public.admin_toko();
end $function$;

create or replace function public.toko_publik() returns jsonb language sql stable security definer set search_path = public as $function$
  select jsonb_build_object(
    'nama_portal', p.nama_portal, 'logo', p.logo, 'tema', p.tema,
    'situs', public.situs_publik_(p.situs),
    'nama_website', nullif(p.toko->>'nama_website', ''), 'slogan_website', nullif(p.toko->>'slogan_website', ''),
    'buka', coalesce((p.toko->>'buka')::boolean, false),
    'whatsapp', p.toko->>'whatsapp',
    'profil', jsonb_build_object('teks', nullif(p.toko->>'profil_teks', ''), 'pengelola', nullif(p.toko->>'profil_pengelola', ''),
      'peran', nullif(p.toko->>'profil_peran', ''), 'kota', nullif(p.toko->>'profil_kota', ''), 'sejak', nullif(p.toko->>'profil_sejak', ''),
      'email', nullif(p.toko->>'profil_email', ''), 'instagram', nullif(p.toko->>'profil_instagram', ''), 'tiktok', nullif(p.toko->>'profil_tiktok', ''),
      'facebook', nullif(p.toko->>'profil_facebook', ''), 'youtube', nullif(p.toko->>'profil_youtube', ''), 'foto', p.toko->>'profil_foto'),
    'bank', case when (p.toko->>'buka')::boolean then p.toko->>'bank' end,
    'rekening', case when (p.toko->>'buka')::boolean then p.toko->>'rekening' end,
    'atas_nama', case when (p.toko->>'buka')::boolean then p.toko->>'atas_nama' end,
    'catatan', case when (p.toko->>'buka')::boolean then p.toko->>'catatan' end,
    'qris', case when (p.toko->>'buka')::boolean then p.toko->>'qris' end,
    'ewallet', case when (p.toko->>'buka')::boolean then coalesce(p.toko->'ewallet', '{}'::jsonb) else '{}'::jsonb end,
    'ada_voucher', case when (p.toko->>'buka')::boolean then exists (select 1 from public.voucher v where v.aktif) else false end,
    'produk', coalesce((
      select jsonb_agg(jsonb_build_object('kode', r.kode, 'nama', r.nama, 'untuk', r.untuk, 'tagline', r.tagline,
                                          'deskripsi', r.deskripsi, 'fitur', r.fitur, 'ikon', r.ikon, 'warna', r.warna,
                                          'halaman', r.halaman, 'demo', r.demo,
                                          'status', case when r.status = 'TERSEDIA' and not coalesce((p.toko->>'buka')::boolean, false)
                                                         then 'TERSEDIA_TUTUP' else r.status end)
             order by r.urutan, r.nama)
      from public.produk r where r.status <> 'SEMBUNYI'), '[]'::jsonb),
    'paket', case when (p.toko->>'buka')::boolean then coalesce((
      select jsonb_agg(jsonb_build_object('kode', h.kode, 'produk', h.produk, 'nama', h.nama, 'harga_rp', h.harga_rp, 'bulan', h.bulan,
                                          'keterangan', h.keterangan,
                                          'harga_coret', case when h.harga_coret > h.harga_rp then h.harga_coret end, 'label_promo', nullif(h.label_promo, ''))
             order by h.urutan, h.kode)
      from public.harga_paket h join public.produk r on r.kode = h.produk
      where h.aktif and r.status = 'TERSEDIA'), '[]'::jsonb) else '[]'::jsonb end)
  from public.pengaturan_portal p where p.id = 1;
$function$;

-- Storage: bucket publik "situs" (baca semua orang, tulis hanya Pemilik portal), maks 1 MB, gambar saja.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('situs', 'situs', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "situs pemilik unggah" on storage.objects;
drop policy if exists "situs pemilik ubah" on storage.objects;
drop policy if exists "situs pemilik hapus" on storage.objects;
create policy "situs pemilik unggah" on storage.objects for insert to authenticated with check (bucket_id = 'situs' and public.is_pemilik());
create policy "situs pemilik ubah" on storage.objects for update to authenticated using (bucket_id = 'situs' and public.is_pemilik()) with check (bucket_id = 'situs' and public.is_pemilik());
create policy "situs pemilik hapus" on storage.objects for delete to authenticated using (bucket_id = 'situs' and public.is_pemilik());
