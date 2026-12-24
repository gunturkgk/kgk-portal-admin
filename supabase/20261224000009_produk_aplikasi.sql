-- V1.7.39: produk yang memakai aplikasi (kode & rilis) produk lain, mis. KGK Pro Terapis Gigi = aplikasi KGK Pro Dental (kgk-basic).
alter table public.produk add column if not exists aplikasi text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'produk_aplikasi_fkey') then
    alter table public.produk add constraint produk_aplikasi_fkey foreign key (aplikasi) references public.produk(kode) on update cascade;
  end if;
end $$;
create or replace function public.produk_aplikasi_(p_produk text) returns text
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select nullif(aplikasi, '') from public.produk where kode = p_produk), p_produk);
$$;
create or replace function public.rilis_terbaru_(p_produk text) returns public.rilis
language sql stable security definer set search_path to 'public' as $$
  select * from public.rilis where produk = public.produk_aplikasi_(p_produk) and aktif and sasaran = 'SEMUA' order by dibuat_pada desc, id desc limit 1;
$$;
create or replace function public.rilis_untuk_klinik_(p_klinik uuid) returns public.rilis
language sql stable security definer set search_path to 'public' as $$
  select r.* from public.rilis r join public.klinik k on k.id = p_klinik and r.produk = public.produk_aplikasi_(k.produk)
   where r.aktif and (r.sasaran = 'SEMUA' or exists (select 1 from public.rilis_klinik rk where rk.rilis_id = r.id and rk.klinik_id = p_klinik))
   order by r.dibuat_pada desc, r.id desc limit 1;
$$;
do $$
declare d text;
begin
  d := pg_get_functiondef('public.aktivasi_klinik(text, text, text, text, text)'::regprocedure);
  if position('produk_aplikasi_' in d) = 0 then
    if position('if coalesce(nullif(p_produk, ''''), ''kgk-basic'') <> kl.produk then' in d) = 0 then raise exception 'aktivasi_klinik: pola tidak cocok'; end if;
    execute replace(d, 'if coalesce(nullif(p_produk, ''''), ''kgk-basic'') <> kl.produk then', 'if coalesce(nullif(p_produk, ''''), ''kgk-basic'') <> public.produk_aplikasi_(kl.produk) then');
  end if;
  d := pg_get_functiondef('public.admin_rilis_sasaran(bigint, text, uuid[], boolean)'::regprocedure);
  if position('produk_aplikasi_' in d) = 0 then
    if position('and k.produk = r.produk' in d) = 0 then raise exception 'admin_rilis_sasaran: pola tidak cocok'; end if;
    execute replace(d, 'and k.produk = r.produk', 'and public.produk_aplikasi_(k.produk) = r.produk');
  end if;
end $$;
update public.produk set aplikasi = 'kgk-basic' where kode = 'kgk-pro-terapis-gigi' and aplikasi is null;

-- Migration produk_halaman_param: halaman khusus boleh membawa ?p=<kode produk> (halaman beli yang sama untuk produk lain).
alter table public.produk drop constraint if exists produk_halaman_check;
alter table public.produk add constraint produk_halaman_check check (halaman is null or halaman ~ '^[a-z0-9._-]{1,60}(\?p=[a-z0-9-]{3,30})?$');
update public.produk set halaman = 'beli.html?p=kgk-pro-terapis-gigi' where kode = 'kgk-pro-terapis-gigi';
-- Data (dijalankan sekali): 3 paket TERAPIS_LITE / TERAPIS_PREMIUM_BULANAN / TERAPIS_PREMIUM_TAHUNAN, tagline, deskripsi, 6 fitur.
