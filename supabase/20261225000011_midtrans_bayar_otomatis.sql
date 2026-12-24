-- Bayar otomatis lewat Midtrans: pembayaran yang dikonfirmasi Midtrans langsung menandai pesanan lunas
-- (perpanjangan/upgrade memperpanjang masa aktif; pembelian baru membuat kode aktivasi dan mengirim email).

-- 1. Pelaku sistem: hanya fungsi server (kunci service_role) yang boleh bertindak sebagai 'midtrans'.
CREATE OR REPLACE FUNCTION public.admin_wajib_()
 RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if current_setting('kgk.pelaku_sistem', true) = 'midtrans' and coalesce(auth.jwt() ->> 'role', '') = 'service_role' then
    return 'midtrans';
  end if;
  if not public.is_admin() then
    raise exception 'Hanya admin portal.' using errcode = '42501';
  end if;
  return lower(auth.jwt() ->> 'email');
end $function$;

-- 2. Kunci rahasia: tanpa akses dari browser sama sekali.
create table if not exists public.rahasia_portal (
  kunci text primary key, nilai text not null, diubah_pada timestamptz not null default now(), diubah_oleh text);
alter table public.rahasia_portal enable row level security;
revoke all on public.rahasia_portal from anon, authenticated;

create table if not exists public.midtrans_transaksi (
  order_id text primary key,
  pesanan_id uuid not null references public.pesanan(id) on delete cascade,
  jumlah_rp integer not null,
  status text not null default 'DIBUAT',
  tipe_bayar text,
  redirect_url text,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz,
  mentah jsonb);
create index if not exists midtrans_transaksi_pesanan on public.midtrans_transaksi(pesanan_id);
alter table public.midtrans_transaksi enable row level security;
revoke all on public.midtrans_transaksi from anon;
grant select on public.midtrans_transaksi to authenticated;
drop policy if exists midtrans_transaksi_admin on public.midtrans_transaksi;
create policy midtrans_transaksi_admin on public.midtrans_transaksi for select to authenticated using (public.is_admin());

