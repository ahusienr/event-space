-- Copy-paste semua ini ke SQL Editor, lalu klik Run
create table if not exists public.events (
  id text primary key,
  nama text not null,
  kategori text not null default 'Musik',
  tanggal text not null,
  jam text not null default '19.00 WIB',
  lokasi text not null,
  kota text not null default 'Bekasi',
  deskripsi text default '',
  image text,
  published boolean default true,
  gratis boolean default false,
  tickets jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.orders (
  id text primary key,
  nama text not null,
  email text not null,
  metode text not null,
  items jsonb default '[]'::jsonb,
  total integer default 0,
  status text default 'Lunas',
  waktu text,
  tiket jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.users (
  uid text primary key,
  provider text,
  nama text default '',
  email text default '',
  telp text default '',
  alamat text default '',
  created_at timestamptz default now()
);
