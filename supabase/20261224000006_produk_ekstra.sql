-- V1.7.37: galeri screenshot & tabel perbandingan paket per produk (kolom produk.ekstra). Hanya menambah.
alter table public.produk add column if not exists ekstra jsonb not null default '{}'::jsonb;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'produk_ekstra_check') then
    alter table public.produk add constraint produk_ekstra_check check (jsonb_typeof(ekstra) = 'object');
  end if;
end $$;

create or replace function public.produk_ekstra_bersih_(e jsonb) returns jsonb
language plpgsql immutable set search_path to 'public' as $$
declare g jsonb := '[]'::jsonb; b jsonb := '[]'::jsonb; x jsonb; nilai jsonb; k text; v text;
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
  return jsonb_build_object('galeri', g, 'banding', b);
end $$;

-- admin_simpan_produk ikut menyimpan ekstra (bila dikirim), toko_publik ikut mengirim ekstra.
do $$
declare d text; a text;
begin
  d := pg_get_functiondef('public.admin_simpan_produk(jsonb)'::regprocedure);
  if position('ekstra' in d) = 0 then
    foreach a in array array['status, urutan, diubah_oleh, diubah_pada)', 'coalesce(nullif(p->>''urutan'', '''')::smallint, 0), saya, now())', 'status = excluded.status, urutan = excluded.urutan,'] loop
      if position(a in d) = 0 then raise exception 'admin_simpan_produk: pola tidak cocok: %', a; end if;
    end loop;
    d := replace(d, 'status, urutan, diubah_oleh, diubah_pada)', 'status, urutan, ekstra, diubah_oleh, diubah_pada)');
    d := replace(d, 'coalesce(nullif(p->>''urutan'', '''')::smallint, 0), saya, now())', 'coalesce(nullif(p->>''urutan'', '''')::smallint, 0), public.produk_ekstra_bersih_(p->''ekstra''), saya, now())');
    d := replace(d, 'status = excluded.status, urutan = excluded.urutan,', 'status = excluded.status, urutan = excluded.urutan, ekstra = case when p ? ''ekstra'' then excluded.ekstra else r.ekstra end,');
    execute d;
  end if;
  d := pg_get_functiondef('public.toko_publik()'::regprocedure);
  if position('''ekstra''' in d) = 0 then
    if position('''halaman'', r.halaman, ''demo'', r.demo,' in d) = 0 then raise exception 'toko_publik: pola tidak cocok'; end if;
    d := replace(d, '''halaman'', r.halaman, ''demo'', r.demo,', '''halaman'', r.halaman, ''demo'', r.demo, ''ekstra'', r.ekstra,');
    execute d;
  end if;
end $$;
