-- Dashboard Midtrans baru (sejak 28 Okt 2026): signature_key notifikasi = SHA512(order_id+status_code+gross_amount+Signature Secret Key),
-- bukan lagi Server Key. Simpan Signature Secret Key terpisah (hanya di server).
-- Juga perbaiki regex migrasi 12: Postgres membatasi pengulangan maks 255.
create or replace function public.admin_simpan_midtrans(p_server_key text, p_client_key text, p_produksi boolean, p_aktif boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_();
begin
  if nullif(trim(coalesce(p_server_key, '')), '') is not null then
    if trim(p_server_key) !~ '^[A-Za-z0-9_:.=+/-]{16,255}$' then raise exception 'Server Key tidak dikenali. Salin utuh dari Midtrans › Settings › Access Keys.'; end if;
    insert into public.rahasia_portal (kunci, nilai, diubah_oleh) values ('midtrans_server_key', trim(p_server_key), admin)
      on conflict (kunci) do update set nilai = excluded.nilai, diubah_pada = now(), diubah_oleh = admin;
  end if;
  if nullif(trim(coalesce(p_client_key, '')), '') is not null then
    insert into public.rahasia_portal (kunci, nilai, diubah_oleh) values ('midtrans_client_key', trim(p_client_key), admin)
      on conflict (kunci) do update set nilai = excluded.nilai, diubah_pada = now(), diubah_oleh = admin;
  end if;
  insert into public.rahasia_portal (kunci, nilai, diubah_oleh) values ('midtrans_produksi', coalesce(p_produksi, false)::text, admin), ('midtrans_aktif', coalesce(p_aktif, false)::text, admin)
    on conflict (kunci) do update set nilai = excluded.nilai, diubah_pada = now(), diubah_oleh = admin;
  if coalesce(p_aktif, false) and not exists (select 1 from public.rahasia_portal where kunci = 'midtrans_server_key') then
    raise exception 'Isi Server Key dulu sebelum menyalakan bayar otomatis.';
  end if;
  perform public.catat_(admin, 'MIDTRANS_DIATUR', null, 'midtrans', jsonb_build_object('produksi', coalesce(p_produksi, false), 'aktif', coalesce(p_aktif, false), 'kunci_baru', nullif(trim(coalesce(p_server_key, '')), '') is not null));
  return public.admin_status_midtrans();
end $$;


create or replace function public.admin_simpan_midtrans(p_server_key text, p_client_key text, p_produksi boolean, p_aktif boolean, p_signature_key text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_();
begin
  if nullif(trim(coalesce(p_signature_key, '')), '') is not null then
    if trim(p_signature_key) !~ '^[A-Za-z0-9_:.=+/-]{16,255}$' then raise exception 'Signature Secret Key tidak dikenali. Salin utuh dari Midtrans › Settings › Access Keys.'; end if;
    insert into public.rahasia_portal (kunci, nilai, diubah_oleh) values ('midtrans_signature_key', trim(p_signature_key), admin)
      on conflict (kunci) do update set nilai = excluded.nilai, diubah_pada = now(), diubah_oleh = admin;
  end if;
  return public.admin_simpan_midtrans(p_server_key, p_client_key, p_produksi, p_aktif);
end $$;
revoke all on function public.admin_simpan_midtrans(text, text, boolean, boolean, text) from public, anon;
grant execute on function public.admin_simpan_midtrans(text, text, boolean, boolean, text) to authenticated;

create or replace function public.admin_status_midtrans()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare sk text; ck text; sg text;
begin
  perform public.admin_wajib_();
  select nilai into sk from public.rahasia_portal where kunci = 'midtrans_server_key';
  select nilai into ck from public.rahasia_portal where kunci = 'midtrans_client_key';
  select nilai into sg from public.rahasia_portal where kunci = 'midtrans_signature_key';
  return jsonb_build_object(
    'ada_server_key', sk is not null, 'server_key_akhir', right(sk, 4), 'server_key_sandbox', sk like 'SB-%',
    'ada_signature_key', sg is not null, 'signature_key_akhir', right(sg, 4),
    'client_key', ck,
    'produksi', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_produksi'), 'false')::boolean,
    'aktif', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_aktif'), 'false')::boolean,
    'diubah_pada', (select max(diubah_pada) from public.rahasia_portal where kunci like 'midtrans_%'),
    'transaksi_30_hari', (select count(*) from public.midtrans_transaksi where dibuat_pada > now() - interval '30 days'),
    'lunas_30_hari', (select count(*) from public.midtrans_transaksi where status = 'LUNAS' and dibuat_pada > now() - interval '30 days'));
end $$;

create or replace function public.midtrans_konfig_()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('server_key', (select nilai from public.rahasia_portal where kunci = 'midtrans_server_key'),
    'signature_key', (select nilai from public.rahasia_portal where kunci = 'midtrans_signature_key'),
    'produksi', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_produksi'), 'false')::boolean,
    'aktif', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_aktif'), 'false')::boolean);
$$;
revoke all on function public.midtrans_konfig_() from public, anon, authenticated;
grant execute on function public.midtrans_konfig_() to service_role;