-- 3. Pengaturan dari Portal.
create or replace function public.admin_simpan_midtrans(p_server_key text, p_client_key text, p_produksi boolean, p_aktif boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_();
begin
  if nullif(trim(coalesce(p_server_key, '')), '') is not null then
    if trim(p_server_key) !~ '^(SB-)?Mid-server-[A-Za-z0-9_-]{8,}$' then raise exception 'Server Key tidak dikenali. Salin dari Midtrans › Settings › Access Keys.'; end if;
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

create or replace function public.admin_status_midtrans()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare sk text; ck text;
begin
  perform public.admin_wajib_();
  select nilai into sk from public.rahasia_portal where kunci = 'midtrans_server_key';
  select nilai into ck from public.rahasia_portal where kunci = 'midtrans_client_key';
  return jsonb_build_object(
    'ada_server_key', sk is not null, 'server_key_akhir', right(sk, 4), 'server_key_sandbox', sk like 'SB-%',
    'client_key', ck,
    'produksi', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_produksi'), 'false')::boolean,
    'aktif', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_aktif'), 'false')::boolean,
    'diubah_pada', (select max(diubah_pada) from public.rahasia_portal where kunci like 'midtrans_%'),
    'transaksi_30_hari', (select count(*) from public.midtrans_transaksi where dibuat_pada > now() - interval '30 days'),
    'lunas_30_hari', (select count(*) from public.midtrans_transaksi where status = 'LUNAS' and dibuat_pada > now() - interval '30 days'));
end $$;

-- Website: hanya tahu apakah tombol bayar otomatis boleh tampil.
create or replace function public.midtrans_publik()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('aktif',
    coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_aktif'), 'false')::boolean
    and exists (select 1 from public.rahasia_portal where kunci = 'midtrans_server_key'));
$$;

-- Pembeli kembali dari Midtrans: cek status pesannya sendiri (nomor + WA harus cocok).
create or replace function public.status_bayar(p_nomor text, p_whatsapp text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare wa text := regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'); p public.pesanan; kl public.klinik;
begin
  if wa like '0%' then wa := '62' || substr(wa, 2); end if;
  select * into p from public.pesanan where nomor = upper(trim(coalesce(p_nomor, ''))) and whatsapp = wa;
  if not found then return jsonb_build_object('ada', false); end if;
  select * into kl from public.klinik where id = p.klinik_id;
  return jsonb_build_object('ada', true, 'status', p.status, 'jenis', p.jenis, 'baru', p.status = 'LUNAS' and p.lunas_oleh = 'midtrans' and p.lunas_pada > now() - interval '2 days',
    'aktif_sampai', case when p.status = 'LUNAS' then kl.aktif_sampai end, 'paket', case when p.status = 'LUNAS' then kl.paket end, 'email', p.email);
end $$;

-- 4. Khusus fungsi server (service_role).
create or replace function public.midtrans_konfig_()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('server_key', (select nilai from public.rahasia_portal where kunci = 'midtrans_server_key'),
    'produksi', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_produksi'), 'false')::boolean,
    'aktif', coalesce((select nilai from public.rahasia_portal where kunci = 'midtrans_aktif'), 'false')::boolean);
$$;

create or replace function public.midtrans_siapkan_(p_nomor text, p_whatsapp text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare p public.pesanan := public.pesanan_pembeli_(p_nomor, p_whatsapp); t public.midtrans_transaksi;
begin
  if p.id is null then raise exception 'Tagihan tidak ditemukan atau sudah dibayar.'; end if;
  if p.jenis = 'COBA' or p.harga_rp <= 0 then raise exception 'Tagihan ini tidak perlu dibayar.'; end if;
  -- Pakai lagi link yang masih berlaku (dibuat < 23 jam lalu, jumlah sama).
  select * into t from public.midtrans_transaksi where pesanan_id = p.id and status in ('DIBUAT', 'MENUNGGU') and jumlah_rp = p.harga_rp
    and dibuat_pada > now() - interval '23 hours' and redirect_url is not null order by dibuat_pada desc limit 1;
  return jsonb_build_object('pesanan_id', p.id, 'nomor', p.nomor, 'jumlah_rp', p.harga_rp, 'nama_klinik', p.nama_klinik, 'nama_pemilik', p.nama_pemilik,
    'email', p.email, 'whatsapp', p.whatsapp, 'produk', p.produk, 'paket', p.paket, 'periode', p.periode, 'jenis', p.jenis,
    'order_lama', t.order_id, 'redirect_lama', t.redirect_url);
end $$;

create or replace function public.midtrans_simpan_(p_order text, p_pesanan uuid, p_jumlah integer, p_redirect text)
returns void language sql security definer set search_path to 'public' as $$
  insert into public.midtrans_transaksi (order_id, pesanan_id, jumlah_rp, redirect_url) values (p_order, p_pesanan, p_jumlah, p_redirect)
  on conflict (order_id) do update set redirect_url = excluded.redirect_url;
$$;

-- Dipanggil setelah notifikasi Midtrans terverifikasi (tanda tangan + cek ulang status ke Midtrans).
create or replace function public.midtrans_proses_(p_order text, p_status text, p_tipe text, p_jumlah numeric, p_mentah jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare t public.midtrans_transaksi; ps public.pesanan; r jsonb; k jsonb; met text; e jsonb := null;
begin
  select * into t from public.midtrans_transaksi where order_id = p_order for update;
  if not found then return jsonb_build_object('ok', false, 'alasan', 'order tidak dikenal'); end if;
  update public.midtrans_transaksi set tipe_bayar = coalesce(p_tipe, tipe_bayar), diperbarui_pada = now(), mentah = p_mentah where order_id = p_order;
  if p_status in ('expire', 'cancel', 'deny', 'failure') then
    update public.midtrans_transaksi set status = upper(p_status) where order_id = p_order and status <> 'LUNAS';
    return jsonb_build_object('ok', true, 'status', upper(p_status));
  end if;
  if p_status = 'pending' then
    update public.midtrans_transaksi set status = 'MENUNGGU' where order_id = p_order and status = 'DIBUAT';
    return jsonb_build_object('ok', true, 'status', 'MENUNGGU');
  end if;
  if p_status not in ('settlement', 'capture') then return jsonb_build_object('ok', true, 'status', p_status, 'diabaikan', true); end if;
  if t.status = 'LUNAS' then return jsonb_build_object('ok', true, 'status', 'LUNAS', 'sudah', true); end if;
  update public.midtrans_transaksi set status = 'LUNAS' where order_id = p_order;
  select * into ps from public.pesanan where id = t.pesanan_id;
  if ps.status <> 'BARU' then
    perform public.catat_('midtrans', 'MIDTRANS_GANDA', ps.klinik_id, ps.nomor, jsonb_build_object('order_id', p_order, 'jumlah_rp', p_jumlah, 'status_pesanan', ps.status));
    return jsonb_build_object('ok', true, 'status', 'LUNAS', 'catatan', 'pesanan sudah ' || lower(ps.status) || ', perlu dicek manual');
  end if;
  if p_jumlah < ps.harga_rp then
    perform public.catat_('midtrans', 'MIDTRANS_KURANG', ps.klinik_id, ps.nomor, jsonb_build_object('order_id', p_order, 'jumlah_rp', p_jumlah, 'tagihan', ps.harga_rp));
    update public.midtrans_transaksi set status = 'PERLU_CEK' where order_id = p_order;
    return jsonb_build_object('ok', false, 'alasan', 'jumlah kurang');
  end if;
  met := case when p_tipe = 'qris' then 'QRIS' when p_tipe in ('gopay', 'shopeepay') then 'EWALLET' else 'TRANSFER' end;
  perform set_config('kgk.pelaku_sistem', 'midtrans', true);
  begin
    r := public.admin_tandai_lunas(ps.id, p_jumlah::integer, met, (now() at time zone 'Asia/Jakarta')::date, left('Midtrans ' || coalesce(p_tipe, '') || ' ' || p_order, 120));
  exception when others then
    perform set_config('kgk.pelaku_sistem', '', true);
    update public.midtrans_transaksi set status = 'PERLU_CEK' where order_id = p_order;
    perform public.catat_('midtrans', 'MIDTRANS_GAGAL', ps.klinik_id, ps.nomor, jsonb_build_object('order_id', p_order, 'jumlah_rp', p_jumlah, 'pesan', sqlerrm));
    return jsonb_build_object('ok', false, 'status', 'PERLU_CEK', 'alasan', sqlerrm);
  end;
  if not coalesce((r ->> 'perpanjangan')::boolean, false) then
    -- Pembelian baru: buat kode aktivasi (berlaku 14 hari) lalu kirim ke email pembeli.
    begin
      k := public.admin_buat_kode((r ->> 'klinik_id')::uuid, coalesce((r ->> 'bulan')::integer, 12), 14);
      begin
        e := public.admin_kirim_kode_email((k ->> 'id')::uuid);
      exception when others then
        perform public.catat_('midtrans', 'KODE_EMAIL_GAGAL', (r ->> 'klinik_id')::uuid, ps.nomor, jsonb_build_object('pesan', sqlerrm));
      end;
    exception when others then
      perform public.catat_('midtrans', 'KODE_GAGAL', (r ->> 'klinik_id')::uuid, ps.nomor, jsonb_build_object('pesan', sqlerrm));
    end;
  end if;
  perform set_config('kgk.pelaku_sistem', '', true);
  return jsonb_build_object('ok', true, 'status', 'LUNAS', 'lunas', r, 'kode', k is not null, 'email', e is not null);
end $$;

revoke all on function public.midtrans_konfig_() from public, anon, authenticated;
revoke all on function public.midtrans_siapkan_(text, text) from public, anon, authenticated;
revoke all on function public.midtrans_simpan_(text, uuid, integer, text) from public, anon, authenticated;
revoke all on function public.midtrans_proses_(text, text, text, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.midtrans_konfig_() to service_role;
grant execute on function public.midtrans_siapkan_(text, text) to service_role;
grant execute on function public.midtrans_simpan_(text, uuid, integer, text) to service_role;
grant execute on function public.midtrans_proses_(text, text, text, numeric, jsonb) to service_role;
revoke all on function public.admin_simpan_midtrans(text, text, boolean, boolean) from public, anon;
revoke all on function public.admin_status_midtrans() from public, anon;
grant execute on function public.admin_simpan_midtrans(text, text, boolean, boolean) to authenticated;
grant execute on function public.admin_status_midtrans() to authenticated;
grant execute on function public.midtrans_publik() to anon, authenticated;
grant execute on function public.status_bayar(text, text) to anon, authenticated;
