-- V1.7.49: daftar rilis dibaca cepat.
-- Sebelumnya admin_rilis memakai sum(length(isi)), sehingga isi semua berkas dari semua rilis dibuka dulu.
-- Dengan 26 rilis butuh 9,6 detik, padahal batas akun Portal 8 detik, lalu halaman Rilis gagal terbuka.
-- pg_column_size membaca ukuran tersimpan tanpa membuka isinya. Hanya fungsi baca, data tidak diubah.
create or replace function public.admin_rilis()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  perform public.admin_wajib_();
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'produk', r.produk, 'versi', r.versi, 'catatan', r.catatan, 'aktif', r.aktif,
      'dibuat_pada', r.dibuat_pada, 'berkas', b.n, 'ukuran_kb', b.kb, 'sasaran', r.sasaran, 'otomatis', r.otomatis,
      'klinik', coalesce((select jsonb_agg(rk.klinik_id) from public.rilis_klinik rk where rk.rilis_id = r.id), '[]'::jsonb)) order by r.dibuat_pada desc)
    from public.rilis r
    cross join lateral (select count(*) as n, coalesce(sum(pg_column_size(x.isi)), 0) / 1024 as kb from public.rilis_berkas x where x.rilis_id = r.id) b), '[]'::jsonb);
end $function$;
