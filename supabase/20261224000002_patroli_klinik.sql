-- V1.6.711.154 / Portal V1.7.28: patroli. Portal mengingatkan update & meminta Akses Bantuan; Pemilik menjawab di aplikasi.
alter table public.klinik add column if not exists pengingat_update_pada timestamptz;
alter table public.klinik add column if not exists pengingat_update_versi text;
create table if not exists public.permintaan_bantuan (
  id bigint generated always as identity primary key,
  klinik_id uuid not null references public.klinik(id) on delete cascade,
  alasan text not null,
  jam integer not null default 24 check (jam between 1 and 72),
  diminta_oleh text not null,
  diminta_pada timestamptz not null default now(),
  dijawab text check (dijawab in ('IZIN', 'TOLAK')),
  dijawab_oleh text,
  dijawab_pada timestamptz
);
create index if not exists permintaan_bantuan_klinik on public.permintaan_bantuan (klinik_id, diminta_pada desc);
alter table public.permintaan_bantuan enable row level security;
revoke all on public.permintaan_bantuan from anon, authenticated;

create or replace view public.v_klinik with (security_invoker = true) as
 SELECT k.id, k.nama, k.kota, k.alamat, k.lat, k.lng, k.nama_pemilik, k.whatsapp, k.email, k.paket, k.aktif_sampai,
    status_lisensi_(k.*) AS status_lisensi, k.dibuat_pada, i.id AS instalasi_id, i.aktif_pada, i.versi, i.lapor_terakhir,
    l.akun_aktif, l.persiapan_selesai, l.cadangan_ok, l.cadangan_pada, l.galat_kode, l.zona_waktu, l.email_sisa,
    l.drive_terpakai_mb, l.drive_kuota_mb, l.wa_sisa, l.wa_aktif_sampai, l.trigger_jalan, l.trigger_total,
    ( SELECT lb.kota FROM lokasi_buka lb WHERE lb.instalasi_id = i.id ORDER BY lb.waktu DESC LIMIT 1) AS kota_buka_terakhir,
    ( SELECT count(*) AS count FROM lokasi_buka lb WHERE lb.instalasi_id = i.id AND lb.waktu > (now() - '7 days'::interval)
        AND k.kota IS NOT NULL AND lb.kota IS NOT NULL AND lower(lb.kota) <> lower(k.kota)) AS buka_luar_kota_7h,
    ( SELECT count(*) AS count FROM audit a WHERE a.klinik_id = k.id AND a.aksi = 'AKTIVASI_GANDA'::text AND a.waktu > (now() - '30 days'::interval)) AS aktivasi_ganda_30h,
    ( SELECT ab.berlaku_sampai FROM akses_bantuan ab WHERE ab.klinik_id = k.id AND ab.dicabut_pada IS NULL AND ab.berlaku_sampai > now()
        ORDER BY ab.diminta_pada DESC LIMIT 1) AS bantuan_sampai,
    k.produk, l.db_sel_terpakai, l.db_sel_persen, l.db_sheet, l.db_file_mb, l.props_kb, l.diterima_pada AS laporan_pada,
    i.app_url, k.alamat_pendek, i.script_id,
    k.pengingat_update_pada, k.pengingat_update_versi,
    ( SELECT pb.diminta_pada FROM permintaan_bantuan pb WHERE pb.klinik_id = k.id AND pb.dijawab IS NULL AND pb.diminta_pada > now() - interval '3 days'
        ORDER BY pb.diminta_pada DESC LIMIT 1) AS minta_bantuan_pada
   FROM klinik k
     LEFT JOIN LATERAL ( SELECT i_1.id, i_1.aktif_pada, i_1.versi, i_1.lapor_terakhir, i_1.app_url, i_1.script_id
           FROM instalasi i_1 WHERE i_1.klinik_id = k.id AND i_1.nonaktif_pada IS NULL ORDER BY i_1.aktif_pada DESC LIMIT 1) i ON true
     LEFT JOIN LATERAL ( SELECT l_1.id, l_1.instalasi_id, l_1.diterima_pada, l_1.versi, l_1.status_lisensi_klinik, l_1.akun_aktif,
            l_1.persiapan_selesai, l_1.cadangan_ok, l_1.cadangan_pada, l_1.galat_kode, l_1.zona_waktu, l_1.email_sisa,
            l_1.drive_terpakai_mb, l_1.drive_kuota_mb, l_1.wa_sisa, l_1.wa_aktif_sampai, l_1.trigger_jalan, l_1.trigger_total,
            l_1.db_sel_terpakai, l_1.db_sel_persen, l_1.db_sheet, l_1.db_file_mb, l_1.props_kb
           FROM laporan l_1 WHERE l_1.instalasi_id = i.id ORDER BY l_1.diterima_pada DESC LIMIT 1) l ON true
  WHERE is_admin();

