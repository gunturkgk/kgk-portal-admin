-- V1.7.38: pembeli membuka tagihan dari link WA (beli.html?bayar=<nomor>&wa=<nomor WA>) untuk bayar dan kirim bukti.
create or replace function public.lihat_tagihan(p_nomor text, p_whatsapp text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare wa text := regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'); ps public.pesanan;
begin
  if wa like '0%' then wa := '62' || substr(wa, 2); end if;
  select * into ps from public.pesanan where nomor = upper(trim(coalesce(p_nomor, ''))) and whatsapp = wa and jenis <> 'COBA';
  if not found then raise exception 'Tagihan tidak ditemukan. Periksa link dari WhatsApp, atau hubungi kami.'; end if;
  if ps.status = 'LUNAS' then raise exception 'Tagihan % sudah lunas. Terima kasih.', ps.nomor; end if;
  if ps.status <> 'BARU' then raise exception 'Tagihan % sudah dibatalkan. Hubungi kami untuk tagihan baru.', ps.nomor; end if;
  return jsonb_build_object('nomor', ps.nomor, 'klinik', ps.nama_klinik, 'email', ps.email, 'produk', ps.produk, 'jenis', ps.jenis,
    'paket', coalesce((select nama from public.harga_paket h where h.produk = ps.produk and h.bulan is not distinct from ps.bulan and (h.bulan is not null or ps.paket = 'LITE') order by h.aktif desc, h.urutan limit 1), ps.paket),
    'harga_rp', ps.harga_rp, 'harga_normal_rp', ps.harga_normal_rp, 'diskon_rp', ps.diskon_rp, 'voucher', ps.voucher);
end $$;
revoke all on function public.lihat_tagihan(text, text) from public;
grant execute on function public.lihat_tagihan(text, text) to anon, authenticated;

-- Potongan upgrade nominal Rupiah dibatasi maks. separuh harga paket (supaya paket bulanan tidak jadi gratis). Migration: potongan_upgrade_maks_separuh.
create or replace function public.potongan_upgrade_(p_produk text, p_harga int) returns int
language sql stable set search_path to 'public' as $$
  select case when u is null then 0
              when u->>'jenis' = 'PERSEN' then floor(p_harga * least((u->>'nilai')::int, 90) / 100.0)::int
              else least(floor(p_harga / 2.0)::int, (u->>'nilai')::int) end
  from (select ekstra->'upgrade' u from public.produk where kode = p_produk) s;
$$;
