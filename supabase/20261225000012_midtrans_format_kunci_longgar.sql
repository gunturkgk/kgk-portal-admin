-- Dashboard Midtrans baru membuat Server Key dengan format yang belum tentu diawali (SB-)Mid-server-.
-- Ganti cek format di admin_simpan_midtrans menjadi: 16–300 karakter tanpa spasi.
-- (Isi fungsi sama dengan migrasi 20261225000011 kecuali baris regex.)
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