create or replace function public.admin_ingatkan_update(p_klinik uuid[])
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.admin_wajib_(); k record; n integer := 0; r public.rilis;
begin
  for k in select * from public.klinik where id = any (coalesce(p_klinik, '{}'::uuid[])) loop
    r := public.rilis_untuk_klinik_(k.id);
    if r.id is null then continue; end if;
    update public.klinik set pengingat_update_pada = now(), pengingat_update_versi = r.versi where id = k.id;
    perform public.catat_(admin, 'INGATKAN_UPDATE', k.id, r.versi, '{}');
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'jumlah', n);
end $$;
revoke all on function public.admin_ingatkan_update(uuid[]) from public, anon;
grant execute on function public.admin_ingatkan_update(uuid[]) to authenticated;

create or replace function public.admin_minta_bantuan(p_klinik uuid, p_alasan text, p_jam integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare admin text := public.pemilik_wajib_(); pb public.permintaan_bantuan;
begin
  if length(trim(coalesce(p_alasan, ''))) < 5 then raise exception 'Tulis alasan minimal 5 huruf.'; end if;
  if coalesce(p_jam, 0) not between 1 and 72 then raise exception 'Lama akses 1–72 jam.'; end if;
  if not exists (select 1 from public.instalasi where klinik_id = p_klinik and nonaktif_pada is null) then raise exception 'Klinik belum mengaktifkan aplikasi.'; end if;
  if (select count(*) from public.permintaan_bantuan where klinik_id = p_klinik and diminta_pada > now() - interval '1 day') >= 3 then
    raise exception 'Sudah 3 permintaan hari ini. Hubungi Pemilik lewat WhatsApp.';
  end if;
  update public.permintaan_bantuan set dijawab = 'TOLAK', dijawab_oleh = 'diganti', dijawab_pada = now() where klinik_id = p_klinik and dijawab is null;
  insert into public.permintaan_bantuan (klinik_id, alasan, jam, diminta_oleh) values (p_klinik, left(trim(p_alasan), 300), p_jam, admin) returning * into pb;
  perform public.catat_(admin, 'MINTA_BANTUAN', p_klinik, pb.id::text, jsonb_build_object('jam', p_jam));
  return jsonb_build_object('ok', true, 'id', pb.id);
end $$;
revoke all on function public.admin_minta_bantuan(uuid, text, integer) from public, anon;
grant execute on function public.admin_minta_bantuan(uuid, text, integer) to authenticated;

create or replace function public.kabar_klinik(p_instalasi text, p_waktu bigint, p_isi text, p_tanda text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare ins public.instalasi := public.verifikasi_klinik_(p_instalasi, p_waktu, p_isi, p_tanda); kl public.klinik; r public.rilis; pb public.permintaan_bantuan;
begin
  select * into kl from public.klinik where id = ins.klinik_id;
  r := public.rilis_untuk_klinik_(kl.id);
  select * into pb from public.permintaan_bantuan where klinik_id = kl.id and dijawab is null and diminta_pada > now() - interval '3 days' order by diminta_pada desc limit 1;
  return jsonb_build_object('ok', true,
    'rilis', case when r.id is null then null else jsonb_build_object('versi', r.versi, 'catatan', r.catatan, 'otomatis', r.otomatis) end,
    'pemasang_url', (select url from public.pemasang_konfig where id = 1),
    'diingatkan', case when kl.pengingat_update_pada is not null and kl.pengingat_update_versi = r.versi then kl.pengingat_update_pada end,
    'minta_bantuan', case when pb.id is null then null else jsonb_build_object('id', pb.id, 'alasan', pb.alasan, 'jam', pb.jam, 'pada', pb.diminta_pada) end);
end $$;
revoke all on function public.kabar_klinik(text, bigint, text, text) from public;
grant execute on function public.kabar_klinik(text, bigint, text, text) to anon, authenticated;

create or replace function public.jawab_permintaan_bantuan(p_instalasi text, p_waktu bigint, p_isi text, p_tanda text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare ins public.instalasi := public.verifikasi_klinik_(p_instalasi, p_waktu, p_isi, p_tanda); j jsonb := p_isi::jsonb; pb public.permintaan_bantuan;
  jawab text := case when coalesce((j ->> 'setuju')::boolean, false) then 'IZIN' else 'TOLAK' end;
begin
  update public.permintaan_bantuan set dijawab = jawab, dijawab_oleh = left(coalesce(j ->> 'oleh', 'Pemilik'), 120), dijawab_pada = now()
   where id = (j ->> 'id')::bigint and klinik_id = ins.klinik_id and dijawab is null returning * into pb;
  if pb.id is null then return jsonb_build_object('ok', false, 'pesan', 'Permintaan sudah dijawab atau tidak ditemukan.'); end if;
  perform public.catat_(ins.id, 'JAWAB_MINTA_BANTUAN', ins.klinik_id, pb.id::text, jsonb_build_object('jawab', jawab));
  return jsonb_build_object('ok', true, 'jawab', jawab, 'alasan', pb.alasan, 'jam', pb.jam, 'diminta_oleh', pb.diminta_oleh);
end $$;
revoke all on function public.jawab_permintaan_bantuan(text, bigint, text, text) from public;
grant execute on function public.jawab_permintaan_bantuan(text, bigint, text, text) to anon, authenticated;
