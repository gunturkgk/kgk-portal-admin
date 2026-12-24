-- Portal V1.7.27: v_klinik ikut membawa script_id instalasi aktif, untuk tombol "WA pengingat update" / "Salin link pembaruan".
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
    i.app_url, k.alamat_pendek, i.script_id
   FROM klinik k
     LEFT JOIN LATERAL ( SELECT i_1.id, i_1.aktif_pada, i_1.versi, i_1.lapor_terakhir, i_1.app_url, i_1.script_id
           FROM instalasi i_1 WHERE i_1.klinik_id = k.id AND i_1.nonaktif_pada IS NULL ORDER BY i_1.aktif_pada DESC LIMIT 1) i ON true
     LEFT JOIN LATERAL ( SELECT l_1.id, l_1.instalasi_id, l_1.diterima_pada, l_1.versi, l_1.status_lisensi_klinik, l_1.akun_aktif,
            l_1.persiapan_selesai, l_1.cadangan_ok, l_1.cadangan_pada, l_1.galat_kode, l_1.zona_waktu, l_1.email_sisa,
            l_1.drive_terpakai_mb, l_1.drive_kuota_mb, l_1.wa_sisa, l_1.wa_aktif_sampai, l_1.trigger_jalan, l_1.trigger_total,
            l_1.db_sel_terpakai, l_1.db_sel_persen, l_1.db_sheet, l_1.db_file_mb, l_1.props_kb
           FROM laporan l_1 WHERE l_1.instalasi_id = i.id ORDER BY l_1.diterima_pada DESC LIMIT 1) l ON true
  WHERE is_admin();
